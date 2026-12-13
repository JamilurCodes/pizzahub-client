/**
 * Returns a normalised absolute URL only for http(s) links. Profile avatars are
 * rendered as CSS backgrounds and menu images through `next/image`, so rejecting
 * other protocols (`javascript:`, `data:`, …) keeps them from being injected
 * into the page.
 */
export function toHttpUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export function isHttpUrl(value: string) {
  return toHttpUrl(value) !== null;
}

/**
 * Keep this list in sync with `images.remotePatterns` in `next.config.ts`.
 * Next.js refuses to optimise any other host, so an unexpected image URL must
 * fall back to the bundled placeholder instead of breaking the page.
 */
const OPTIMISED_IMAGE_HOSTS = new Set([
  "i.ibb.co",
  "ibb.co",
  "lh3.googleusercontent.com",
  "images.unsplash.com",
]);

export function menuImageSrc(
  value: string | null | undefined,
  fallback = "/images/hero-pizza.jpg",
) {
  if (!value) return fallback;

  if (value.startsWith("/") && !value.startsWith("//")) return value;

  const url = toHttpUrl(value);

  if (!url) return fallback;

  try {
    return OPTIMISED_IMAGE_HOSTS.has(new URL(url).hostname) ? url : fallback;
  } catch {
    return fallback;
  }
}
