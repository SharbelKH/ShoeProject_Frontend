# Shoe Store Frontend

A small school project built with React, Vite, and Bootstrap. This repository contains the frontend. The Java backend will live in a separate repository and connect through API endpoints in a later phase.

## What is included

- Backend session login and registration on one Login page, using the authentication components from main.
- A publicly accessible Browse Shoes page with six fictional products and local SVG illustrations.
- Search by name, brand, color, or category; combine category and brand filters.
- Sort by featured order, price, or name, with clear filters and an empty-results state.
- An editable example profile with username, birthday, gender, and local avatar upload.
- Four fictional orders, filterable by awaiting payment or awaiting delivery, with expandable details.
- Per-shoe quantity controls (0–99, initially 0) and a color selector with three matching preview images.
- Add to cart appears at quantity 1 or higher. My cart supports editable colors, retained zero-quantity rows, explicit removal, item selection, selected totals, and saved cart contents.
- Checkout reviews only selected positive-quantity items and records a local awaiting-payment order, leaving other cart rows untouched.
- An automatic homepage shoe showcase covering all six shoes, with mixed colors, manual arrow and dot navigation.
- A shared navigation bar and reusable shoe and order cards.
- A responsive Bootstrap layout.

Login submits to `/user/login`, verifies the session with `/user/me`, and opens the protected `/account` page. Registration is available through Create an account on `/login?mode=register`; `/register` redirects there. Browsing is also available directly from the navigation bar. The profile and orders are frontend examples. Profile details and the resized avatar are saved in this browser using localStorage; the initial order snapshots remain static and newly placed awaiting-payment orders are saved locally. The cart is shared across pages and saved in browser localStorage. Only authentication calls the backend; there are no real payments, backend order processing, or admin features.

The current interface uses neutral copy without demo/example labels. Product data and initial orders are static; profile, cart, and newly placed orders use browser-local storage, while authentication uses the backend session.

## Backend API scaffold

The framework in `src/api/` matches all 19 operations in the supplied [OpenAPI snapshot](docs/backend-openapi.json): shoes, users, login/registration/session, and cart access/unit-step changes. The server root is `http://localhost:8080`; paths intentionally mix `/api/shoes`, `/user`, and `/cart`. Do not append `/api` to the configured base URL.

See [backend integration framework](docs/backend-api.md) for exact signatures, DTO fields, and feature gaps. Copy `.env.example` to `.env.local` when configuring the host. Storefront, profile editing, cart, and orders retain their local implementation. Authentication from main uses the shared HTTP client; live backend behavior has not been verified here.

The supplied backend does not define orders, avatars, birthday/gender, cart colors/selection, or an arbitrary set-quantity route. Their API placeholders reject with `UNSUPPORTED_OPERATION` rather than calling guessed routes. Current local page features remain available.

Run `npm test` for contract and HTTP-client tests. They use mocked responses and do not contact the backend.

## Requirements and setup

### First-time setup for partners

1. Install Git and Node.js 24 LTS. npm is included with Node.js. You can use the official installer at https://nodejs.org/en/download or install Node through nvm if you already use it.
2. Clone the frontend repository and enter its folder:

```bash
git clone https://github.com/SharbelKH/ShoeProject_Frontend.git
cd ShoeProject_Frontend
```

3. Check your installed versions:

```bash
node --version
npm --version
```

Node should show `v24.x.x`. If you use nvm, run `nvm install` and `nvm use` in the project folder; `.nvmrc` selects Node 24. If you used the Node installer, skip the nvm commands.

4. Install the project dependencies and start the frontend:

```bash
npm ci
npm run dev
```

5. Open the URL printed in the terminal, normally http://localhost:5173. Keep the terminal running while using the app. Press Ctrl+C to stop the server.

Browsing and local cart/profile features need no backend. Login, registration, and Account require the backend at the configured server root and real test-account credentials. Arbitrary passwords no longer authenticate. Prefer `http://localhost:5173` when using the session backend on `localhost:8080`.

### Running the project again

