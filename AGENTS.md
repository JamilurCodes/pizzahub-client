<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# PizzaHub client

PizzaHub is a multi-role pizza ordering platform: customers browse restaurant menus and order,
vendors publish menus and fulfil orders, and admins moderate the marketplace.

This repository is the **client** — a Next.js 16 App Router app that renders the storefront, the
auth screens and the role dashboards. The REST API, JWT middleware and Stripe webhook live in a
separate Express + MongoDB service at `../pizzahub-server`.

## Commands

| Command             | Purpose                                                    |
| ------------------- | ---------------------------------------------------------- |
| `npm run dev`       | Dev server at http://localhost:3000                        |
| `npm run build`     | Production build; also type-checks the whole project       |
| `npm run lint`      | ESLint (`eslint`, flat config)                             |
| `npx tsc --noEmit`  | Fast type-check without emitting                           |

Run `npm run lint` and `npm run build` before every commit. A build is the only reliable check
that App Router pages, `"use client"` boundaries and Better Auth types still line up.

## Stack

- **Next.js 16** (App Router, Turbopack, React Compiler enabled)
- **React 19**
- **Tailwind CSS v4** with the shadcn `base-nova` preset
- **Base UI** (`@base-ui/react`) — not Radix — for primitives such as Toast
- **Better Auth** with the MongoDB adapter, email/password and Google
- **MongoDB** (database `pizzahub`)

## Structure

```
src/
  app/
    (auth)/              # shared split-screen auth layout
      sign-in/page.tsx
      sign-up/page.tsx
    api/auth/[...all]/   # Better Auth handler (GET + POST)
    dashboard/           # role area; `/dashboard` redirects by role
      customer/          # overview + orders
      vendor/            # overview, menu CRUD, orders, subscription
      admin/             # overview, users, menu moderation, transactions
      profile/           # shared profile settings
      loading.tsx        # dashboard skeleton
    menu/page.tsx        # public menu search, filters, sorting and pagination
    menu/[id]/page.tsx   # protected item details and order request
    payment/             # protected Stripe success / cancel landing pages
    layout.tsx           # theme bootstrap, fonts, metadata, header, footer, Toaster
    page.tsx             # marketing homepage and featured menu
    globals.css          # brand tokens, light + dark themes
    error.tsx            # route error boundary
    not-found.tsx        # custom 404
    robots.ts, sitemap.ts
    manifest.ts, icon.svg
    opengraph-image.tsx  # generated 1200×630 social card
    global-error.tsx     # self-contained root-layout error fallback
  components/
    dashboard/           # shell, stat cards, tables, charts, order timeline
    home/, menu/, auth/  # page sections, cards and forms
    payment/             # checkout status polling
    theme-toggle.tsx     # dark/light switch
    site-header.tsx      # responsive navbar, session-aware
    site-footer.tsx      # global footer
    user-menu.tsx        # avatar dropdown + sign out
    hero.tsx, logo.tsx, user-avatar.tsx
    ui/                  # shadcn primitives (card, field, input, button, toast, …)
  lib/
    auth.ts              # Better Auth server config (server-only)
    auth.client.ts       # createAuthClient + typed hooks
    api.ts               # public and bearer-token fetch helpers (client)
    server-api.ts        # authenticated fetch for Server Components
    dashboard.ts         # session and role guards
    navigation.ts        # callbackURL sanitising (open-redirect guard)
    order-format.ts      # order status labels, dates and money formatting
    password.ts          # shared password policy (6+, upper + lowercase)
    search-params.ts     # URL param parsing helpers
    site.ts              # canonical origin + shared metadata copy
    subscription.ts      # effective Premium-plan check (expiry aware)
    url.ts               # http(s) image validation and next/image host guard
    utils.ts             # `cn()` class merge helper
  types/                 # API types (admin, menu, order, subscription, user, vendor)
```

## Auth

- Better Auth is mounted at `/api/auth/[...all]` and runs **inside** Next.js so session cookies
  stay same-origin. Do not move it to the Express server.
- Server code reads the session with
  `auth.api.getSession({ headers: await headers() })`; client code uses
  `authClient.useSession()` / `authClient.signIn.*` / `authClient.signUp.email`.
- Sign-up collects full name, email, password, an optional image URL and an account type
  (`customer` or `vendor`); vendors also provide a restaurant name. The password policy — at least
  6 characters with one uppercase and one lowercase letter — lives in `src/lib/password.ts` and is
  enforced both by the form and by a `hooks.before` check on `/sign-up/email`.
- Extra user fields are declared in `src/lib/auth.ts` under `user.additionalFields` and typed on
  the client through `inferAdditionalFields<typeof auth>()`:
  `role` (`customer | vendor | admin`), `isBlocked`, `businessName`, `subscriptionPlan`,
  `subscriptionExpiresAt`.
- A `databaseHooks.user.create.before` hook clamps public sign-ups to `customer` or `vendor` so a
  crafted request cannot self-assign `admin`. A matching `update.before` hook re-asserts the stored
  role, so the profile form cannot escalate privileges either. Never trust a role from the client.
- The same hooks trim and cap names/business names, reject non-`http(s)` image URLs, and refuse
  profile updates from blocked accounts.
- `trustedOrigins` is built from `BETTER_AUTH_URL` plus the optional comma-separated
  `BETTER_AUTH_TRUSTED_ORIGINS`, so preview deployments and a custom domain can call Better Auth.
- Blocked users are also stopped outside the dashboards: the item-details page renders a restricted
  state and the API returns `403` for them.
