/**
 * Central SEO configuration for the Bloom Haven Health public website.
 *
 * Single source of truth for default titles and descriptions, social image,
 * brand keywords and search-engine verification values. Pages should read from
 * `@/lib/seo/metadata` and `@/lib/seo/schema` rather than hardcoding these
 * values again. The canonical origin itself lives in `@/lib/site` (`SITE_URL`).
 */
import { SOCIAL_LINKS } from "@/lib/site";

export const SITE_NAME = "Bloom Haven Health";
export const SITE_TAGLINE = "Your safe space for sexual and mental wellness.";

export const DEFAULT_TITLE =
  "Bloom Haven Health | Sexual, Reproductive & Mental Wellness";

export const DEFAULT_DESCRIPTION =
  "Your safe space for sexual and mental wellness. Explore accessible reproductive health information, mental wellness resources, and digital healthcare support with Bloom Haven Health.";

export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Bloom Haven Health — Your safe space for sexual and mental wellness",
} as const;

/** Horizontal brand lockup used as the Organization logo in structured data. */
export const LOGO_PATH = "/web-trans.png";

/** Primary locale for the Ghana market; secondary audiences read English. */
export const DEFAULT_LOCALE = "en_GH";

export const DEFAULT_KEYWORDS = [
  "Bloom Haven Health",
  "digital healthcare Ghana",
  "sexual health education Ghana",
  "reproductive health education",
  "mental health support Ghana",
  "sexual wellness support",
  "online healthcare consultations Ghana",
] as const;

/** Verified social profiles, taken from the footer configuration. */
export const ORGANIZATION_SAME_AS = SOCIAL_LINKS.map((link) => link.href);

/** Search-engine verification tokens. Only emitted when an operator sets one. */
export const GOOGLE_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined;
export const BING_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() || undefined;

/** Optional GA4 measurement ID. Nothing loads until an operator sets it. */
export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || undefined;
