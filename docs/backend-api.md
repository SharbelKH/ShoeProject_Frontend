# Backend API framework

## Current status

This is a frontend integration scaffold, not a connected backend. No backend URL, Swagger document, authentication scheme, or final DTO contract has been supplied.

- All proposed requests live under `src/api/` and share one HTTP client.
- Existing pages still use the current static/browser-local data. They do not call this framework yet.
- Importing the API modules makes no network requests and does not migrate or overwrite local data.
- Routes and request fields below are provisional. Confirm them with the backend developer before wiring pages.

## Configure the backend later

Copy `.env.example` to `.env.local`, replace `VITE_API_BASE_URL` with the real backend base URL **including its API prefix**, and restart Vite. For example, if the backend base is `https://your-backend-host/api`, a product request goes to `https://your-backend-host/api/products`.

The default `/api` requires a same-origin backend or an explicitly configured reverse proxy. This repository does not currently create that proxy or provide a backend. Do not point the API client at the frontend HTML route.

`VITE_API_TIMEOUT_MS` defaults to 10000. All `VITE_*` settings are public frontend settings; never put passwords, API secrets, or private signing keys in them.

## API entry points

```js
import { productsApi, cartApi, profileApi, ordersApi, authApi, ApiError } from './api/index.js';
```

All methods are asynchronous and return the parsed response body as-is. There is no assumed `{ data: ... }` envelope. Empty successful responses, including DELETE 204, return `undefined`.

| Module method | HTTP route relative to the base URL | Proposed request |
| --- | --- | --- |
| `productsApi.list(query, options)` | `GET /products` | Query such as search, brand, category, sort, page |
| `productsApi.get(productId, options)` | `GET /products/{productId}` | — |
| `cartApi.get(options)` | `GET /cart` | — |
| `cartApi.addItem(payload, options)` | `POST /cart/items` | `{ productId, color, quantity }` |
| `cartApi.updateItem(itemId, patch, options)` | `PATCH /cart/items/{itemId}` | Any supplied fields from `{ color, quantity, selected }` |
| `cartApi.removeItem(itemId, options)` | `DELETE /cart/items/{itemId}` | — |
| `cartApi.setSelection(itemIds, options)` | `PUT /cart/selection` | `{ itemIds: [...] }` |
| `profileApi.get(options)` | `GET /users/me` | — |
| `profileApi.update(payload, options)` | `PATCH /users/me` | `{ username, birthday, gender }` |
| `profileApi.uploadAvatar(file, options)` | `PUT /users/me/avatar` | Multipart field `avatar` |
| `profileApi.removeAvatar(options)` | `DELETE /users/me/avatar` | — |
| `ordersApi.list(query, options)` | `GET /orders` | Optional status query |
| `ordersApi.get(orderId, options)` | `GET /orders/{orderId}` | — |
| `ordersApi.create(payload, options)` | `POST /orders` | `{ cartItemIds: [...] }` |
| `authApi.login(payload, options)` | `POST /auth/login` | `{ email, password }` |
| `authApi.logout(options)` | `POST /auth/logout` | — |
| `authApi.getSession(options)` | `GET /auth/session` | — |

Resource IDs are URL-encoded. `itemId` is a server-assigned cart row ID; the current local key (`shoeId:color`) must be mapped when the server contract is known. If the backend uses variant IDs instead of color names, adapt `src/api/cart.js` at that time.

## Request examples for future page integration

These examples are not imported by the current pages.

```js
const controller = new AbortController();
const products = await productsApi.list(
  { category: 'Running' },
  { signal: controller.signal }
);
// Abort on unmount or when replacing a search request:
controller.abort();

await cartApi.updateItem('cart-row-id', { quantity: 0 }); // Retain the row.
await cartApi.removeItem('cart-row-id');                 // Explicit removal.

await profileApi.uploadAvatar(file); // Let the browser set the multipart boundary.

const order = await ordersApi.create(
  { cartItemIds: ['selected-cart-row-id'] },
  { headers: { 'Idempotency-Key': crypto.randomUUID() } }
);
```

For order retries, retain the same idempotency key for the same attempted purchase; generate a new key only for a new purchase. The client does not automatically retry requests. Backend idempotency support still needs to be agreed and implemented.

## Authentication and errors

- The client includes cookies (`credentials: 'include'`). A cross-origin backend must allow the exact frontend origin and credentials in CORS. CORS handling belongs to the backend or proxy.
- If a same-origin `XSRF-TOKEN` cookie exists, mutating requests send its decoded value as `X-XSRF-TOKEN`. Cookie/header names and the initial CSRF-token exchange must be confirmed with the backend.
- Optional Bearer-token support is available through `apiClient.setAccessToken(token)`. Call `apiClient.setAccessToken(null)` to clear it. This token exists only in memory; login/logout wrappers do not automatically interpret responses or manage auth state.
- Route guards, refresh-token behavior, and page-level sign-in handling will be added when authentication is agreed.
- `ApiError` exposes `message`, `status`, `code`, and `details`. HTTP error bodies may use `{ code, message, ... }` or `{ error: { code, message, ... } }`.
- Network, timeout, cancellation, and invalid JSON response codes are `NETWORK_ERROR`, `TIMEOUT`, `ABORTED`, and `INVALID_RESPONSE`. In particular, a frontend HTML fallback is not accepted as a successful API response.

```js
try {
  await cartApi.addItem({ productId: 1, color: 'White', quantity: 1 });
} catch (error) {
  if (error instanceof ApiError && error.status === 401) {
    // Hand over to the future authentication flow.
  }
  // Present error.message and map validation details after the DTO is agreed.
}
```

## Rules to preserve in the backend contract

1. Product browsing must be public. Agree whether cart access uses a guest session or authenticated user.
2. Cart quantity is an integer from 0 through 99. Zero keeps a row and makes it ineligible for checkout. Only DELETE removes the row.
3. A color change returns authoritative cart state, including any same-product/same-color merge. An over-limit merge should return a conflict or validation error without changing the cart.
4. Checkout receives selected cart row IDs only. The server must verify row ownership, positive quantity, availability, and current prices. Never trust client-submitted totals or discounts.
5. Successful order creation returns an awaiting-payment order and removes only purchased rows atomically; unselected/zero rows remain. Real payment is a separate, unimplemented flow.
6. Validate profile fields and avatar type/size on the server; do not rely on browser checks.

Before connection, agree on response DTOs, money representation (prefer integer EUR cents), pagination/envelopes, product/variant IDs, profile/avatar URL fields, status values, error fields, authentication/CSRF, and checkout idempotency. The existing page models use `price` in EUR and local SVG paths; add DTO adapters rather than assuming backend responses already match them.

## Verification

`npm test` uses injected fetch implementations and makes no real network requests. It covers URLs, methods, query encoding, JSON and multipart bodies, quantity zero, explicit deletion, order payloads, optional auth/CSRF headers, HTTP errors, cancellation, timeouts, and invalid HTML responses. These are framework tests, not live backend integration tests.
