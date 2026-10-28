# Backend API integration

## Contract and current integration

The API framework in `src/api/` matches all **19 operations** in the supplied [OpenAPI 3.1 snapshot](backend-openapi.json). Matching the document does not establish live backend connectivity or undocumented server behavior.

| Feature | Current implementation |
| --- | --- |
| Login and registration | `AuthForm` sends HTTP requests through `apiRequest`. |
| Session verification and logout | `AuthProvider` checks `/user/me`; Account sends `/user/logout`. |
| Account information | Name, email, postcode and house number are displayed from the verified session response when available. |
| Username, avatar, birthday and gender editing | Browser-local preferences scoped to the signed-in user; not sent to the backend. |
| Product browsing and showcase | Static catalogue; product API wrappers are available but not connected to the page. |
| Cart, colors and item selection | Browser-local cart; supported backend cart wrappers are not connected to the page. |
| Checkout and orders | Browser-local awaiting-payment records, not backend orders or real payments. |

Importing the API modules makes no network requests. Authentication requests begin when the corresponding components run. Local cart/order history remains browser-wide; displaying it inside Account does not make it a server-owned, per-user dataset. Full backend integration must resolve ownership and storage migration.

## Page routes and access

Account is the single account/profile entry point. There is no separate My profile navigation item.

| Frontend route | Behavior |
| --- | --- |
| `/shoes` | Public product browsing. |
| `/cart` | Public browser-local cart. |
| `/checkout` | Browser-local review and order creation; no real payment. |
| `/login` | Login form with a Create an account link. |
| `/login?mode=register` | Registration form on the same Login page. |
| `/register` | Redirects to `/login?mode=register`. |
| `/account` | Combined account information, profile editor, My orders link and Logout. Requires a verified session to display private content. |
| `/account/orders` | Order list; requires a verified session. |
| `/profile` | Protected legacy alias to `/account`. |
| `/profile/orders` | Protected legacy alias to `/account/orders`. |

The Account navigation link is always visible, including before login. Clicking it does not automatically redirect an unauthenticated user to Login:

- While checking the session, show Checking your session.
- For an anonymous session, keep the requested URL and show Login required with a Go to login link. Do not render the account/profile or order contents.
- If verification fails because the server is unavailable, show the error, Retry session check and the login link; do not display private content.
- After using the login link and successfully verifying `/user/me`, return to the requested same-site destination, including relevant navigation state. Without a return destination, open `/account`.
- Logout clears the client session only after the logout request succeeds, then navigates to `/login`. A protected HTTP 401 also clears the session through `auth:expired`.

Login has no Login/Register tab bar. Registration is reached through Create an account, and the global storefront navigation remains visible on both forms. Registration sends `admin: false`.

## Server configuration

The OpenAPI document lists `http://localhost:8080`. Configure the **server root**, without adding a common `/api` prefix:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
VITE_API_TIMEOUT_MS=10000
```

Copy `.env.example` to `.env.local`, adjust the host if necessary, and restart Vite. Service modules include their own prefixes:

- Shoes: `http://localhost:8080/api/shoes`
- Users/authentication: `http://localhost:8080/user`
- Cart: `http://localhost:8080/cart/{userId}`

Using `http://localhost:8080/api` as the base would incorrectly produce `/api/api/shoes` and `/api/user`. No development proxy is configured. Prefer `http://localhost:5173` for the frontend when the session backend runs on `localhost:8080`; backend CORS and cookie settings must permit the actual frontend origin. `VITE_*` values are public build settings, never secrets.

## Supported service methods

```js
import { productsApi, usersApi, profileApi, cartApi, authApi, ApiError } from './api/index.js';
```

Methods return the response body without assuming a `{ data: ... }` envelope. Request options include `signal`, `headers`, `timeoutMs` and `protectedRequest`. IDs accept safe JavaScript integers or exact int64 decimal strings.

