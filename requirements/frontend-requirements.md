# Initial frontend requirements

## Purpose

Create a simple, beginner-friendly frontend skeleton for the Shoe Store school project. These requirements come from the task description. The full SRS has not been provided for verification.

## Technology

- React with plain JavaScript and JSX.
- Vite for development and builds.
- Bootstrap for styling and a responsive layout.
- React Router for page navigation.
- Node.js 24 and npm for local development.

Dependencies are listed in `package.json`. This is a JavaScript project, so it does not need a Python virtual environment or `requirements.txt`.

## Login page

- Display labeled email and password inputs and a Login button.
- Require both fields and use the browser's email validation.
- On valid submission, navigate to Browse Shoes and display a demo welcome message.
- Do not check, store, or send credentials to a backend.
- Use neutral interface copy without demo labels; the login remains frontend-only.

## Browse Shoes page

- Display products from a separate static data file.
- Show each shoe's name, price, color, brand, and category.
- Use reusable Bootstrap cards in a responsive grid.
- Allow direct access without authentication.
- Use fictional products and EUR prices for this initial demo.
- Include local shoe illustrations and search by name, brand, color, or category.
- Provide category and brand filters, price/name sorting, and an empty-results state.
- Add independent per-product quantity buttons, initially 0 and adjustable from 0 to 99, with disabled buttons at the bounds.
- Display Add to cart only when quantity is 1 or higher; add the selected color and quantity.
- Add a color dropdown for each product and switch its image, background, and swatch to match.
- Keep selections while filtering or sorting within the Browse Shoes page.
- Include all available variant colors in product search.
- Turn the homepage hero image into an automatic exhibition of every shoe, using a fixed mix of available colors.
- Autoplay every four seconds by default, with previous/next and slide selection controls, without a play/pause button. Continue autoplay after manual navigation.
- Place manual navigation at the vertical midpoint of the image’s left and right edges, using plain triangle icons without surrounding circles.
- Preserve the full showcase when filtering products; support keyboard controls and reduced-motion preferences.

## User profile example

- Provide a `/profile` page and a My profile navigation link, directly accessible for demo review.
- Allow editing username, birthday, and gender, with Save changes and Discard actions.
- Support selecting, previewing, removing, and locally saving a JPG/PNG/WebP avatar up to 2 MB.
- Crop and resize avatar images locally; do not upload them to a backend.
- Keep saved profile values in browser localStorage and handle failed storage safely.
- Require a trimmed username of 2–30 characters; allow an optional valid birthday from 1900 through today.
- Display fictional EUR orders from a separate static data file.
- Show a clickable My orders entry above Personal details, opening the separate `/profile/orders` page.
- On the orders page, filter by awaiting payment or awaiting delivery, expand order details, and provide Back to profile navigation.
- Keep the account and order layout responsive. Omit demo/example labels from the user-facing interface.

## My cart page

- Provide a `/cart` page and a shared cart state across navigation and product cards.
- Merge additions with the same shoe/color; keep different colors in separate rows.
- Display matching shoe images, names, brands, categories, colors, prices, quantities, and subtotals.
- Allow quantity changes down to 0 without removing a row; keep zero rows after refreshing and remove them only with the explicit Remove button.
- Provide a color dropdown on every cart row, update its image, and merge identical shoe/color rows within the quantity limit.
- Provide individual selection and Select all, excluding zero-quantity rows from purchase.
- Display cart summary for selected positive-quantity rows only, with selected product count, Quantity (1 pair / multiple pairs), and exact EUR total.
- Omit the separate pair count next to Your selection.
- Show an empty state with a working Browse shoes link when there are no entries.
- Save cart contents locally, validate stored entries, and use catalogue prices for totals.
- Cap each shoe/color row at 99 and reject additions that exceed the limit.
- Keep the layout responsive and enable Buy selected only when eligible products are selected.

## Selected-item checkout

- Display only selected positive-quantity items on `/checkout` for review.
- Confirming places a browser-local awaiting-payment order and opens My orders.
- Remove only purchased rows from the cart; preserve all unselected and zero-quantity rows.
- Persist new orders and their selected color and price; include them in the profile order count.
- Handle failed storage writes without clearing the cart. No actual payment is processed.

## Shared structure

- Provide a Navbar in the order Browse shoes, My cart, My profile, Login, with a current cart quantity badge.
- Keep pages, reusable components, and static data in separate folders.
- Redirect `/` and unknown routes to `/shoes` so visitors can browse without logging in.
- Include a README with setup steps, folder structure, package explanations, and manual checks.
- Ignore `node_modules`, build output, and local environment files in Git.

## Outside this phase

Real payment, backend order processing, admin features, real authentication, database access, and backend API calls. Initial static orders and new browser-local awaiting-payment orders are displayed together.

## Future connection

The Java backend will use a separate repository. Future work will define API endpoints and connect them to the frontend. No backend environment is required to run this skeleton.

## Backend interface alignment

- The API framework follows the supplied `docs/backend-openapi.json` snapshot (19 operations).
- Configure the server root as `http://localhost:8080`; do not add a shared `/api` prefix.
- Use `/api/shoes`, `/user`, and `/cart/{userId}` with the documented GET/POST/PUT/DELETE methods.
- Cart addition uses `shoeId` and `amount`; unit updates use the increase/decrease routes.
- User writes use `name`, `email`, and `password`. Avatar, birthday/gender, order/checkout, cart color/selection and direct quantity updates are not defined in this backend contract.
- Undocumented features reject explicitly without sending HTTP requests. Existing pages retain their local implementations until live integration and DTO mappings are requested.
