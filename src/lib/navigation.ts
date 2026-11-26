/**
 * Reads the `callbackURL` query parameter and only accepts same-origin paths.
 * Prevents open redirects such as `?callbackURL=https://evil.example`.
 */
export function getSafeCallbackURL(fallback = "/dashboard") {
  if (typeof window === "undefined") return fallback;

  const callbackURL = new URLSearchParams(window.location.search).get("callbackURL");

  if (!callbackURL) return fallback;
  if (!callbackURL.startsWith("/") || callbackURL.startsWith("//")) return fallback;

  return callbackURL;
}
