/**
 * Canonical origin and copy reused by the metadata files (`robots`, `sitemap`,
 * `manifest`, `opengraph-image`) and the root layout.
 *
 * `NEXT_PUBLIC_SITE_URL` wins so a custom domain can be pinned, then Vercel's
 * production hostname, then Better Auth's origin (already required) and finally
 * localhost. The value is normalised without a trailing slash because the
 * metadata routes append absolute paths to it.
 */
const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
    : "") ||
  process.env.BETTER_AUTH_URL?.trim() ||
  "http://localhost:3000";

export const SITE_URL = configuredSiteUrl.replace(/\/+$/, "");
export const SITE_NAME = "PizzaHub";
export const SITE_TAGLINE = "Pizza, thoughtfully sourced";
export const SITE_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const SITE_DESCRIPTION =
  "Wood-fired pizza made with slow-risen dough and thoughtfully sourced toppings, delivered hot to your door.";
