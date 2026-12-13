# PizzaHub

PizzaHub is a full-stack pizza ordering and delivery marketplace with three roles:

- **Customers** browse restaurant menus, place delivery requests, follow each request's progress
  and cancel while it is still pending.
- **Vendors** manage their menu, accept or reject orders and upgrade to a premium subscription.
- **Admins** moderate the marketplace: user access, menu approval and payment transactions.

This repository is the **client** — a Next.js 16 App Router application that renders the
storefront, the auth screens and the role dashboards. The Express + MongoDB API, JWT verification,
Stripe webhook and ImgBB upload proxy live in the companion server repository
(`pizzahub-server`). Authentication stays in the client (Better Auth), so the session cookie is
always same-origin.

## Links

| Resource | URL |
| --- | --- |
| Live site | <https://pizzahub-six-client.vercel.app> |
| Client repository | <https://github.com/JamilurCodes/pizzahub-client> |
| Server repository | <https://github.com/JamilurCodes/pizzahub-server> |
| Server API | <https://pizzahub-server-six-pi.vercel.app> |

## Screenshots

| Storefront | Storefront in dark mode |
| --- | --- |
| ![PizzaHub homepage](docs/screenshots/home-light.jpg) | ![PizzaHub homepage in dark mode](docs/screenshots/home-dark.jpg) |

| Browse menu | Customer order timeline |
| --- | --- |
| ![Menu filters in dark mode](docs/screenshots/menu-dark.jpg) | ![Order progress timeline](docs/screenshots/orders-dark.jpg) |

## Features

### Storefront

- Full-bleed pizza hero, featured menu, category grid, “why choose us”, how-it-works and a
  responsive footer, all built from the shared brand tokens.
- Public menu with **name search, category and location filters, price sorting and pagination**.
  Filter state lives in the URL, so results are shareable and the back button works.
- Protected item details with a delivery date/address order form and server-side validation.
- Sticky, session-aware navbar: Sign in / Join becomes an avatar menu with the role dashboard,
  profile settings and sign out. The mobile menu closes on navigation and on Escape.

### Customer dashboard

- Overview statistics, pending/accepted/rejected breakdown and recent activity.
- Order list with status filters, cancellation for pending orders, empty and error states.
- **Order status timeline** on every request (optional feature — see below).

### Vendor dashboard

- Overview with stat cards, order pipeline, menu visibility and premium subscription status.
- Menu CRUD with ImgBB image upload, category, location, price and per-status filters. Free
  vendors have a menu-size limit; premium vendors are unlimited.
- Incoming orders with accept/reject actions and server-enforced state transitions.
- Premium subscription checkout through Stripe Checkout.

### Admin dashboard

- Marketplace overview with counts, charts and recent activity.
- User management: search by name/email, role filter, block/unblock accounts.
- Menu moderation: search, status filter, approve/reject/deactivate or delete items.
- Transaction history with plan, amount, currency, status and dates.

### Platform

- **Better Auth** email/password and Google sign-in, with a database hook that prevents public
  sign-ups from self-assigning `admin`.
- **JWT access to the Express API** through the Better Auth JWT plugin and JWKS verification.
- **Role guards** on every dashboard segment: wrong role redirects, blocked users get a restricted
  account screen, unauthenticated visitors go to `/sign-in?callbackURL=…`.
- **Profile settings** for every role: name, photo and restaurant name; email, role and
  subscription plan are read-only.
- **Dark / light mode** (optional feature) with OS-preference default and persistence.
- Loading skeletons, route-level error/not-found pages and toast feedback for every mutation.
- **Shareable and crawlable**: generated `robots.txt`, `sitemap.xml`, web manifest, 1200×630 Open
  Graph card and per-page titles/canonicals; dashboards and auth screens are `noindex`.
- Responsive at 390 px, 768 px and 1440 px.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, React Compiler) |
| UI | React 19, Tailwind CSS v4, shadcn `base-nova`, Base UI primitives |
| Icons / motion | `lucide-react`, `motion` (used sparingly for home-page entrances) |
| Auth | Better Auth + MongoDB adapter, email/password, Google OAuth, JWT plugin |
| Data | MongoDB (`pizzahub` database) shared with the API |
| API | Express 5 + TypeScript, `jose` JWT verification, Stripe, ImgBB |

## Project structure