If you installed Node through nvm:

```bash
nvm use
npm install
npm run dev
```

Run these commands from the repository folder. Open the local URL printed by Vite, normally http://localhost:5173.

For a fresh clone, `npm ci` can replace `npm install` to install the exact versions in `package-lock.json`. Each partner installs dependencies on their own computer; `node_modules` is not committed to Git.

### Getting updates from GitHub

After saving and committing your own changes, get the team's latest code:

```bash
git pull
npm ci
npm run dev
```

`npm ci` reinstalls the versions from the lock file, including any new dependencies added by your partners.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the frontend into `dist` |
| `npm test` | Test the backend API scaffold without network calls |
| `npm run preview` | Preview the built frontend locally |

## Folder structure

```text
ShoeProject_Frontend/
├── public/
│   └── shoes/              # 18 SVG previews: six shoes, three colors each
├── requirements/
│   └── frontend-requirements.md
├── src/
│   ├── api/                  # Shared client and provisional service endpoints
│   ├── components/
│   │   ├── QuantityControl.jsx
│   │   ├── ShoeShowcase.jsx
│   │   ├── OrderCard.jsx
│   │   ├── Navbar.jsx
│   │   └── ShoeCard.jsx
│   ├── context/
│   │   └── CartContext.jsx
│   ├── data/
│   │   ├── cart.js
│   │   ├── orderHistory.js
│   │   ├── orders.js
│   │   ├── profile.js
│   │   └── shoes.js
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── BrowseShoes.jsx
│   │   ├── UserProfile.jsx
│   │   ├── Checkout.jsx
│   │   ├── MyOrders.jsx
│   │   └── MyCart.jsx
│   ├── styles.css
│   ├── App.jsx
│   └── main.jsx
├── .gitignore
├── .nvmrc
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

## How the code works

1. `index.html` contains the root element where React displays the app.
2. `main.jsx` starts React, imports Bootstrap CSS, and enables `BrowserRouter`.
3. `App.jsx` wraps pages in `CartProvider`, displays the Navbar, and selects a page using React Router. The cart badge, product cards, and My cart share this state.
4. `Login.jsx` renders the shared `AuthForm` in login or registration mode. `AuthProvider` checks the server session, and `ProtectedRoute` guards Account. The original storefront routes remain public.
5. `BrowseShoes.jsx` holds search, category, brand, and sort choices in `useState`. It filters and sorts a new array from `shoes.js`, then uses `map` to display reusable cards. It reads the optional welcome message with `useLocation`.
6. `ShoeCard.jsx` receives a shoe through a prop. Props pass information from a parent component to a child component.
7. `UserProfile.jsx` keeps saved and draft profile values separately. Save changes writes validated details to localStorage; Discard restores the saved values. Avatars are cropped to a 320px square locally.
8. `MyOrders.jsx` displays and filters the order list on a separate route. `OrderCard.jsx` renders order snapshots from `orders.js`, calculates EUR totals in cents, and expands order/payment/delivery details. New local orders appear in this list as awaiting payment. No financial actions are performed.
9. `CartContext.jsx` saves cart entries and shares actions across pages. `cart.js` validates saved shoe/color references, merges matching variants, and calculates totals in integer cents using catalogue prices.
10. `MyCart.jsx` displays selected variants and uses the shared `QuantityControl.jsx` to adjust quantities. Reducing a cart row to zero preserves it and clears its selection. Only the Remove action deletes it. Color changes update previews and combine matching variants within the quantity limit.
11. `Checkout.jsx` reviews selected items. `orderHistory.js` saves an awaiting-payment order and removes only purchased rows from the cart, with rollback if a storage write fails.

Bootstrap classes provide styling. For example, `row` creates a grid row, `col-sm-6` gives each card half the row on small screens, and `col-lg-4` gives each card one third on large screens. Custom styling in `styles.css` adds the collection banner, card artwork backgrounds, and mobile layout. No Bootstrap JavaScript is needed. Google Fonts enhances the typography when online; system sans-serif fallbacks work offline. All 18 color previews are local SVGs in `public/shoes`.

## Routes

| URL | Page |
| --- | --- |
| `/` | Redirects to `/shoes` |
| `/login` | Login with a Create an account link |
| `/login?mode=register` | Registration on the shared Login page |
| `/register` | Redirects to `/login?mode=register` |
| `/account` | Backend account protected by a verified session |
| `/shoes` | Browse Shoes |
| `/cart` | My cart: colors, quantity, selection, removal, and selected total |
| `/checkout` | Review selected items and place a local awaiting-payment order |
| `/profile` | Example profile with a My orders link above Personal details |
| `/profile/orders` | Order list with payment/delivery filters and order details |
| Any unknown URL | Redirects to `/shoes` |

## Packages

| Package | Purpose |
| --- | --- |
| `react` | Build components and manage form state |
| `react-dom` | Display React in the browser |
| `react-router-dom` | Navigate between pages |
| `bootstrap` | Style forms, cards, navigation, and the grid |
| `vite` | Run the development server and build the app |
| `@vitejs/plugin-react` | Enable React support in Vite |

Package versions are recorded in `package.json`; exact installed versions are recorded in `package-lock.json`.

## Making simple changes

- Edit `src/data/shoes.js` to change products. Give each shoe a unique `id`, keep `price` numeric, and list its colors under `variants` with a local image, background, and swatch. The first variant supplies the default color/image for the banner and order cards.
- Edit the files in `src/pages` to change page content.
- Edit the files in `src/components` to change shared UI.

## Manual checks

- Open `/login`: email, password, and Login button should appear.
- Submit an empty form or invalid email: the browser should prevent submission.
- With the backend running, submit valid test credentials: the session should be verified before `/account` opens. Invalid credentials should show an error. Without a backend, Browse Shoes should still work.
- Open `/shoes` directly without logging in: all six cards should display name, price, color, brand, category, and a shoe illustration.
- Use + and − on each card: quantities should start at 0, change independently, and stay between 0 and 99. Add to cart should be hidden at 0 and appear at 1 or higher.
- Choose each color: the preview, image description, swatch, and image background should match the selection.
- Change a quantity and color, hide the shoe using a category filter, then show it again: both selections should remain. Sorting should also preserve them. Selections reset on page reload or navigation.
- Search `olive`: Trail Boots should appear with its Olive preview when no color has been explicitly selected for that shoe.
- Choose Casual: only Everyday Sneakers and Summer Sandals should remain.
- Search `blue`: only Sprint Runners should remain. Clear the search and combine brand/category filters.
- Search an unmatched term: check the empty state, then click Show all shoes.
- Sort by price ascending: Summer Sandals (€34.99) should come first; Trail Boots (€109.99) should come last. Check descending and name sorting too.
- Use the Navbar to move between pages.
- Resize the browser: cards should use one column below 576px, two from 576px, and three from 992px. Check search, filters, and navigation at 375px wide.
- Refresh `/shoes` and visit an unknown URL to check routing.
- Run `npm run build` to check the production build.

## Cart checks

- The navigation order should be Browse shoes, My cart, My profile, Login.
- Start with an empty cart: show Your cart is empty and a Browse shoes link.
- On Browse Shoes, increase a quantity from 0 to 1: Add to cart should appear. Decrease to 0: it should disappear.
- Add one Black Everyday Sneakers twice: My cart should contain one Black row with quantity 2.
- Add White Everyday Sneakers: it should use a separate row and the matching white image.
- Add two Green Sprint Runners: with two Black sneakers and one White sneaker, select all positive-quantity rows; the selected total should be €359.95.
- Adjust quantities: line subtotals and navigation count should update together. Cart summary includes only selected rows with positive quantities.
- Change colors in My cart: preview and swatch should update. Choosing a matching shoe/color combines the rows, unless that would exceed 99 pairs.
- Reduce a cart row from 1 to 0: keep the row and image, show €0.00, disable its selection, and preserve it after refresh. Only Remove deletes it. Removing the final row restores the empty state.
- Refresh `/cart` and move between pages: cart entries should remain.
- A matching shoe/color row cannot exceed 99. An addition over the limit should show an error and leave the cart unchanged.
- Check one product: only its pairs and amount should be counted. Select all should exclude zero-quantity rows and show a mixed state when only some eligible rows are checked.
- Cart summary should display selected Quantity as 1 pair or multiple pairs. The Your selection heading should have no separate pair count.
- Check the cart and navigation at 320px and 375px wide without horizontal overflow.

Cart storage contains shoe IDs, colors, quantities, and selection flags. Displayed prices are read from the catalogue. No real payment action is connected.

## Selected-item checkout checks

- With nothing selected, Buy selected is disabled; direct access to `/checkout` shows No items selected.
- Select one cart row and click Buy selected: only that row should appear in Checkout, with the selected color, quantity, and exact total.
- Click Place order: navigate to My orders and show a new awaiting-payment order. Refresh to verify it persists, including its color and purchase price.
- Return to My cart: unselected rows and zero-quantity rows must remain; only the purchased rows should be removed.
- The profile’s My orders count includes local orders. New orders do not invent a shoe size, because the cart has no size selection yet.
- New orders remain awaiting payment. No card collection, payment processing, or delivery integration is implemented.

## Homepage showcase checks

- Open `/shoes`: the top exhibition should automatically advance every four seconds and loop through all six shoes.
- Check that image, name, color, category, background, and active dot change together.
- Use the plain triangular Previous shoe and Next shoe controls at the vertical midpoint of the image’s left and right edges; navigation should wrap between the last and first slides.
- Select a dot to jump directly to a shoe. Automatic rotation should continue four seconds after a manual switch.
- No play/pause button is shown. Autoplay starts by default and pauses only while the browser tab is hidden.
- Arrow buttons and dots should work with a keyboard. Reduced-motion preferences remove the transition animation.
- Filter the product grid: the showcase should continue to include every shoe.
- Check the showcase, caption, and controls on narrow screens.

## Profile example checks

- Open `/profile` or use My profile in the navigation bar.
- Edit username, birthday, and gender. Save changes, refresh, and verify the values remain.
- Make another edit, then click Discard: the last saved values should return.
- Try a blank/whitespace username and a future birthday: saving should be blocked.
- Upload a JPG, PNG, or WebP up to 2 MB. Check the square preview, save, then refresh.
- Remove the avatar, save, and verify the initials return. Discard should restore a saved avatar.
- Try an unsupported file, a damaged image, or an image over 2 MB: an error should appear.
- On `/profile`, click My orders above Personal details: `/profile/orders` should open and display the orders.
- Switch between All orders, Awaiting payment, and Awaiting delivery. A fresh browser starts with 4 / 2 / 2; newly placed orders increase the total and awaiting-payment counts.
- Use Back to profile to return to personal details. Refresh `/profile/orders` to check direct access.
- Expand order details. Delivery orders show fictional carrier, estimated date, and tracking reference.
- Check order SS-1048: €59.99 + €34.99 = €94.98.
- Resize to a narrow screen: the profile summary, details form, and orders should stack without horizontal overflow.

The avatar stays on the device; it is not uploaded to a server. Private browsing, cleared browser data, storage restrictions, or a different browser/device may remove or hide saved changes. Automated avatar upload through the ChatGPT Chrome extension may require its file-access setting; ordinary user file selection does not depend on that extension.

## Later backend integration

The frontend and Java backend remain separate projects. Later, agree on endpoint URLs and JSON fields, then replace static product/order data and browser-local profile/cart/order storage with API requests and connect the login form to real authentication. The backend may need CORS configuration if it runs on a different origin.

The API contract scaffold and backend session authentication are implemented; storefront data integration still remains. This skeleton follows the requirements described for this task; compare it with the full SRS when that document is available.

When deploying, configure the web host to serve `index.html` for frontend routes such as `/shoes`, because this project uses `BrowserRouter`.
