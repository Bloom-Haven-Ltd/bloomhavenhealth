/**
 * Reusable Schema.org JSON-LD builders.
 *
 * Only facts that exist on the website are emitted. No invented ratings,
 * reviews, licences, addresses, clinicians or medical services. No
 * `SearchAction` is emitted: the site search is client-side only and has no
 * URL endpoint, so there is nothing truthful to point `target` at.
 */
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  LOGO_PATH,
  ORGANIZATION_SAME_AS,
  SITE_NAME,
  SITE_TAGLINE,
} from "./config";
import { absoluteUrl, canonicalUrl } from "./canonical";

type Json = Record<string, unknown>;

export function organizationSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${canonicalUrl("/")}#organization`,
    name: SITE_NAME,
    alternateName: "Bloom Haven",
    url: canonicalUrl("/"),
    logo: absoluteUrl(LOGO_PATH),
    image: absoluteUrl(DEFAULT_OG_IMAGE.url),
    description: DEFAULT_DESCRIPTION,
    slogan: SITE_TAGLINE,
    sameAs: [...ORGANIZATION_SAME_AS],
  };
}

export function websiteSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${canonicalUrl("/")}#website`,
    name: SITE_NAME,
    url: canonicalUrl("/"),
    description: DEFAULT_TITLE,
    inLanguage: "en",
    publisher: { "@id": `${canonicalUrl("/")}#organization` },
  };
}

export function webPageSchema(input: {
  name: string;
  description: string;
  path: string;
}): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: input.name,
    url: canonicalUrl(input.path),
    description: input.description,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: canonicalUrl("/") },
  };
}

export interface BreadcrumbItem {
  name: string;
  /** Site-relative path. The last item may omit this. */
  path?: string;
}

export function breadcrumbSchema(items: readonly BreadcrumbItem[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: canonicalUrl(item.path) } : {}),
    })),
  };
}

export interface ServiceSchemaInput {
  name: string;
  description: string;
  slug: string;
  image?: string;
}

/**
 * A `Service` node for a real service page. Deliberately omits `offers`,
 * `provider` credentials, `aggregateRating` and `review`: none are verified on
 * this website.
 */
export function serviceSchema(service: ServiceSchemaInput): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.name,
    description: service.description,
    url: canonicalUrl(`/services/${service.slug}`),
    ...(service.image ? { image: absoluteUrl(service.image) } : {}),
    provider: { "@id": `${canonicalUrl("/")}#organization` },
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: canonicalUrl(`/services/${service.slug}`),
    },
  };
}

export interface ArticleSchemaInput {
  title: string;
  description: string;
  slug: string;
  publishedAt?: string;
  updatedAt?: string;
  image?: string;
  tags: readonly string[];
  author?: { name: string; role?: string };
  section?: string;
}

export function articleSchema(article: ArticleSchemaInput): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    author: article.author
      ? {
          "@type": "Person",
          name: article.author.name,
          ...(article.author.role ? { jobTitle: article.author.role } : {}),
        }
      : { "@type": "Organization", name: SITE_NAME, url: canonicalUrl("/") },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: canonicalUrl("/"),
      logo: { "@type": "ImageObject", url: absoluteUrl(LOGO_PATH) },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl(`/resources/${article.slug}`),
    },
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
    ...(article.image
      ? { image: article.image.startsWith("http") ? article.image : absoluteUrl(article.image) }
      : {}),
    keywords: article.tags.join(", "),
    ...(article.section ? { articleSection: article.section } : {}),
    inLanguage: "en",
  };
}

export function faqPageSchema(
  items: readonly { question: string; answer: string }[],
): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/**
 * Serialise JSON-LD for inline `<script>` embedding. Escapes `<` so a value
 * can never close the script tag, even though every current value is authored
 * content rather than user input.
 */
export function serializeJsonLd(data: Json): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
