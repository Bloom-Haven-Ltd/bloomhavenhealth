import type { MetadataRoute } from "next";
import { canonicalUrl } from "@/lib/seo/canonical";
import { getServiceSlugs } from "@/content/services";
import { getPublishedResources } from "@/content/resources";

/**
 * Sitemap — canonical public pages and published content only.
 *
 * Excluded on purpose:
 *  - `/api/*` route handlers (not pages);
 *  - `/design-system` (internal, noindex, 404 in production);
 *  - unpublished resources (`status !== "published"`), which are never built;
 *  - any authenticated or private route — this website has none (see
 *    ARCHITECTURE.md), so there is nothing else to exclude.
 *
 * `lastModified` is only emitted where a real date exists (published and
 * updated resources). Static pages omit it rather than claiming every page
 * changed on every build, which search engines learn to ignore.
 */
const STATIC_PATHS: {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}[] = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" },
  { path: "/resources", priority: 0.9, changeFrequency: "weekly" },
  { path: "/get-the-app", priority: 0.8, changeFrequency: "monthly" },
  { path: "/myths-vs-facts", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
  { path: "/waitlist", priority: 0.4, changeFrequency: "monthly" },
  { path: "/partners", priority: 0.4, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((entry) => ({
    url: canonicalUrl(entry.path),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  const serviceEntries: MetadataRoute.Sitemap = getServiceSlugs().map((slug) => ({
    url: canonicalUrl(`/services/${slug}`),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const resourceEntries: MetadataRoute.Sitemap = getPublishedResources().map((resource) => ({
    url: canonicalUrl(`/resources/${resource.slug}`),
    lastModified: resource.updatedAt ?? resource.publishedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...serviceEntries, ...resourceEntries];
}