```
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
    menu/                      # public menu + item details
    payment/                   # Stripe success / cancel landing pages
    layout.tsx                 # theme bootstrap, fonts, metadata, header, footer, Toaster
    page.tsx                   # marketing homepage
    globals.css                # brand tokens, light + dark themes
    robots.ts, sitemap.ts      # crawl rules and public URLs
    manifest.ts, icon.svg      # installable app metadata and favicon
    opengraph-image.tsx        # generated 1200×630 social card
    global-error.tsx           # self-contained fallback for root layout errors
  components/
    dashboard/                 # shell, stat cards, tables, charts, order timeline
    home/, menu/, auth/        # page sections and forms
    theme-toggle.tsx           # dark/light switch
    ui/                        # shadcn primitives
  lib/
    auth.ts                    # Better Auth server config (server-only)
    auth.client.ts             # typed browser auth client
    api.ts                     # public fetch + bearer-token fetch helpers
    server-api.ts              # server-component fetch helper
    dashboard.ts               # session and role guards
    site.ts                    # canonical origin + shared metadata copy
    subscription.ts            # effective Premium-plan check (expiry aware)
    url.ts                     # http(s) validation + next/image host fallback
  types/                       # shared API types
```

## Getting started

### Prerequisites

- Node.js 20+
- A MongoDB database (Atlas or local). The client and API must use the same database because
  Better Auth stores users and sessions there.

### 1. Start the API

```bash
cd ../pizzahub-server
npm install
cp .env.example .env    # Windows: Copy-Item .env.example .env
npm run dev             # http://localhost:5000
```

Server environment:

| Name | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | yes | Database connection string |
| `DB_NAME` | no | Database name (default `pizzahub`) |
| `BETTER_AUTH_URL` | yes | Client origin; JWTs are verified against `<url>/api/auth/jwks` |
| `CLIENT_URL` | yes | Allowed CORS origin (default `http://localhost:3000`) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | for payments | Premium subscription checkout and webhook |
| `STRIPE_PREMIUM_AMOUNT`, `STRIPE_CURRENCY`, `STRIPE_PREMIUM_DAYS` | no | Subscription price (defaults: 1999, usd, 30) |
| `IMGBB_API_KEY` | for uploads | Menu/profile image hosting |

### 2. Start the client

```bash
cd ../pizzahub-client
npm install
cp .env.example .env    # Windows: Copy-Item .env.example .env
npm run dev             # http://localhost:3000
```

Client environment:

| Name | Required | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | yes | Signs sessions and encrypts JWKS keys |
| `BETTER_AUTH_URL` | yes | Public origin; also the JWT issuer/audience |
| `MONGODB_URI` | yes | Shared database |
| `MONGODB_DB_NAME` | no | Database name (default `pizzahub`); must match the API's `DB_NAME` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | for Google login | OAuth credentials |
| `NEXT_PUBLIC_API_URL` | no | Express API base URL (default `http://localhost:5000`) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | no | Auth client origin; omit to use the current origin |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical origin for `robots.txt`, `sitemap.xml` and the OG image; detected from Vercel when omitted |
| `BETTER_AUTH_TRUSTED_ORIGINS` | no | Extra comma-separated origins allowed to call Better Auth |

Generate a secret with `openssl rand -base64 32` (or any 32-byte random string).

### 3. Create an admin account

Public sign-up only creates customers and vendors. Register a normal account in the UI, then
promote it from the server:

```bash
cd ../pizzahub-server
npm run make-admin -- you@example.com
```

Sign out and back in so the new role is loaded.

### 4. Load demo data (optional)

The server ships a repeatable seed that migrates older menu documents and fills
the marketplace with a realistic dataset. The client must be running, because
the script signs the demo accounts up through Better Auth. Legacy menu rows are
only removed after their content has been copied into a per-vendor document, and
the script refuses to run against a production database unless
`SEED_ALLOW_PRODUCTION=true` is set explicitly.

```bash
cd ../pizzahub-server
$env:SEED_PASSWORD="PizzaHub123!"
npm run seed
```

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@pizzahub.test` | `SEED_PASSWORD` |
| Vendor (Premium) | `crustandember@pizzahub.test` | `SEED_PASSWORD` |
| Vendor | `slicestreet@pizzahub.test` | `SEED_PASSWORD` |
| Vendor | `goldenslice@pizzahub.test` | `SEED_PASSWORD` |
| Customer | `customer@pizzahub.test` | `SEED_PASSWORD` |
| Customer | `customer2@pizzahub.test` | `SEED_PASSWORD` |

It produces 12 approved items (two per category), 2 pending items for the
moderation queue, one rejected and one inactive item, 6 orders across every
status and one succeeded transaction. These accounts are for demos only; change
the password before exposing them publicly.

### 5. Stripe (premium subscriptions)

1. Put the test keys in `pizzahub-server/.env`.
2. Forward webhooks locally:

   ```bash
   stripe login
   stripe listen --forward-to localhost:5000/api/stripe/webhook
   ```

3. Copy the printed `whsec_…` into `STRIPE_WEBHOOK_SECRET` and restart the API.
4. Pay with the test card **4242 4242 4242 4242**, any future expiry and any CVC.

The webhook handles `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
`checkout.session.async_payment_failed` and `checkout.session.expired`. Each checkout session is
claimed once through a unique index on the Stripe session id plus a `fulfilledAt` marker, so a
replayed or duplicated event cannot extend the same subscription twice.

