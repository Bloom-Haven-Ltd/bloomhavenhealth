/**
 * Reusable Next.js Metadata builders.
 *
 * Every public page uses `buildPageMetadata` so canonical URLs, Open Graph,
 * Twitter/X cards and robots directives stay consistent. Values are plain
 * strings from the content models — never raw user input.
 */
import type { Metadata } from "next";
import {
  BING_SITE_VERIFICATION,
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_LOCALE,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  GOOGLE_SITE_VERIFICATION,
  SITE_NAME,
  SITE_TAGLINE,
} from "./config";
import { canonicalPath, canonicalUrl } from "./canonical";

export interface SeoImage {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
}

export interface PageMetadataInput {
  /** Page title. Branded titles are used as-is (absolute). */
  title: string;
  description: string;
  /** Site-relative canonical path, e.g. "/about". */
  path: string;
  keywords?: readonly string[];
  /** Open Graph type: website (default), article or profile. */
  type?: "website" | "article" | "profile";
  image?: SeoImage;
  /** Article-only fields. */
  publishedTime?: string;
  modifiedTime?: string;
  tags?: readonly string[];
}

function ogImage(image?: SeoImage) {
  const chosen = image ?? DEFAULT_OG_IMAGE;
  return {
    url: chosen.url,
    width: chosen.width ?? DEFAULT_OG_IMAGE.width,
    height: chosen.height ?? DEFAULT_OG_IMAGE.height,
    alt: chosen.alt ?? DEFAULT_OG_IMAGE.alt,
  };
}

/** Build a full Metadata object for an indexable public page. */
export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const url = canonicalUrl(input.path);
  const image = ogImage(input.image);
  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords ? [...input.keywords] : undefined,
    alternates: { canonical: canonicalPath(input.path) },
    robots: { index: true, follow: true },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: SITE_NAME,
      locale: DEFAULT_LOCALE,
      type: input.type ?? "website",
      images: [image],
      ...(input.type === "article"
        ? {
            publishedTime: input.publishedTime,
            modifiedTime: input.modifiedTime,
            tags: input.tags ? [...input.tags] : undefined,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [image.url],
    },
  };
}

/** Root layout metadata: defaults, verification, and the site metadata base. */
export function buildRootMetadata(): Metadata {
  const verification: NonNullable<Metadata["verification"]> = {};
  if (GOOGLE_SITE_VERIFICATION) verification.google = GOOGLE_SITE_VERIFICATION;
  if (BING_SITE_VERIFICATION) verification.other = { "msvalidate.01": BING_SITE_VERIFICATION };
  const hasVerification = Object.keys(verification).length > 0;

  return {
    metadataBase: new URL(canonicalUrl("/")),
    title: {
      default: DEFAULT_TITLE,
      template: `%s`,
    },
    description: DEFAULT_DESCRIPTION,
    keywords: [...DEFAULT_KEYWORDS],
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: canonicalUrl("/") }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    alternates: { canonical: "/" },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      url: canonicalUrl("/"),
      siteName: SITE_NAME,
      locale: DEFAULT_LOCALE,
      type: "website",
      images: [{ ...DEFAULT_OG_IMAGE }],
    },
    twitter: {
      card: "summary_large_image",
      title: DEFAULT_TITLE,
      description: SITE_TAGLINE,
      images: [DEFAULT_OG_IMAGE.url],
    },
    icons: {
      icon: [{ url: "/favicon.ico", sizes: "any" }],
    },
    ...(hasVerification ? { verification } : {}),
  };
}
