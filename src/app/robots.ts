import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * robots.txt — the public site is meant to be found.
 *
 * Every page route in this app is public. There are no admin, patient,
 * partner, dashboard or authentication routes here (see ARCHITECTURE.md); those
 * live in other applications. This file therefore disallows only:
 *   - `/api/` — POST-only form and IndexNow handlers, never page content;
 *   - `/design-system` — internal component reference, noindex and 404 in
 *     production.
 *
 * robots.txt is not access control. When a private route is ever added to this
 * app it must be protected server-side and carry `robots: noindex`, and it must
 * be excluded from the sitemap — not merely listed here.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/design-system"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
