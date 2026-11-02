# BELIEVERS NETWORK

Two independent apps in one repository. They share no dependencies and talk only through the REST API.

- `client/` React, Vite, TypeScript, Tailwind CSS. Public website and PWA.
- `server/` NestJS, TypeScript, Prisma, PostgreSQL. REST API under `/api`.

## Setup

Each app is installed and run on its own. From the project root, `npm run build` builds both apps, and `npm run build:client` or `npm run build:server` builds one. The root file contains no dependencies.

### Server

1. `cd server && npm install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string.
3. Apply the schema: `npm run prisma:migrate:deploy` (production) or `npm run prisma:migrate:dev` (development).
4. Start: `npm run start:dev`

### Client

1. `cd client && npm install`
2. Copy `.env.example` to `.env`. Leave `VITE_API_URL` empty in development so requests go through the dev proxy to `VITE_DEV_API_TARGET` (default `http://localhost:3000`).
3. Start: `npm run dev`

## Environment variables

Server (`server/.env.example`)

| Name | Purpose |
| --- | --- |
| `NODE_ENV` | `development`, `test` or `production`. Swagger docs are disabled in production. |
| `PORT` | Port the API listens on. |
| `DATABASE_URL` | PostgreSQL connection string. Required. |
| `CORS_ORIGINS` | Comma-separated list of frontend origins allowed to call the API. |
| `TRUST_PROXY` | `true` only when running behind a trusted reverse proxy. |
| `APP_PUBLIC_URL` | Public site address used in email links. |
| `JWT_ACCESS_SECRET` | Signs access tokens. Use a long random value in production. |
| `ACCESS_TOKEN_TTL_SECONDS`, `REFRESH_TOKEN_TTL_DAYS`, `EMAIL_VERIFICATION_TTL_HOURS`, `PASSWORD_RESET_TTL_MINUTES` | Token lifetimes. |
| `REFRESH_COOKIE_SAME_SITE` | `strict` (default), `lax` or `none` for the refresh cookie. |
| `EMAIL_PROVIDER`, `EMAIL_API_KEY`, `EMAIL_FROM` | Resend email delivery. All three must be set. If any is missing, the API reports that email was not sent and never simulates delivery. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_FIRST_NAME`, `ADMIN_LAST_NAME`, `ADMIN_WHATSAPP_NUMBER`, `ADMIN_SEX`, `ADMIN_CHRISTIAN_JOURNEY`, `ADMIN_DENOMINATION` | Used only by `npm run prisma:seed` to create or promote the first platform admin. Running it again is safe and never changes an existing password. |

Client (`client/.env.example`)

| Name | Purpose |
| --- | --- |
| `VITE_API_URL` | Public API base URL for production builds. Empty uses `/api`. |
| `VITE_DEV_API_TARGET` | Development proxy target for `/api`. Not a secret. |

No credentials are stored in the repository. Real values belong only in local `.env` files or the hosting provider's settings.

## API routes

- `GET /api/health` checks that the API can reach the database. Returns 503 if it cannot.
- `POST /api/contact` submits the public contact form. Body: `name`, `email`, `topic` (`join`, `general`, `partnership`, `privacy`), `message` (10 to 2000 characters), `privacyConsent` (must be `true`), and an empty `website` honeypot. Returns `{ id, message }` with status 201. Limited to 5 submissions per hour per client.
- `POST /api/auth/register` creates a member account and records consent to the Terms, Privacy Policy, Community Guidelines and foundational beliefs (draft wording). Body includes names, email, password, WhatsApp number, denomination, sex and journey.
- `POST /api/auth/verify-email` confirms an email address from the emailed token. Tokens are single-use.
- `POST /api/auth/resend-verification` and `PATCH /api/auth/email` (unverified members only) send or change the verification email.
- `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout` manage sessions. Access tokens are held in memory; the refresh token is an httpOnly cookie that rotates on every use. Five failed logins lock the account for 15 minutes.
- `POST /api/auth/forgot-password` and `POST /api/auth/reset-password` handle password reset. A successful reset signs out every session.
- `GET /api/auth/me` returns the signed-in member.
- `GET /api/docs` serves Swagger documentation outside production.

## Database

The schema lives in `server/prisma/schema.prisma` with an initial migration in `server/prisma/migrations/`. It has not been applied to any database yet. Applying it needs a reachable PostgreSQL instance and a `DATABASE_URL`.

## Phase 2 scope (accounts)

- Registration, email verification, sign-in, sign-out, password reset and change of unverified email address.
- Protected member area that requires a verified email.
- Denomination (starter list, with "Other" for free text) is information only and grants no permission or leadership.
- Platform admin is created by the seed script. The admin role is separate from organisational executive roles.
- Statement of faith, membership agreement, community guidelines and sex-related wording are marked draft wording and are not approved.

## Phase 1 scope

- Public website pages: home, about, vision and mission, beliefs, communities, network, resources, contact, sign-in placeholder, legal pages, and a not-found page.
- Working contact form that saves submissions to the database.
- Light, dark and system themes; installable PWA with offline page and a safe update prompt.
- API health check, input validation, rate limiting, security headers and consistent error responses.
- Database schema for members, profiles, consent records, privacy requests, audit logs and contact submissions.

## Limitations

- Email delivery depends on Resend being configured. Without `EMAIL_PROVIDER`, `EMAIL_API_KEY` and `EMAIL_FROM`, verification and reset emails are not sent and the app says so.
- Accounts, sessions and the seed script have been type-checked and built but not run against a live database or live Resend account.
- Profiles, photo upload, geography, communities, membership agreement versioning and moderation are not built yet.
- Contact submissions can only be saved once a PostgreSQL database is connected. Until then the API cannot start successfully.
- The database schema has not been run against a live database. End-to-end testing waits for a real PostgreSQL URL.
- Bolt's preview cannot run the client and server together with a database. Test the full flow on your own machine or hosting.
- The service worker caches the site shell and assets only. It never caches member data or API responses.
- Placeholders still need your content: the sitemap domain (`www.example.org`), contact details, legal entity and policy text, the statement of faith (marked pending approval), and the logo.
- Server dependency audit: 12 findings remain. They need breaking upgrades to the NestJS CLI and the file-upload library. Phase 1 has no file uploads, and the CLI is a build tool only.