| Service method | HTTP path | Body / response |
| --- | --- | --- |
| `productsApi.list(options)` | `GET /api/shoes` | `ShoeResponse[]`; no filters or pagination declared |
| `productsApi.get(id, options)` | `GET /api/shoes/{id}` | `ShoeResponse` |
| `productsApi.create(payload, options)` | `POST /api/shoes` | `ShoeRequest` → `ShoeResponse` |
| `productsApi.update(id, payload, options)` | `PUT /api/shoes/{id}` | `ShoeRequest` → `ShoeResponse` |
| `productsApi.remove(id, options)` | `DELETE /api/shoes/{id}` | Empty HTTP 200 |
| `usersApi.list(options)` | `GET /user` | `UserResponse[]` |
| `usersApi.get(id, options)` | `GET /user/{id}` | `UserResponse` |
| `usersApi.create(payload, options)` | `POST /user` | `UserRequest` → `UserResponse` |
| `usersApi.update(id, payload, options)` | `PUT /user/{id}` | `UserRequest` → `UserResponse` |
| `usersApi.remove(id, options)` | `DELETE /user/{id}` | Empty HTTP 200 |
| `authApi.register(payload, options)` | `POST /user/register` | `RegistrationRequest` → unspecified object |
| `authApi.login(payload, options)` | `POST /user/login` | `LoginRequest` → string-valued map |
| `authApi.logout(options)` | `POST /user/logout` | Empty HTTP 200 |
| `authApi.getSession(options)` | `GET /user/me` | Unspecified object map |
| `cartApi.get(userId, options)` | `GET /cart/{userId}` | `CartResponse` |
| `cartApi.addItem(userId, payload, options)` | `POST /cart/{userId}/items` | `{ shoeId, amount }` → `CartResponse` |
| `cartApi.increaseItem(userId, cartItemId, options)` | `PUT /cart/{userId}/items/{cartItemId}/increase` | No body → `CartResponse` |
| `cartApi.decreaseItem(userId, cartItemId, options)` | `PUT /cart/{userId}/items/{cartItemId}/decrease` | No body → `CartResponse` |
| `cartApi.removeItem(userId, cartItemId, options)` | `DELETE /cart/{userId}/items/{cartItemId}` | HTTP 200 containing `CartResponse` |

`profileApi.get(userId, options)` and `profileApi.update(userId, payload, options)` delegate to the corresponding user methods. Profile writes accept only `name`, `email` and `password`; unsupported fields reject before sending a request. These wrappers are not called by the current profile editor. Confirm the backend's PUT behavior for omitted fields, and send a password only when intentionally changing it.

The supplied document does not specify which CRUD operations require administrative rights. Exposing a wrapper does not establish permission to use the endpoint; authorization belongs to the backend.

## DTOs and frontend mapping

| DTO | Documented fields and requirements |
| --- | --- |
| `ShoeRequest` | Required: `name`, `price`, `stock`, `brand`, `colors`. Optional: `imageUrl`. Name max 255 characters; colors contains at least one entry. |
| `ShoeResponse` | `id`, `name`, `price`, `stock`, `imageUrl`, `brand`, `colors` |
| Brand enum | `NIKE`, `ADIDAS`, `PUMA`, `ASICS` |
| Color enum | `WHITE`, `BLACK`, `GREEN`, `YELLOW` |
| `CartItemRequest` | Required: integer `shoeId` and integer `amount` ≥1 |
| `CartItemResponse` | `id`, `amount`, `shoeId`, `shoeName`, `shoePrice` |
| `CartResponse` | `id`, `userId`, `items: CartItemResponse[]` |
| `UserRequest` | `name`, `email`, `password`; no required properties declared |
| `UserResponse` | `id`, `name`, `email` |
| `LoginRequest` | Required: email and password. Password length 1–128. |
| `RegistrationRequest` | Required: `first_name`, `last_name`, `email`, `postcode`, `house_number`, `password`, `admin`. Password length 8–128. |

Registration uses the exact snake_case field names. Its `admin` property defaults to false in the frontend; the schema does not establish that clients may grant administrative privileges.

Key mappings still needed before connecting the storefront:

- Frontend cart `quantity` maps to backend `amount`.
- `CartItemResponse.id` is the server row ID; `shoeId` identifies the shoe. Neither should be replaced by the local `shoeId:color` key.
- Local fixture IDs are not guaranteed to refer to the same server products. Do not automatically migrate local cart rows by numeric ID alone.
- The local catalogue uses fictional brands and additional colors, while the backend declares the enums above. No automatic catalogue/enum conversion is implemented.
- Backend prices are numeric `price` / `shoePrice` values, with no `priceCents` or currency field. The schema alone does not establish major/minor currency units. The local frontend uses EUR major units; confirm backend units before mapping or dividing amounts.
- Int64 path IDs above JavaScript's safe integer limit must be supplied as exact decimal strings. JSON request-body `shoeId` currently requires a safe JavaScript integer.

`/user/me` has a broad object schema. Account currently reads `name` or `first_name` / `last_name`, plus `email`, `postcode` and `house_number` when available. A stable user `id` or email is also needed for profile-cache isolation. Confirm these session response properties with the backend; they are not guaranteed by the OpenAPI map schema.

## Account preferences and local storage

Account combines the verified session information with the existing profile editor and My orders entry point. The backend name/email/address fields are displayed separately from the locally editable display username.

Username, avatar, birthday and gender preferences are cached using the signed-in user's stable ID, or email when no usable ID is supplied. The old unscoped profile cache is ignored so a different account does not inherit another user's preferences. If neither identity is available, edits last only for the current visit. These saves do not call `PUT /user/{id}` or upload an avatar.

