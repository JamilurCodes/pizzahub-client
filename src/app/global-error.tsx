"use client";

import Link from "next/link";

/**
 * Replaces the root layout when rendering it throws. Next.js does not load the
 * app stylesheet here, so the markup is self-contained and styled inline.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const message =
    error instanceof Error && error.message
      ? error.message
      : "An unexpected error stopped this page from loading.";

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          backgroundColor: "#faf6f0",
          color: "#171310",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <title>Something went wrong · PizzaHub</title>
        <main
          style={{
            width: "100%",
            maxWidth: "520px",
            borderRadius: "24px",
            border: "1px solid rgba(23, 19, 16, 0.08)",
            backgroundColor: "#ffffff",
            padding: "40px 32px",
            textAlign: "center",
            boxShadow: "0 24px 60px -40px rgba(23, 19, 16, 0.45)",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#c63a2e",
            }}
          >
            PizzaHub
          </p>
          <h1 style={{ margin: "16px 0 0", fontSize: "26px", letterSpacing: "-0.02em" }}>
            Something went wrong
          </h1>
          <p
            style={{
              margin: "12px 0 0",
              fontSize: "14px",
              lineHeight: 1.6,
              color: "rgba(23, 19, 16, 0.68)",
            }}
          >
            {message}
          </p>
          <div
            style={{
              marginTop: "28px",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "12px",
            }}
          >
            <button
              type="button"
              onClick={() => retry()}
              style={{
                height: "44px",
                padding: "0 20px",
                borderRadius: "12px",
                border: "none",
                backgroundColor: "#c63a2e",
                color: "#ffffff",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                height: "44px",
                display: "inline-flex",
                alignItems: "center",
                padding: "0 20px",
                borderRadius: "12px",
                border: "1px solid rgba(23, 19, 16, 0.14)",
                color: "#171310",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Back home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
