import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, createApiClient, createAuthApi, createProductsApi, createCartApi, createProfileApi, createOrdersApi } from '../src/api/index.js';

function recorder() {
  const calls = [];
  const client = createApiClient({ baseUrl: 'https://backend.invalid/api/', getCsrfToken: () => 'csrf-test',
    fetchImpl: async (url, options) => {
      calls.push({ url, ...options });
      return options.method === 'DELETE' ? new Response(null, { status: 204 }) : Response.json({ accepted: true });
    },
  });
  return { client, calls };
}

test('GET encodes queries, sends credentials, and omits null values', async () => {
  const { client, calls } = recorder();
  await createProductsApi(client).list({ search: '白色 shoes', brand: ['StepUp', 'MoveFit'], page: 0, available: false, unused: null });
  const url = new URL(calls[0].url);
  assert.equal(url.pathname, '/api/products');
  assert.equal(url.searchParams.get('search'), '白色 shoes');
  assert.deepEqual(url.searchParams.getAll('brand'), ['StepUp', 'MoveFit']);
  assert.equal(url.searchParams.get('page'), '0');
  assert.equal(url.searchParams.get('available'), 'false');
  assert.equal(url.searchParams.has('unused'), false);
  assert.equal(calls[0].credentials, 'include');
  assert.equal(calls[0].headers.get('Accept'), 'application/json');
  assert.equal(calls[0].headers.has('Content-Type'), false);
  assert.equal(calls[0].headers.has('X-XSRF-TOKEN'), false);
});

test('cart operations preserve quantity zero and keep DELETE explicit', async () => {
  const { client, calls } = recorder();
  const cart = createCartApi(client);
  await cart.get();
  await cart.addItem({ productId: 1, color: 'Black', quantity: 1 });
  await cart.updateItem('row/1', { quantity: 0, selected: false });
  await cart.updateItem('row/1', { color: 'White' });
  await cart.setSelection(['row/1']);
  assert.equal(await cart.removeItem('row/1'), undefined);
  assert.deepEqual(calls.map(call => call.method), ['GET', 'POST', 'PATCH', 'PATCH', 'PUT', 'DELETE']);
  assert.equal(calls[2].url, 'https://backend.invalid/api/cart/items/row%2F1');
  assert.deepEqual(JSON.parse(calls[2].body), { quantity: 0, selected: false });
  assert.deepEqual(JSON.parse(calls[3].body), { color: 'White' });
  assert.deepEqual(JSON.parse(calls[4].body), { itemIds: ['row/1'] });
  assert.equal(calls[1].headers.get('Content-Type'), 'application/json');
  assert.equal(calls[1].headers.get('X-XSRF-TOKEN'), 'csrf-test');
});

test('profile avatar uses multipart without a hardcoded boundary', async () => {
  const { client, calls } = recorder();
  const profile = createProfileApi(client);
  await profile.get();
  await profile.update({ username: 'Alex', birthday: '2001-08-14', gender: 'male' });
  await profile.uploadAvatar(new Blob(['image bytes'], { type: 'image/webp' }));
  await profile.removeAvatar();
  assert.deepEqual(calls.map(call => [call.method, new URL(call.url).pathname]), [
    ['GET', '/api/users/me'], ['PATCH', '/api/users/me'], ['PUT', '/api/users/me/avatar'], ['DELETE', '/api/users/me/avatar'],
  ]);
  assert.equal(calls[2].body instanceof FormData, true);
  assert.equal(calls[2].body.get('avatar').type, 'image/webp');
  assert.equal(calls[2].headers.has('Content-Type'), false);
});

