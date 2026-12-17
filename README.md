# Auth0 + Express

A minimal, working example of authentication with Auth0 in an Express app, using the official express-openid-connect SDK.

## What it shows

- Universal Login through Auth0
- A protected page at /profile that renders the signed-in user
- A protected API endpoint at /api/me that returns the user as JSON and responds 401 after logout

## Running it

```bash
npm install
cp .env.example .env
npm run dev
```

Then open http://localhost:3000

## Environment variables

- SESSION_SECRET: a 32-byte hex string
- BASE_URL: http://localhost:3000
- AUTH0_ISSUER_BASE_URL: your Auth0 tenant URL
- AUTH0_CLIENT_ID and AUTH0_CLIENT_SECRET: from your Auth0 application

## Auth0 dashboard

Under Application / Regular Web App, set the callback URL to http://localhost:3000/callback, the logout URL to http://localhost:3000/ and the allowed web origin to http://localhost:3000

The SDK exposes /login, /logout and /callback by default.

## License

MIT
