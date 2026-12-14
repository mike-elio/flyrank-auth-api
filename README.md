# Flyrank Auth API

A Node.js and Express API for email and password authentication with Supabase Auth. Users can create an account, sign in, and use an access token to request their profile or dashboard. Swagger UI lets you try every route from a browser.

## Run locally

You need Git, Node.js 24 LTS with npm, and a Supabase project with email and password authentication enabled. No custom database tables are required.

### 1. Clone and install

```sh
git clone https://github.com/mike-elio/flyrank-auth-api.git
cd flyrank-auth-api
npm ci
```

### 2. Configure Supabase

Create a file named `.env` next to `server.js`. Replace both placeholders with the project URL and publishable key from your Supabase project's **Connect** dialog.

```dotenv
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_KEY=YOUR_PUBLISHABLE_KEY
```

Use the publishable key or legacy `anon` key. This app does not need a secret or `service_role` key. Git ignores `.env` and `.env.*`. Keep your local configuration out of commits and screenshots. See [Supabase API keys](https://supabase.com/docs/guides/api/api-keys).

### 3. Start the server

```sh
npm run dev
```

Open [Swagger UI](http://localhost:3000/api-docs/) or check [the public endpoint](http://localhost:3000/public/info). The public endpoint should return HTTP 200 with a welcome message. To run without file watching, use `node server.js`.

## Try an authenticated request

1. In Swagger UI, expand **POST /auth/signup**, select **Try it out**, enter an email you control and a password, then click **Execute**. If [email confirmation](https://supabase.com/docs/guides/auth/passwords) is enabled, confirm the account from your inbox before logging in. You can skip signup if you already have a confirmed user.
2. Execute **POST /auth/login** with the same JSON fields, `email` and `password`. Copy the access token from the response. The current field name is `"token "` with a trailing space. Leave `refresh_token` for session renewal.
3. Click **Authorize**, paste only the access token, then select **Authorize** and **Close**. Swagger adds the `Bearer` prefix.
4. Execute **GET /protected/profile**. A valid token returns HTTP 200 and your user object. Clear the token in **Authorize** and try again to verify HTTP 401.

## API reference

Base URL is `http://localhost:3000`. Send POST bodies as `application/json`. Protected routes require `Authorization: Bearer <access-token>` even when the browser has a login cookie.

| Method | Path | Auth required | Success |
| --- | --- | --- | --- |
| POST | `/auth/signup` | No | 201 · Create an account and return the user |
| POST | `/auth/login` | No | 200 · Return access and refresh tokens |
| GET | `/public/info` | No | 200 · Return a public greeting |
| GET | `/protected/profile` | Yes | 200 · Return the authenticated user |
| GET | `/protected/dashboard` | Yes | 200 · Return a dashboard greeting |
| GET | `/auth/logout` | Yes | 204 · Request sign-out, no response body |
| GET | `/` | No | 302 · Redirect to Swagger UI |
| GET | `/api-docs/`, `/docs/` | No | 200 · Interactive documentation |
| GET | `/openapi.json` | No | 200 · OpenAPI 3.0.3 specification |

Missing email or password fields return HTTP 400. Incorrect login credentials and missing or invalid bearer tokens return HTTP 401. After requesting logout, clear the token in Swagger UI as well.

## Swagger UI

![Local Swagger UI showing signup, login, public info and the three protected routes](swagger-ui.png)
