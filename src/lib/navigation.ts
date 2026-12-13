/**
 * Reads the `callbackURL` query parameter and only accepts same-origin paths.
 * Prevents open redirects such as `?callbackURL=https://evil.example`.
 */
export function getSafeCallbackURL(fallback = "/dashboard") {
  if (typeof window === "undefined") return fallback;

  const callbackURL = new URLSearchParams(window.location.search).get("callbackURL");

  if (!callbackURL) return fallback;
  if (!callbackURL.startsWith("/") || callbackURL.startsWith("//")) return fallback;

  // Reject backslashes and other browser-normalised variants (`/\evil.test`)
  // that some browsers treat as a protocol-relative URL.
  if (callbackURL.includes("\\")) return fallback;

  try {
    const resolved = new URL(callbackURL, window.location.origin);

    if (resolved.origin !== window.location.origin) return fallback;

    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return fallback;
  }
}
