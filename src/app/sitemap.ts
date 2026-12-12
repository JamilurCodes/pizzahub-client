import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Only the two public pages are listed. Menu detail pages sit behind the
 * sign-in redirect, so a crawler would only ever see `/sign-in`.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/menu`,
      changeFrequency: "hourly",
      priority: 0.9,
    },
  ];
}