### 6. ImgBB (optional locally)

Create a key at <https://api.imgbb.com/> and set `IMGBB_API_KEY` in the server environment. Without
it the upload endpoint returns `503` with a clear configuration message, so new menu items cannot be
created (the profile form still accepts an image URL).

## Challenge write-ups

### 1. Advanced search and sorting

**Client (`/menu`).** The filter form submits `search`, `category`, `location`, `sort` and `page`
as URL query parameters. The page reads and sanitises them: categories are checked against the
shared `MENU_CATEGORIES` list, the sort value against an allow-list (`newest`, `price_asc`,
`price_desc`), text inputs are trimmed and capped at 80 characters, and the page number falls back
to `1`. Pagination links (`makePageHref`) rebuild the query while preserving every active filter,
so moving between pages never drops a search.

**API (`GET /api/menu`).** Express validates the query with Zod (`paginationSchema` + `search`,
`category`, `location`, `sort`). Only `status: "approved"` items are visible. The search and
location filters are case-insensitive MongoDB regexes built with `escapeRegex`, so user input
cannot inject regex operators. Sorting maps to `{ price: 1 }`, `{ price: -1 }` or
`{ createdAt: -1 }`. The route runs `find().sort().skip().limit()` and `countDocuments()` in
parallel and returns `pagination: { page, limit, total, pages }` for the UI.

### 2. JWT verification middleware

**Issuing.** Better Auth's JWT plugin manages an asymmetric key pair and publishes the public keys
at `/api/auth/jwks`. Client mutations call `getApiToken()`, which mints a short-lived token with
`GET /api/auth/token`, then send it as `Authorization: Bearer <token>` from `apiFetch()`.

**Verifying.** Express mounts `requireAuth` on every protected router. It requires a bearer token,
verifies it with `jose`'s `createRemoteJWKSet` + `jwtVerify` against the Better Auth JWKS endpoint,
and checks that `issuer` and `audience` both equal `BETTER_AUTH_URL`. A bad signature, wrong issuer
or expired token returns `401 Invalid or expired token`.

**Authorising.** After verification the middleware re-reads the user from MongoDB by `sub`, so a
token cannot outlive a deleted account, a role change or a block. Blocked users get `403`, and
`requireRole("vendor" | "admin" | …)` guards each router (`/api/vendor`, `/api/admin`,
`/api/subscriptions`, order mutations). A valid token with the wrong role returns `403` rather than
leaking another role's data.

## Optional requirements

### Dark / light mode

- `globals.css` defines the same semantic tokens twice: `:root` for light and `.dark` for dark.
  Components use `bg-card`, `text-foreground`, `border-black/6`, etc., so they switch without
  per-component `dark:` overrides. Status colours (red/green/amber) get dark-mode variants.
- `@custom-variant dark` makes `dark:` utilities follow the `.dark` class, not the OS media query.
- A tiny inline script in `app/layout.tsx` applies the stored theme **before first paint** (no
  flash); the toggle persists the choice in `localStorage` and otherwise follows
  `prefers-color-scheme`.
- The toggle sits in the site header on every page. Reduced-motion preferences are respected.

### Order status timeline

`components/dashboard/orders/order-timeline.tsx` turns the existing order document into a
plain-language timeline: request sent (`createdAt`), waiting/accepted/rejected/cancelled
(`status` + `updatedAt`) and the planned delivery (`deliveryDate`). It never fabricates a step that
has not happened and needs no schema change or extra endpoint. It appears under each customer
order behind the status filter.