The cart and local order history have not been converted to per-user backend storage. Local checkout creates an awaiting-payment record, then opens `/account/orders`, where session verification is required before displaying orders. It does not submit a backend order or charge a payment.

## Requests for future storefront integration

These examples illustrate available wrappers; they are not connected to the product/cart/profile pages.

```js
const controller = new AbortController();
const shoes = await productsApi.list({ signal: controller.signal });

// Use a userId from the agreed verified-session response, not a hardcoded ID.
const cart = await cartApi.get(userId, { protectedRequest: true });
await cartApi.addItem(userId, { shoeId: 3, amount: 1 }, { protectedRequest: true });
await cartApi.increaseItem(userId, cartItemId, { protectedRequest: true });
await cartApi.decreaseItem(userId, cartItemId, { protectedRequest: true });
const updatedCart = await cartApi.removeItem(userId, cartItemId, { protectedRequest: true });
// Apply returned authoritative cart state after each mutation.

controller.abort();
```

There is no direct set-quantity operation. The wrappers do not emulate one by issuing multiple increase/decrease requests. The backend's decrease-at-one behavior is not documented, so zero-row preservation cannot be assumed.

## Unsupported backend features

| Frontend capability | Gap in the supplied OpenAPI |
| --- | --- |
| Orders, awaiting-payment/delivery status and checkout | No order or payment endpoints/schemas |
| Avatar upload/removal | No avatar endpoint or field |
| Birthday and gender | No fields in the user request/response |
| Custom display username | Backend uses `name`; local username changes are not synchronized |
| Editing cart color / per-color cart rows | No color or variant ID in the cart DTOs |
| Persisting item selection | No selection field or endpoint |
| Directly setting quantity, including zero | Only add with amount ≥1 and single-step increase/decrease are defined |
| Product category | No category field |
| Different images per color | Only one image URL per shoe |
| Server search/filtering/pagination | No shoe-list query parameters declared |

The following reject with `ApiError.code === 'UNSUPPORTED_OPERATION'` and make no HTTP request:

- `ordersApi.list`, `ordersApi.get`, `ordersApi.create`
- `profileApi.uploadAvatar`, `profileApi.removeAvatar`, and profile writes containing unsupported fields
- `cartApi.updateItem`, `cartApi.setSelection`

Existing local page behavior does not establish backend support. Extend or confirm the contract before connecting those features.

## Shared client and session handling

`src/api/client.js` supports both service-wrapper and authentication callers:

- `createApiClient` / `apiClient`: JSON transport with optional multipart bodies, request cancellation and timeout.
- `API_BASE_URL` / `apiRequest`: compatibility entry points used by the authentication components.
- Cookie credentials are included and the default request cache mode is `no-store`.
- `protectedRequest: true` dispatches `auth:expired` on HTTP 401. Public failures do not dispatch that event.
- Optional Bearer tokens can be set/cleared in memory through `apiClient.setAccessToken(tokenOrNull)`. Login/logout wrappers do not automatically interpret token response keys.
- A same-origin `XSRF-TOKEN` cookie, when present, is sent as `X-XSRF-TOKEN` on mutations. The backend's CSRF configuration must still be confirmed.
- Empty successful responses return `undefined` through service methods; the authentication `apiRequest` compatibility function returns null. Empty HTTP 200 logout and HTTP 204/205 responses are handled.
- `ApiError` accepts `(message, options)` and `(message, status, fields)`, exposing `status`, `code`, `message`, `details` and `fields`. Spring-style `detail` and `errors` payloads are supported; 5xx responses use a general user-facing message.
- Failure codes include `NETWORK_ERROR`, `TIMEOUT`, `ABORTED`, `INVALID_RESPONSE` and `UNSUPPORTED_OPERATION`. Requests are never automatically retried.

`AuthProvider` treats a successful `/user/me` response as the source of session validity and rechecks the session on route/browser lifecycle changes. A local profile cache or a successful login POST alone does not grant access to Account. The OpenAPI snapshot does not define the security scheme, cookie flags, refresh behavior, CSRF exchange, error schema or CORS policy; these remain backend integration requirements.

## Verification and remaining work

`npm test` covers the 19 documented operations, DTO fields, numeric IDs, unsupported requests, shared transport, authentication compatibility, account-specific profile caches and safe post-login destinations. All network responses in these tests are mocked.

`npm run build` checks frontend compilation. Browser checks have verified the visible Account entry, login prompt/link, combined login/registration routes, and private-content blocking when session verification fails. They do not verify a successful login against a running backend.

Remaining work is live session/CORS verification, an agreed `/user/me` response shape, storefront DTO adapters, account-owned cart/order integration, and backend extensions for the unsupported features above. No live backend connection or real payment completion is claimed by these checks.