test('auth and resource wrappers expose the provisional routes', async () => {
  const { client, calls } = recorder();
  const auth = createAuthApi(client);
  await auth.login({ email: 'test@example.com', password: 'test-password' });
  await auth.getSession();
  await auth.logout();
  await createProductsApi(client).get('shoe #1');
  const orders = createOrdersApi(client);
  await orders.list({ status: 'awaiting-payment' });
  await orders.get('SS-1048');
  await orders.create({ cartItemIds: ['row-1'], total: 0.01, price: 0.01 }, { headers: { 'Idempotency-Key': 'purchase-test-1' } });
  assert.equal(calls[0].url, 'https://backend.invalid/api/auth/login');
  assert.equal(calls[1].url, 'https://backend.invalid/api/auth/session');
  assert.equal(calls[2].url, 'https://backend.invalid/api/auth/logout');
  assert.equal(calls[3].url, 'https://backend.invalid/api/products/shoe%20%231');
  assert.equal(new URL(calls[4].url).searchParams.get('status'), 'awaiting-payment');
  assert.equal(calls[5].url, 'https://backend.invalid/api/orders/SS-1048');
  assert.deepEqual(JSON.parse(calls[6].body), { cartItemIds: ['row-1'] });
  assert.equal(calls[6].headers.get('Idempotency-Key'), 'purchase-test-1');
});

test('optional Bearer token can be set and cleared in memory', async () => {
  const { client, calls } = recorder();
  client.setAccessToken('test-token');
  await client.get('/users/me');
  client.setAccessToken(null);
  await client.get('/products');
  assert.equal(calls[0].headers.get('Authorization'), 'Bearer test-token');
  assert.equal(calls[1].headers.has('Authorization'), false);
});

test('HTTP errors preserve status, code and validation details without retries', async () => {
  let requests = 0;
  const client = createApiClient({ fetchImpl: async () => {
    requests += 1;
    return Response.json({ error: { code: 'INVALID_QUANTITY', message: 'Quantity is invalid.', fields: { quantity: '0–99' } } }, { status: 422 });
  } });
  await assert.rejects(client.post('/cart/items', {}), error => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.status, 422);
    assert.equal(error.code, 'INVALID_QUANTITY');
    assert.equal(error.message, 'Quantity is invalid.');
    assert.equal(error.details.error.fields.quantity, '0–99');
    return true;
  });
  assert.equal(requests, 1);
});

test('HTML success and HTML server errors cannot masquerade as valid JSON', async () => {
  const htmlSuccess = createApiClient({ fetchImpl: async () => new Response('<html>Vite fallback</html>') });
  await assert.rejects(htmlSuccess.get('/products'), error => error.code === 'INVALID_RESPONSE');
  const htmlError = createApiClient({ fetchImpl: async () => new Response('<html>internal details</html>', { status: 500 }) });
  await assert.rejects(htmlError.get('/products'), error => error.status === 500 && error.message === 'Request failed (500).');
});

test('timeouts, cancellation and network failures have distinct error codes', async () => {
  const waitForAbort = async (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
  });
  const timeout = createApiClient({ timeoutMs: 10, fetchImpl: waitForAbort });
  await assert.rejects(timeout.get('/slow'), error => error.code === 'TIMEOUT');
  const cancel = new AbortController();
  const cancelled = createApiClient({ fetchImpl: waitForAbort }).get('/slow', { signal: cancel.signal });
  cancel.abort();
  await assert.rejects(cancelled, error => error.code === 'ABORTED');
  const network = createApiClient({ fetchImpl: async () => { throw new TypeError('offline'); } });
  await assert.rejects(network.get('/products'), error => error.code === 'NETWORK_ERROR');
});

test('pre-cancelled requests and invalid paths never reach fetch', async () => {
  let requests = 0;
  const client = createApiClient({ fetchImpl: async () => { requests += 1; return Response.json({}); } });
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(client.get('/products', { signal: controller.signal }), error => error.code === 'ABORTED');
  await assert.rejects(client.get('https://another.invalid/products'), TypeError);
  await assert.rejects(client.get('//another.invalid/products'), TypeError);
  await assert.rejects(client.get('/\\another.invalid/products'), TypeError);
  assert.throws(() => createProductsApi(client).get(undefined), TypeError);
  assert.equal(requests, 0);
});
