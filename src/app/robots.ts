import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * The dashboards, checkout landing pages and the Better Auth handler are
 * session-scoped, so they are excluded from crawling. Everything a visitor can
 * use before signing in stays open.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/payment", "/api"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
