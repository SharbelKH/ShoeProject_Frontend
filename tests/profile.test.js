import test from 'node:test';
import assert from 'node:assert/strict';
import { accountName, getProfileStorageKey, profileStorageKey, readProfile } from '../src/data/profile.js';
import { postLoginDestination } from '../src/auth/navigation.js';

const ada = { id: 7, first_name: 'Ada', last_name: 'Lovelace', email: 'ada@example.com' };

test('account profile derives its default identity from the authenticated user', () => {
  assert.equal(accountName(ada), 'Ada Lovelace');
  assert.equal(accountName({ name: 'Grace Hopper' }), 'Grace Hopper');
  assert.equal(accountName({ email: 'student@example.com' }), 'student');
  assert.equal(accountName({}), 'Member');
  const oldStorage = globalThis.localStorage;
  try {
    globalThis.localStorage = { getItem: () => null };
    assert.deepEqual(readProfile(ada), { username: 'Ada Lovelace', birthday: '', gender: '', avatar: '' });
  } finally { globalThis.localStorage = oldStorage; }
});

test('profile preferences are isolated per account and ignore the legacy shared profile', () => {
  const oldStorage = globalThis.localStorage;
  const grace = { id: 8, name: 'Grace Hopper', email: 'grace@example.com' };
  const values = new Map([
    [profileStorageKey, JSON.stringify({ username: 'Legacy Person', birthday: '2000-01-01' })],
    [getProfileStorageKey(ada), JSON.stringify({ username: 'Ada custom', birthday: '2001-08-14', gender: 'female', avatar: '' })],
  ]);
  try {
    globalThis.localStorage = { getItem: key => values.get(key) ?? null };
    assert.equal(readProfile(ada).username, 'Ada custom');
    assert.equal(readProfile(grace).username, 'Grace Hopper');
    assert.equal(readProfile(grace).birthday, '');
    assert.equal(readProfile(null).username, 'Member');
    assert.notEqual(getProfileStorageKey(ada), getProfileStorageKey(grace));
    assert.equal(getProfileStorageKey({ email: 'ADA@example.com' }), getProfileStorageKey({ email: 'ada@example.com' }));
    assert.equal(getProfileStorageKey({}), null);
  } finally { globalThis.localStorage = oldStorage; }
});

test('blocked profile storage does not prevent displaying the signed-in identity', () => {
  const oldStorage = globalThis.localStorage;
  try {
    globalThis.localStorage = { getItem() { throw new Error('Storage blocked'); } };
    assert.equal(readProfile(ada).username, 'Ada Lovelace');
  } finally { globalThis.localStorage = oldStorage; }
});

test('login returns to the protected destination and preserves order confirmation state', () => {
  const state = { placedOrderId: 'SS-1048' };
  assert.deepEqual(postLoginDestination({ pathname: '/account/orders', search: '', hash: '', state }), {
    to: { pathname: '/account/orders', search: '', hash: '' }, state,
  });
  assert.equal(postLoginDestination(undefined).to, '/account');
  for (const pathname of ['https://example.com', '//example.com', '/\\example.com', '/login', '/register', '/\n/example.com']) {
    assert.equal(postLoginDestination({ pathname }).to, '/account');
  }
});