## API overview

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/menu`, `/api/menu/featured`, `/api/menu/:id` | Public |
| `POST` | `/api/orders` | Customer / vendor JWT |
| `GET` | `/api/orders/mine` | Customer / vendor JWT |
| `PATCH` | `/api/orders/:id/cancel` | Order owner JWT |
| `GET`, `POST`, `PATCH`, `DELETE` | `/api/vendor/menu…`, `/api/vendor/orders…`, `/api/vendor/overview` | Vendor JWT |
| `GET`, `PATCH` | `/api/admin/overview`, `/api/admin/users`, `/api/admin/menu`, `/api/admin/transactions` | Admin JWT |
| `GET`, `POST` | `/api/subscriptions/status`, `/api/subscriptions/checkout` | Vendor JWT |
| `POST` | `/api/uploads` | Vendor / admin JWT |
| `POST` | `/api/stripe/webhook` | Stripe signature |
| `GET` | `/api/me` | Any valid JWT |

## Deployment

Both services are deployed on Vercel and redeploy automatically from `main`:

| Service | Vercel project | Production URL |
| --- | --- | --- |
| Client (this repo) | `pizzahub-six-client` | <https://pizzahub-six-client.vercel.app> |
| API (`pizzahub-server`) | `pizzahub-server` | <https://pizzahub-server-six-pi.vercel.app> |

### Client (Vercel)

1. Import `pizzahub-client`, keep the default Next.js build (`npm run build`) and the production
   branch `main`.
2. Set the environment variables for **Production** (and the non-URL ones for **Preview**):

   | Variable | Value |
   | --- | --- |
   | `BETTER_AUTH_SECRET` | a fresh 32-byte secret (`openssl rand -base64 32`) |
   | `BETTER_AUTH_URL` | the exact production origin, e.g. `https://pizzahub-six-client.vercel.app` |
   | `MONGODB_URI` | the same Atlas cluster the API uses |
   | `MONGODB_DB_NAME` | `pizzahub` (must equal the API's `DB_NAME`) |
   | `NEXT_PUBLIC_API_URL` | the deployed API origin, e.g. `https://pizzahub-server-six-pi.vercel.app` |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | production OAuth client |
   | `NEXT_PUBLIC_BETTER_AUTH_URL` | omit it so the client uses the current origin |
   | `NEXT_PUBLIC_SITE_URL` | optional canonical origin when the site moves to a custom domain |

   `BETTER_AUTH_URL` is deliberately Production-only: every Preview deployment has its own origin,
   so Better Auth derives it from the request there. Preview tokens then carry the preview origin as
   issuer, which the API rejects — test sign-in problems on the production URL, not a preview.
3. Add the production callback URL to the Google OAuth console:
   `https://pizzahub-six-client.vercel.app/api/auth/callback/google` (plus the same origin under
   *Authorized JavaScript origins*).
4. **Keep the deployment publicly reachable.** The Express API fetches
   `https://<your-domain>/api/auth/jwks` to verify access tokens, so Vercel Deployment Protection
   (password/SSO) applied to the production alias would break every protected API call.

### API (Vercel — `vercel.json` with a `services` entry is included)

1. Import `pizzahub-server`; `vercel.json` builds `src/app.ts` with `npm run build` and routes every
   request to it.
2. Set `MONGODB_URI`, `DB_NAME` (`pizzahub`), `BETTER_AUTH_URL` (the **client** origin),
   `CLIENT_URL` (also the client origin), Stripe and ImgBB keys for Production and Preview. The API
   refuses to boot with an invalid configuration, so read the logs first if the health check fails.
3. Create the production Stripe webhook pointing at `https://<api-domain>/api/stripe/webhook` with
   the checkout events listed above, and copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
4. Keep `BETTER_AUTH_URL` identical on both services — it is the JWT issuer and audience, and the
   API verifies tokens against `<BETTER_AUTH_URL>/api/auth/jwks`.
5. Health check: `https://<api-domain>/api/health` should return `{ "status": "ok" }`.
6. `render.yaml` is kept as an alternative host; steps 2-5 apply to it unchanged.

### Production admin account

Public sign-up cannot create admins. Sign up a normal account on the live site, then promote it
from a machine that can reach the production database:

```bash
cd ../pizzahub-server
npm run make-admin -- you@example.com   # with MONGODB_URI/DB_NAME pointing at production
```

Sign out and back in, then submit those credentials with the assignment.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build + full type check |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (flat config) |
| `npx tsc --noEmit` | Type-check without emitting |

## Notes

- `.env` files are git-ignored; only `.env.example` is committed.
- Premium vendors are prioritised on the homepage and skip the free menu-size limit.
- Without Stripe keys the subscription button surfaces the API's configuration error; without an
  ImgBB key menu item uploads return a clear configuration error.
- Tests are not part of the assignment; the project is verified with `npm run lint`,
  `npm run build` and manual end-to-end checks through all three dashboards.
