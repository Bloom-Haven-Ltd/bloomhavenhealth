/**
 * Public, brand-level configuration for the Bloom Haven Health marketing site.
 *
 * Everything here is safe to expose to browsers (NEXT_PUBLIC_*). There are no
 * API keys, tokens, or backend endpoints in this module.
 */

/**
 * Canonical production origin. Preferred form: HTTPS, non-www apex domain.
 * Trailing slashes are stripped so every `${SITE_URL}/path` stays single-slashed.
 * See src/lib/seo/config.ts for the full SEO configuration.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://bloomhavenhealth.com").replace(/\/+$/, "");

/**
 * App store listings do NOT live here. They live in `@/content/apps`, which is
 * the single source of truth for both apps and refuses to render a download
 * link without a verified store URL. Placeholder store URLs used to sit in
 * this module and were silently shipping to production — see Phase 7.
 */

/**
 * Contact addresses do NOT live here. They live in `@/content/contact`, which
 * reads them from the environment and returns `null` when nothing has been
 * verified. Hard-coded fallbacks used to sit in this module and pointed at a
 * domain with a null MX record (`MX 0 .`) plus `v=spf1 -all`, i.e. addresses that
 * provably cannot receive mail — the opposite of a contact channel. Phase 8
 * removed them; §7 of the brief allows only verified channels on the page.
 */

export type SocialPlatform = "facebook" | "instagram" | "tiktok" | "linkedin" | "x";

/**
 * Social profiles rendered in the footer. A platform is only shown when it has
 * a URL, so an unclaimed handle can never appear as a dead link.
 * TODO(verify): confirm each profile is an official Bloom Haven account before
 * publishing — see the Phase 2 report, section "claims flagged for review".
 */
export const SOCIAL_LINKS: { platform: SocialPlatform; label: string; href: string }[] = [
  { platform: "facebook", label: "Facebook", href: "https://facebook.com/bloomhavenhealth" },
  { platform: "instagram", label: "Instagram", href: "https://www.instagram.com/bloomhavenhealthgh/" },
  { platform: "tiktok", label: "TikTok", href: "https://tiktok.com/@bloomhavenhealth" },
  { platform: "linkedin", label: "LinkedIn", href: "https://linkedin.com/company/bloomhavenhealth" },
  // { platform: "x", label: "X (Twitter)", href: "https://x.com/bloomhealth" },
];
