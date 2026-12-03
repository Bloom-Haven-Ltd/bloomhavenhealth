import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * robots.txt — the public site is meant to be found.
 *
 * Nothing under `/` is disallowed: every route here is already public. Draft
 * content is protected by not existing in the build (unpublished resources are
 * never generated), not by a crawl directive. `/api` is excluded defensively in
 * case a route handler is ever added under the same origin.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api", "/design-system"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