- The first admin is promoted out-of-band with `npm run make-admin -- <email>` in the server repo;
  after that, admins can change roles from **Manage users** (the API rejects self-changes, demoting
  the last admin, and changing a blocked account).
- Google sign-in needs `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`; without them Better Auth logs
  a warning and the button fails at runtime.
- The Express API verifies the same JWT through the Better Auth JWKS endpoint and then re-reads
  the user from MongoDB to enforce `role` and `isBlocked`.
- The JWT plugin signs tokens for the API; the client mints one with
  `GET /api/auth/token` (see `src/lib/api.ts`) and sends it as `Authorization: Bearer …`.
  Issuer and audience both default to `BETTER_AUTH_URL`, so the API must use the same value.
- Server Components read the session through `getDashboardSession` / `requireDashboardRole` in
  `src/lib/dashboard.ts`. The latter redirects wrong-role users to their own dashboard and returns
  blocked users so the layout can render the restricted state.

## UI conventions

- Brand tokens live in `src/app/globals.css`: `--brand`, `--brand-dark`, `--brand-orange`,
  `--ink`, `--cream`, plus the semantic shadcn tokens. Use `bg-brand`, `text-foreground`,
  `bg-card`, `border-black/6` etc. instead of raw hex.
- Light and dark themes are the same token names under `:root` and `.dark`. `.dark` also flips
  `--color-black`, so `border-black/6`, `bg-black/3` and similar washes stay subtle on dark
  surfaces. Fixed photo overlays and the ink hero use `bg-ink` / `from-ink/…` because they must
  stay dark in both themes.
- The theme toggle persists to `localStorage` (`pizzahub-theme`) and defaults to the OS
  `prefers-color-scheme`. An inline script in `src/app/layout.tsx` applies the class before paint;
  `@custom-variant dark` makes `dark:` utilities follow that class.
- Compose pages from `src/components/ui/*`. `Field`, `FieldGroup`, `FieldLabel` and `Input` are the
  standard form building blocks; keep labels wired with `htmlFor`/`id`.
- Feedback uses the Base UI toast manager — `toast.add({ type, title, description })` from
  `@/components/ui/toast`. `alert()` and `console.log` are not acceptable user feedback.
- `Toaster` is mounted once in `src/app/layout.tsx`; do not add another.
- Use `next/image` with `loading="eager"` (or `fetchPriority="high"`) for above-the-fold images;
  the `priority` prop is deprecated in Next.js 16. Use `size-*` utilities instead of `w-* h-*` pairs.
- The mobile breakpoint for the header is `lg`; keep the mobile menu keyboard accessible (Escape
  closes it) and close it on navigation.

## Environment

`.env` is git-ignored — never commit secrets or paste real values into docs.

```
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=          # optional; omit to use the current origin
BETTER_AUTH_TRUSTED_ORIGINS=
MONGODB_URI=
MONGODB_DB_NAME=pizzahub
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=                 # optional canonical origin for metadata/robots/sitemap
```

`NEXT_PUBLIC_*` values are the only ones exposed to the browser; `BETTER_AUTH_URL` is server-only,
so `createAuthClient` intentionally relies on the same-origin default. On Vercel,
`NEXT_PUBLIC_SITE_URL` is inferred from the production hostname when it is empty, and
`BETTER_AUTH_URL` is set for Production only so each Preview deployment derives its own origin.
Changing `BETTER_AUTH_URL` changes the JWT issuer/audience, so the API must use the same value.

## Conventions

- TypeScript strict; no `any` in new code.
- Prefer server components. Add `"use client"` only for state, effects or event handlers.
- Keep validation in `src/lib` when it is shared between pages, and validate on the client before
  calling Better Auth so users get an inline, specific message.
- Redirect authenticated users with `router.push("/dashboard")` + `router.refresh()` after auth so
  the header picks up the new session.
- Commits follow `feat(scope): …`, `fix(scope): …`, `chore: …`, `docs: …`.

## Roadmap / known gaps

- All required pages and flows are implemented: storefront, menu search/filter/sort, protected item
  details, role dashboards, profile settings, menu CRUD with ImgBB uploads, customer/vendor order
  handling, admin moderation (roles, blocking, menu approval), read-only transactions and Stripe
  Premium checkout.
- Optional requirements implemented: dark/light mode and the order status timeline. Reviews/ratings,
  favorites and email notifications (the other optional choices) are not implemented.
- Admin user blocking is optional in the assignment brief and is implemented.
- Order status updates are fetched on navigation, not pushed in real time; a stale tab receives a
  server error and refresh message instead of silently changing state.
- Stripe and ImgBB are optional integrations: without their keys the API returns a clear
  configuration error and the UI degrades to URL-based images / disabled checkout.
- Google sign-in needs OAuth credentials in the environment; there is no local password bypass.
- There is no automated test suite; the checks are `npm run lint`, `npm run build` and manual
  walkthroughs of each role.
- Deployment is live on Vercel. Keep both projects publicly reachable: the API fetches the client's
  `/api/auth/jwks` endpoint to verify every bearer token.

## Submission

- `README.md` is the grader-facing document: live client/API URLs, repository links, features,
  setup, environment names, demo seed, Stripe test card and deployment notes.
- Admin credentials are deliberately **not** committed. Promote a real account on the production
  database with `npm run make-admin -- <email>` in `../pizzahub-server`, verify it signs in on the
  live site, and enter that email/password in the assignment submission form.
- Before submitting, re-run `npm run lint` and `npm run build` here, `npm run typecheck` and
  `npm run build` in the server repo, then smoke-test the live landing page, `/api/health`, sign-in
  and one protected route.
