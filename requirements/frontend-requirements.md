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
- Clearly describe login as a demo.

## Browse Shoes page

- Display products from a separate static data file.
- Show each shoe's name, price, color, brand, and category.
- Use reusable Bootstrap cards in a responsive grid.
- Allow direct access without authentication.
- Use fictional products and EUR prices for this initial demo.

## Shared structure

- Provide a Navbar with links to both pages.
- Keep pages, reusable components, and static data in separate folders.
- Redirect `/` and unknown routes to `/login`.
- Include a README with setup steps, folder structure, package explanations, and manual checks.
- Ignore `node_modules`, build output, and local environment files in Git.

## Outside this phase

Payment, cart, orders, admin features, real authentication, database access, and backend API calls.

## Future connection

The Java backend will use a separate repository. Future work will define API endpoints and connect them to the frontend. No backend environment is required to run this skeleton.
