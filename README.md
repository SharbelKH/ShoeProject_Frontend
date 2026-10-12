# Shoe Store Frontend

A small school project built with React, Vite, and Bootstrap. This repository contains the frontend. The Java backend will live in a separate repository and connect through API endpoints in a later phase.

## What is included

- A demo login form with email and password inputs.
- A Browse Shoes page with six sample products.
- A shared navigation bar and reusable shoe cards.
- A responsive Bootstrap layout.

Login only redirects to the shoe page and shows a welcome message. It does not authenticate users. Browsing is also available directly from the navigation bar. There are no backend calls, cart, payments, orders, or admin features.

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

To try the demo login, use `student@example.com` and `demo123`. Any valid email and non-empty password work; there is no real authentication yet. A backend or database is not needed.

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
| `npm run preview` | Preview the built frontend locally |

## Folder structure

```text
ShoeProject_Frontend/
├── requirements/
│   └── frontend-requirements.md
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   └── ShoeCard.jsx
│   ├── data/
│   │   └── shoes.js
│   ├── pages/
│   │   ├── Login.jsx
│   │   └── BrowseShoes.jsx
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
3. `App.jsx` displays the Navbar and selects a page using React Router.
4. `Login.jsx` uses `useState` to hold the email and password while typing. The browser checks required fields and email format. `handleSubmit` prevents a page reload and uses `useNavigate` to open `/shoes`.
5. `BrowseShoes.jsx` uses `map` to create one card for each object in `shoes.js`. It reads the optional welcome message with `useLocation`.
6. `ShoeCard.jsx` receives a shoe through a prop. Props pass information from a parent component to a child component.

Bootstrap classes provide styling. For example, `row` creates a grid row, `col-sm-6` gives each card half the row on small screens, and `col-lg-4` gives each card one third on large screens. No Bootstrap JavaScript is needed for this simple navigation bar.

## Routes

| URL | Page |
| --- | --- |
| `/` | Redirects to `/login` |
| `/login` | Demo login |
| `/shoes` | Browse Shoes |
| Any unknown URL | Redirects to `/login` |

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

- Edit `src/data/shoes.js` to change products. Give each shoe a unique `id`, and keep `price` as a number. Sample prices use EUR.
- Edit the files in `src/pages` to change page content.
- Edit the files in `src/components` to change shared UI.

## Manual checks

- Open `/login`: email, password, and Login button should appear.
- Submit an empty form or invalid email: the browser should prevent submission.
- Submit `student@example.com` and any non-empty sample password: `/shoes` should open with a welcome message.
- Check that all six cards display name, price, color, brand, and category.
- Use the Navbar to move between pages.
- Resize the browser: cards should stack on narrow screens and form multiple columns on wider screens.
- Refresh `/shoes` and visit an unknown URL to check routing.
- Run `npm run build` to check the production build.

## Later backend integration

The frontend and Java backend remain separate projects. Later, agree on endpoint URLs and JSON fields, then replace static product data with an API request and connect the login form to real authentication. The backend may need CORS configuration if it runs on a different origin.

No API contract or authentication behavior is implemented yet. This skeleton follows the requirements described for this task; compare it with the full SRS when that document is available.

When deploying, configure the web host to serve `index.html` for frontend routes such as `/shoes`, because this project uses `BrowserRouter`.
