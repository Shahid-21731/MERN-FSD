# Frontend Authentication Workflow

A React frontend for the Exercise 3 authentication API. It includes registration, login, a protected dashboard, profile reload, session restoration, and logout. The browser uses same-origin `/api` requests and never reads or stores the httpOnly token in JavaScript.

## Setup

1. Install Node.js 20.19 or later and run `npm install` in this folder.
2. Replace `https://YOUR-BACKEND.onrender.com` in **both** `vite.config.js` and `vercel.json` with your deployed Exercise 3 Render URL, without a trailing slash. Check its `/health` endpoint first.
3. Run `npm run dev` and open the URL printed by Vite (normally `http://localhost:5173`). Restart Vite after changing the proxy target.
4. Run `npm run build` to check the production build and `npm audit` to check dependencies.

The backend must implement `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, and `POST /api/auth/logout` with the response structure in the assignment. A running Exercise 3 backend is required: the Exercise 2 code in this repository is not a substitute.

## Deployment

Import the existing repository into Vercel and select `04-MERN-AUTH-FRONTEND-EXERCISE` as the root directory. Use the Vite framework preset, `npm run build`, and `dist` as the output directory. The first rewrite forwards `/api` to Render; the second serves the SPA for routes such as `/dashboard`. Do not call the Render URL directly from browser code. Production deployment and live cookie behavior must be verified with your own backend and Vercel account.

## Testing

The assignment lists browser tests for registration, validation, login, refresh, protected routes, session expiry, logout and the production proxy. Use a test account, inspect network responses and the cookie in browser DevTools, and repeat the specified checks on Vercel. With an httpOnly cookie, `document.cookie` cannot read the token. A backend outage is shown as a connection error; an initial 401 from `/me` is a normal guest session.

The trainer requires axios `1.21.1` and React Router 7. No tokens, database credentials, or backend secrets belong in this frontend repository.
