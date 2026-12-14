# PizzaHub

**A full-stack, role-based pizza ordering and delivery marketplace.**

[Live demo](https://pizzahub-six-client.vercel.app) · [Client repository](https://github.com/JamilurCodes/pizzahub-client) · [Server repository](https://github.com/JamilurCodes/pizzahub-server) · [API health](https://pizzahub-server-six-pi.vercel.app/api/health)

[![Live demo](https://img.shields.io/badge/live-pizzahub--six--client.vercel.app-2ea44f?style=flat-square)](https://pizzahub-six-client.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-1.7-6C47FF?style=flat-square)](https://www.better-auth.com/)

PizzaHub gives customers a place to discover local pizzerias and order delivery, gives restaurants
the tools to publish menus and fulfil orders, and gives administrators a single view for moderating
users, menus and payments.

This repository is the **Next.js client**: the storefront, authentication screens and role-based
dashboards. The Express + MongoDB API, JWT verification, Stripe webhook and ImgBB upload proxy live
in the companion [`pizzahub-server`](https://github.com/JamilurCodes/pizzahub-server) repository.
Better Auth stays in the client so the session cookie is always same-origin.

## Contents

- [Live demo](#live-demo)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Demo data](#demo-data)
- [Quick tour](#quick-tour)
- [Stripe setup](#stripe-setup)
- [ImgBB setup](#imgbb-setup)
- [Challenge implementations](#challenge-implementations)
- [Optional features](#optional-features)
- [API overview](#api-overview)
- [Deployment](#deployment)
- [Scripts](#scripts)
- [Security notes](#security-notes)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)

## Live demo

| Resource | URL |
| --- | --- |
| Storefront | <https://pizzahub-six-client.vercel.app> |
| REST API (public menu) | <https://pizzahub-server-six-pi.vercel.app/api/menu> |
| API health | <https://pizzahub-server-six-pi.vercel.app/api/health> |

The production site is seeded with demo data. Admin credentials are supplied separately through the
assignment submission form and are intentionally not stored in this repository.

## Screenshots

| Storefront | Storefront in dark mode |
| --- | --- |
| ![PizzaHub homepage](docs/screenshots/home-light.jpg) | ![PizzaHub homepage in dark mode](docs/screenshots/home-dark.jpg) |

| Browse menu | Browse menu in dark mode |
| --- | --- |
| ![PizzaHub menu with filters](docs/screenshots/menu-light.jpg) | ![PizzaHub menu in dark mode](docs/screenshots/menu-dark.jpg) |

| Customer order timeline | Vendor dashboard |
| --- | --- |
| ![Customer order timeline](docs/screenshots/orders-dark.jpg) | ![Vendor dashboard](docs/screenshots/vendor-dark.jpg) |

## Features

### Customer experience

- Public storefront with a full-bleed pizza hero, featured menu, category grid, “why choose us”,
  how-it-works and a responsive footer.
- Menu discovery with **name search, category and location filters, price sorting and pagination**.
  Filter state lives in the URL, so results are shareable and browser navigation works.
- Protected item details with multiple images, vendor information, location, price and a delivery
  date/address order form.
- Customer dashboard with order statistics, a status-filtered order list, cancellation for pending
  orders and an order progress timeline.
- Profile settings for name, photo and (for vendors) restaurant name. Email, role and subscription
  plan are read-only.

### Vendor experience

- Dashboard overview with menu visibility, order pipeline and subscription status.
- Menu CRUD with ImgBB uploads, category, location, price and per-status filters.
- Free vendors are limited to three active items; Premium vendors are unlimited and receive a
  Premium badge plus featured placement on the homepage.
- Incoming orders with accept/reject actions and server-enforced state transitions.
- Premium subscription checkout through Stripe Checkout, activated only by a verified webhook.

### Admin experience

- Marketplace overview with user, vendor, customer, menu, order and revenue counts.
- User management with name/email search, role filtering, role changes and block/unblock.
- Menu moderation with search, status filters, approval, rejection, deactivation and deletion.
- Read-only transaction history with vendor, plan, amount, currency, status and dates.

### Platform

- **Better Auth** email/password and Google sign-in, with a database hook that prevents public
  sign-ups from creating `admin` accounts.
- **JWT access to the Express API** through the Better Auth JWT plugin and JWKS verification.
- **Role guards** on every dashboard segment: wrong-role users are redirected, blocked users see a
  restricted-account screen and unauthenticated visitors go to `/sign-in?callbackURL=…`. Session
  checks run on the server, so private routes survive a hard refresh without bouncing to sign-in.
- **Dark/light mode** with OS-preference default, first-paint theme bootstrap and persistence.
- Loading skeletons, route-level error/not-found pages and toast feedback for every mutation.
- **Shareable and crawlable**: generated `robots.txt`, `sitemap.xml`, web manifest, a 1200×630 Open
  Graph card and per-page titles/canonicals; dashboards and auth screens are `noindex`.
- Responsive layouts verified at 390 px, 768 px and 1440 px.

## Tech stack

| Concern | Technology |
| --- | --- |
| Language | TypeScript (strict) |
| Framework | Next.js 16 App Router, Turbopack, React Compiler |
| UI | React 19, Tailwind CSS v4, shadcn `base-nova`, Base UI primitives |
| Motion and icons | `motion`, `lucide-react` |
| Authentication | Better Auth with the MongoDB adapter, email/password, Google OAuth and JWT plugin |
| Data | MongoDB (`pizzahub` database), shared with the API |
| API | Express 5 + TypeScript, Zod, `jose`, Stripe and ImgBB |
| Hosting | Vercel (client and API) |

**Client npm packages:** `next`, `react`, `react-dom`, `better-auth`, `@better-auth/mongo-adapter`,
`mongodb`, `tailwindcss`, `@tailwindcss/turbopack`, `@base-ui/react`, `shadcn`,
`class-variance-authority`, `tw-animate-css`, `motion`, `lucide-react`, `react-icons`.

**API npm packages:** `express`, `cors`, `dotenv`, `mongodb`, `zod`, `jose`, `stripe`, `multer`,
with `tsx` and TypeScript for the build.

## Architecture

```text
Browser
  │
  ├── Next.js App Router (Vercel)
  │     ├── Better Auth ── session cookie (same-origin)
  │     ├── Server Components ── authenticated fetches
  │     └── /api/auth/token ── short-lived JWT for the API
  │
  └── Express API (Vercel)
        ├── verifies JWT via the Better Auth JWKS endpoint
        ├── re-reads the user from MongoDB for role/block checks
        ├── enforces resource ownership
        ├── Stripe Checkout + signature-verified webhook
        └── ImgBB uploads
```

Both services read the same MongoDB database. The client owns authentication; the API never trusts a
role or user id from the request body or token claims alone.

### Authentication flow

1. Better Auth creates an httpOnly session cookie after email/password or Google sign-in.
2. `getApiToken()` mints a short-lived JWT from `GET /api/auth/token`.
3. `apiFetch()` sends it to the Express API as `Authorization: Bearer <token>`.
4. The API verifies the signature, issuer and audience against `/api/auth/jwks`, then re-reads the
   user from MongoDB to enforce `role` and `isBlocked`.
5. `requireRole(...)` and ownership-scoped queries protect every private route.

## Project structure

```text
src/
  app/
    (auth)/                    # split-screen auth layout
      sign-in/, sign-up/
    api/auth/[...all]/         # Better Auth handler (GET + POST)
    dashboard/
      page.tsx                 # role-based redirect after sign-in
      customer/                # overview + orders
      vendor/                  # overview, menu CRUD, orders, subscription
      admin/                   # overview, users, menu moderation, transactions
      profile/                 # shared profile settings
    menu/                      # public menu + protected item details
    payment/                   # Stripe success / cancel landing pages
    layout.tsx                 # theme bootstrap, fonts, metadata, header, footer, Toaster
    page.tsx                   # marketing homepage
    globals.css                # brand tokens, light + dark themes
    error.tsx, not-found.tsx   # route error boundary and custom 404
    robots.ts, sitemap.ts      # crawl rules and public URLs
    manifest.ts, icon.svg      # installable app metadata and favicon
    opengraph-image.tsx        # generated 1200×630 social card
    global-error.tsx           # self-contained root-layout fallback
  components/
    dashboard/                 # shell, stat cards, tables, charts, order timeline
    home/, menu/, auth/        # page sections, cards and forms
    payment/                   # checkout status polling
    ui/                        # shadcn primitives
    theme-toggle.tsx           # dark/light switch
    site-header.tsx            # responsive, session-aware navbar
    site-footer.tsx            # global footer
    user-menu.tsx              # avatar dropdown and sign out
  lib/
    auth.ts                    # Better Auth server config (server-only)
    auth.client.ts             # typed browser auth client
    api.ts                     # public fetch + bearer-token fetch helpers
    server-api.ts              # authenticated fetch for Server Components
    dashboard.ts               # session and role guards
    navigation.ts              # callbackURL sanitising (open-redirect guard)
    order-format.ts            # order status labels, dates and money formatting
    password.ts                # shared password policy
    search-params.ts           # URL parameter parsing helpers
    site.ts                    # canonical origin + shared metadata copy
    subscription.ts            # effective Premium-plan check (expiry aware)
    url.ts                     # http(s) image validation and next/image host guard
    utils.ts                   # `cn()` class merge helper
  types/                       # shared API types
docs/screenshots/              # README screenshots
AGENTS.md                      # contributor conventions
```

`AGENTS.md` records the conventions used by contributors and AI coding agents, and is worth reading
before opening a pull request.

## Getting started

### Prerequisites

- **Node.js 20.9+** (Next.js 16 requires a modern Node runtime).
- **MongoDB** — Atlas or a local instance. The client and API must use the same database because
  Better Auth stores users and sessions there.
- Optional integrations: **Stripe** test keys, **Google OAuth** credentials and an **ImgBB** API key.

### 1. Clone both repositories

```bash
git clone https://github.com/JamilurCodes/pizzahub-client.git
git clone https://github.com/JamilurCodes/pizzahub-server.git
```

### 2. Start the API

```bash
cd pizzahub-server
npm install
cp .env.example .env        # Windows: Copy-Item .env.example .env
npm run dev                 # http://localhost:5000
```

Fill in `MONGODB_URI` and `BETTER_AUTH_URL` before starting. See
[Environment variables](#environment-variables) for the full server list.

### 3. Start the client

In a second terminal:

```bash
cd pizzahub-client
npm install
cp .env.example .env        # Windows: Copy-Item .env.example .env
npm run dev                 # http://localhost:3000
```

Generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32` (or any 32-byte random string), then
open <http://localhost:3000>.

## Environment variables

### Client (`pizzahub-client/.env`)

| Name | Required | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Yes | Signs sessions and encrypts the JWKS key material |
| `BETTER_AUTH_URL` | Yes | Public client origin; also the JWT issuer and audience |
| `MONGODB_URI` | Yes | Shared MongoDB connection string |
| `MONGODB_DB_NAME` | No | Database name (default `pizzahub`); must match the API's `DB_NAME` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | For Google login | OAuth credentials |
| `NEXT_PUBLIC_API_URL` | No | Express API origin (default `http://localhost:5000`) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | No | Auth client origin; omit to use the current origin |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical origin for metadata, `robots.txt`, `sitemap.xml` and the OG image; detected from Vercel when omitted |
| `BETTER_AUTH_TRUSTED_ORIGINS` | No | Extra comma-separated origins allowed to call Better Auth |

`NEXT_PUBLIC_*` values are the only variables exposed to the browser. `BETTER_AUTH_URL` is
server-only, so `createAuthClient` deliberately defaults to the current origin.

### API (`pizzahub-server/.env`)

| Name | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Database connection string |
| `DB_NAME` | No | Database name (default `pizzahub`); must match `MONGODB_DB_NAME` |
| `BETTER_AUTH_URL` | Yes | Client origin; JWTs are verified against `<url>/api/auth/jwks` |
| `CLIENT_URL` | Yes | Allowed CORS origin (default `http://localhost:3000`) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | For payments | Premium checkout and webhook verification |
| `STRIPE_PREMIUM_AMOUNT`, `STRIPE_CURRENCY`, `STRIPE_PREMIUM_DAYS` | No | Subscription price (defaults: `1999`, `usd`, `30`) |
| `IMGBB_API_KEY` | For uploads | Menu image hosting |

Keep `BETTER_AUTH_URL` identical on both services: it is the JWT issuer and audience, and the API
also fetches the client's JWKS endpoint from it.

## Demo data

The server ships a repeatable seed that migrates older menu documents and fills the marketplace
with a realistic dataset. The client must be running because the script signs demo accounts up
through Better Auth.

```powershell
cd pizzahub-server
$env:SEED_PASSWORD="PizzaHub123!"
npm run seed
```

On macOS or Linux, use `SEED_PASSWORD="PizzaHub123!" npm run seed` instead.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@pizzahub.test` | `SEED_PASSWORD` |
| Vendor (Premium) | `crustandember@pizzahub.test` | `SEED_PASSWORD` |
| Vendor | `slicestreet@pizzahub.test` | `SEED_PASSWORD` |
| Vendor | `goldenslice@pizzahub.test` | `SEED_PASSWORD` |
| Customer | `customer@pizzahub.test` | `SEED_PASSWORD` |
| Customer | `customer2@pizzahub.test` | `SEED_PASSWORD` |

The seed creates 12 approved items (two per category), two pending items for moderation, one
rejected item, one inactive item, six orders across every status and one succeeded transaction.
Legacy rows are migrated before deletion, and the script refuses to run against production unless
`SEED_ALLOW_PRODUCTION=true` is set explicitly.

## Quick tour

After seeding, sign in with the accounts above to walk through each role:

1. **Customer** — browse `/menu`, search and filter, open an item and place an order. The order
   appears in **My orders** with an accepted/pending timeline; cancel it while it is still pending.
2. **Vendor** — open the menu manager to create, edit or deactivate items, then accept or reject the
   customer's order from **Orders**. The subscription page shows the free-plan limit and the Stripe
   upgrade flow.
3. **Admin** — review the marketplace overview, change a role, block/unblock an account, approve a
   pending menu item and inspect the transaction list.
4. **Theme** — use the header toggle (or the OS preference) to verify both light and dark layouts.

## Stripe setup

Stripe is used only for vendor Premium subscriptions; customer orders do not collect payment.

### Local development

1. Add the test keys to `pizzahub-server/.env`.
2. Forward webhook events to the local API:

   ```bash
   stripe login
   stripe listen \
     --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed,checkout.session.expired \
     --forward-to localhost:5000/api/stripe/webhook
   ```

3. Copy the printed `whsec_…` value into `STRIPE_WEBHOOK_SECRET` and restart the API.
4. Upgrade a vendor with test card **4242 4242 4242 4242**, any future expiry and any CVC.

Premium is activated only after a signature-verified webhook event. Each Checkout session is claimed
once through a unique index on the Stripe session id plus a `fulfilledAt` marker, so duplicated or
replayed events cannot extend the same subscription twice.

### Production

Create a Stripe webhook endpoint pointing at
`https://<api-domain>/api/stripe/webhook` with the same four events, then store its signing secret
as `STRIPE_WEBHOOK_SECRET` in the API's Vercel project.

## ImgBB setup

Create a key at <https://api.imgbb.com/> and set `IMGBB_API_KEY` in the server environment. Without
it, `POST /api/uploads` returns `503` with a configuration message, so new menu items cannot be
created with an uploaded image. The profile form still accepts an image URL.

## Challenge implementations

### 1. Advanced search and sorting

**Client (`/menu`).** The filter form submits `search`, `category`, `location`, `sort` and `page`
as URL query parameters. The page validates them: categories are checked against the shared
`MENU_CATEGORIES` list, sorting against the allow-list (`newest`, `price_asc`, `price_desc`), text
inputs are trimmed and capped at 80 characters, and the page number falls back to `1`. Pagination
links rebuild the query with `makePageHref`, so moving between pages preserves every active filter.

**API (`GET /api/menu`).** Express validates the query with Zod. Only `status: "approved"` items are
visible. Search and location filters are case-insensitive MongoDB regexes built with `escapeRegex`,
so user input cannot inject regex operators. Sorting maps to `{ price: 1 }`, `{ price: -1 }` or
`{ createdAt: -1 }`. The route runs `find().sort().skip().limit()` and `countDocuments()` in
parallel and returns `pagination: { page, limit, total, pages }`.

### 2. JWT verification middleware

**Issuing.** Better Auth's JWT plugin manages an asymmetric key pair and publishes the public keys
at `/api/auth/jwks`. Client mutations call `getApiToken()`, which mints a short-lived token with
`GET /api/auth/token`, then send it as `Authorization: Bearer <token>` from `apiFetch()`.

**Verifying.** Express mounts `requireAuth` on every protected router. It requires a bearer token,
verifies it with `jose`'s `createRemoteJWKSet` and `jwtVerify` against the Better Auth JWKS endpoint,
and checks that `issuer` and `audience` both equal `BETTER_AUTH_URL`. A bad signature, wrong issuer
or expired token returns `401 Invalid or expired token`.

**Authorising.** After verification the middleware re-reads the user from MongoDB by `sub`, so a
token cannot outlive a deleted account, a role change or a block. Blocked users receive `403`, and
`requireRole("vendor" | "admin" | …)` guards each router. A valid token with the wrong role returns
`403` rather than leaking another role's data. Ownership checks are part of each query filter, so a
forged id returns `404` or `403` instead of touching another user's data.

### 3. Professional UI and UX

The interface is built from shared brand tokens (`--brand`, `--brand-orange`, `--ink`, `--cream`)
and the same spacing, radius and typography scale across the storefront and dashboards. Menu cards
share equal dimensions, status colours have dark-mode variants, and the primary button style is
reused throughout. Motion is limited to subtle homepage entrances, reduced-motion preferences are
respected, and the layout is responsive from mobile to desktop.

## Optional features

### Dark/light mode

- `globals.css` defines the same semantic tokens twice: `:root` for light and `.dark` for dark.
  Components use `bg-card`, `text-foreground`, `border-black/6`, etc., so they switch without
  per-component `dark:` overrides.
- `@custom-variant dark` makes `dark:` utilities follow the `.dark` class instead of the OS media
  query.
- An inline script in `app/layout.tsx` applies the stored theme **before first paint** (no flash);
  the toggle persists the choice in `localStorage` and otherwise follows `prefers-color-scheme`.
- The toggle sits in the site header on every page.

### Order status timeline

`components/dashboard/orders/order-timeline.tsx` turns the existing order document into a
plain-language timeline: request sent (`createdAt`), waiting/accepted/rejected/cancelled
(`status` + `updatedAt`) and the planned delivery (`deliveryDate`). It never fabricates a step that
has not happened and needs no schema change or extra endpoint.

## API overview

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/health` | Public |
| `GET` | `/api/menu`, `/api/menu/featured`, `/api/menu/:id` | Public |
| `GET` | `/api/me` | Any valid JWT |
| `POST` | `/api/orders` | Customer or vendor JWT |
| `GET` | `/api/orders/mine` | Customer or vendor JWT |
| `PATCH` | `/api/orders/:id/cancel` | Order owner JWT |
| `GET` | `/api/vendor/overview` | Vendor JWT |
| `GET`, `POST`, `PATCH`, `DELETE` | `/api/vendor/menu…` | Vendor JWT |
| `GET`, `PATCH` | `/api/vendor/orders…` | Vendor JWT |
| `GET`, `POST` | `/api/subscriptions/status`, `/api/subscriptions/checkout` | Vendor JWT |
| `POST` | `/api/uploads` | Vendor or admin JWT |
| `GET` | `/api/admin/overview`, `/api/admin/users`, `/api/admin/menu`, `/api/admin/transactions` | Admin JWT |
| `PATCH` | `/api/admin/users/:id/block` | Admin JWT |
| `PATCH` | `/api/admin/users/:id/role` | Admin JWT |
| `PATCH` | `/api/admin/menu/:id/status` | Admin JWT |
| `DELETE` | `/api/admin/menu/:id` | Admin JWT |
| `POST` | `/api/stripe/webhook` | Stripe signature |

## Deployment

Both services are deployed on Vercel and redeploy automatically from `main`.

| Service | Vercel project | Production URL |
| --- | --- | --- |
| Client (this repository) | `pizzahub-six-client` | <https://pizzahub-six-client.vercel.app> |
| API (`pizzahub-server`) | `pizzahub-server` | <https://pizzahub-server-six-pi.vercel.app> |

### Client

1. Import `pizzahub-client`, keep the default Next.js build (`npm run build`) and production branch
   `main`.
2. Set the production environment variables:

   | Variable | Value |
   | --- | --- |
   | `BETTER_AUTH_SECRET` | A fresh 32-byte secret (`openssl rand -base64 32`) |
   | `BETTER_AUTH_URL` | The exact production origin, e.g. `https://pizzahub-six-client.vercel.app` |
   | `MONGODB_URI` | The same Atlas cluster the API uses |
   | `MONGODB_DB_NAME` | `pizzahub` (must equal the API's `DB_NAME`) |
   | `NEXT_PUBLIC_API_URL` | The deployed API origin, e.g. `https://pizzahub-server-six-pi.vercel.app` |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Production OAuth client |
   | `NEXT_PUBLIC_BETTER_AUTH_URL` | Omit so the client uses the current origin |
   | `NEXT_PUBLIC_SITE_URL` | Optional canonical origin for a custom domain |

   `BETTER_AUTH_URL` is deliberately Production-only: each Preview deployment has its own origin,
   so Better Auth derives it from the request there. Preview tokens then carry the preview origin as
   issuer, which the API rejects. Test sign-in issues on the production URL, not a preview.
3. Add the production callback URL to the Google OAuth console:
   `https://pizzahub-six-client.vercel.app/api/auth/callback/google` (plus the same origin under
   *Authorized JavaScript origins*).
4. **Keep the deployment publicly reachable.** The API fetches `/api/auth/jwks` from the client, so
   Vercel Deployment Protection (password/SSO) on the production alias would break protected API
   calls.

### API

1. Import `pizzahub-server`; `vercel.json` builds `src/app.ts` with `npm run build` and routes every
   request to it.
2. Set `MONGODB_URI`, `DB_NAME` (`pizzahub`), `BETTER_AUTH_URL` (the client origin), `CLIENT_URL`
   (also the client origin), Stripe and ImgBB keys for Production and Preview. The API refuses to
   boot with an invalid configuration, so read the logs first if the health check fails.
3. Register the production Stripe webhook as described in [Stripe setup](#stripe-setup).
4. Keep `BETTER_AUTH_URL` identical on both services.
5. Verify `https://<api-domain>/api/health` returns `{"status":"ok"}`.
6. `render.yaml` is kept as an alternative host; the same environment and webhook steps apply.

### Production admin account

Public sign-up cannot create admins. Sign up a normal account on the live site, then promote it
from a machine that can reach the production database:

```bash
cd pizzahub-server
npm run make-admin -- you@example.com   # with the production MONGODB_URI/DB_NAME
```

Sign out and back in so the new role is loaded. Submit those credentials through the assignment
submission form; they are not committed to this repository.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server with Turbopack |
| `npm run build` | Production build and full type check |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint with the flat config |
| `npx tsc --noEmit` | Type-check without emitting |

Run `npm run lint` and `npm run build` before every push; the build fails on TypeScript errors, so
it doubles as the project's type check.

## Security notes

- `.env` files are git-ignored; only `.env.example` is committed.
- Public registration is clamped to `customer` or `vendor` in a Better Auth database hook.
- The API verifies every JWT against the Better Auth JWKS endpoint and re-reads the user from
  MongoDB before enforcing roles.
- Resource ownership is checked in the database query, not only in the UI.
- Premium access is granted only by a signature-verified, idempotent Stripe webhook.
- Admin credentials are supplied separately and are never stored in the repository.
- Keep the client and API publicly reachable: the API needs the client's public JWKS endpoint.

## Known limitations

- Order status changes are fetched on navigation, not pushed in real time; a stale tab receives a
  clear refresh message instead of silently changing state.
- Stripe and ImgBB are optional integrations. Without their keys the API returns a configuration
  error; menu uploads and Premium checkout are unavailable until they are configured.
- Google sign-in requires OAuth credentials; there is no local password bypass.
- There is no automated test suite. The project is verified with `npm run lint`, `npm run build` and
  manual walkthroughs of every role.

## Roadmap

- Reviews and ratings for menu items and restaurants.
- Customer favorites/wishlist.
- Email notifications when an order is accepted or rejected.
- Realtime order updates over websockets or server-sent events.
- Automated end-to-end tests for the three role dashboards.
