/**
 * /resources/[slug] — Health education article.
 *
 * Server Component with SSG via `generateStaticParams`, which is derived from
 * `getResourceSlugs()` — published content only. An unpublished or unknown slug
 * never appears in the sitemap, is never linked, and returns 404 (§40, §54).
 *
 * Metadata discipline: author and reviewer appear in the page and in Article
 * schema ONLY when the content model holds a real, approved person. Nothing is
 * fabricated to make an article look more authoritative than it is. Dates render
 * only from genuine `publishedAt` / `updatedAt` values.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArticleBody, getHeadings } from "@/components/resources/ArticleBody";
import { ArticleTableOfContents } from "@/components/resources/ArticleTableOfContents";
import { ArticleDisclaimer } from "@/components/resources/ArticleDisclaimer";
import { ShareControls } from "@/components/resources/ShareControls";
import { ResourceCard } from "@/components/resources/ResourceCard";
import { ResourceViewBeacon } from "@/components/resources/ResourceViewBeacon";
import { toArticleData } from "@/components/resources/resource-data";
import { TrackedLink } from "@/components/services/TrackedLink";
import { TrackedServiceCard } from "@/components/resources/TrackedServiceCard";
import {
  getCategory,
  getRelatedResources,
  getResourceBySlug,
  getResourceSlugs,
  estimateReadingTime,
} from "@/content/resources";
import { getServiceBySlug } from "@/content/services";
import { formatDate } from "@/lib/utils";
import { SITE_URL } from "@/lib/site";
import { HiArrowRight, HiClock, HiCalendarDays } from "react-icons/hi2";

/* ──────────────────────────────────────────────────────────── SSG */

export function generateStaticParams() {
  return getResourceSlugs().map((slug) => ({ slug }));
}

/* ──────────────────────────────────────────────────────────── SEO */

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const resource = getResourceBySlug(slug);

  if (!resource) {
    return {
      title: "Resource Not Found | Bloom Haven Health",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: resource.seo.title,
    description: resource.seo.description,
    alternates: { canonical: `/resources/${resource.slug}` },
    openGraph: {
      title: resource.seo.title,
      description: resource.seo.description,
      url: `${SITE_URL}/resources/${resource.slug}`,
      type: "article",
      publishedTime: resource.publishedAt,
      modifiedTime: resource.updatedAt,
      tags: resource.tags,
      ...(resource.image && resource.imageAlt
        ? {
            images: [
              {
                url: resource.image,
                width: 1200,
                height: 630,
                alt: resource.imageAlt,
              },
            ],
          }
        : {}),
    },
  };
}

/* ──────────────────────────────────────────────────────────── Page */

export default async function ResourceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const resource = getResourceBySlug(slug);

  if (!resource) {
    notFound();
  }

  const category = getCategory(resource.category);
  const related = getRelatedResources(resource);
  const relatedServices = (resource.relatedServices ?? [])
    .map((serviceSlug) => getServiceBySlug(serviceSlug))
    .filter((service): service is NonNullable<typeof service> => Boolean(service));

  const readingMinutes = estimateReadingTime(resource);
  const headings = getHeadings(resource.content);
  const showToc = headings.length >= 3;

  /* Article schema — Organization authorship is honest when no approved person
     exists; no Person node is invented. */
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: resource.title,
    description: resource.seo.description,
    author: resource.author
      ? { "@type": "Person", name: resource.author.name, jobTitle: resource.author.role }
      : { "@type": "Organization", name: "Bloom Haven Health", url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: "Bloom Haven Health",
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/resources/${resource.slug}`,
    },
    ...(resource.publishedAt ? { datePublished: resource.publishedAt } : {}),
    ...(resource.updatedAt ? { dateModified: resource.updatedAt } : {}),
    ...(resource.image ? { image: `${SITE_URL}${resource.image}` } : {}),
    keywords: resource.tags.join(", "),
    articleSection: category?.label ?? resource.category,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Resources", item: `${SITE_URL}/resources` },
      {
        "@type": "ListItem",
        position: 3,
        name: resource.title,
        item: `${SITE_URL}/resources/${resource.slug}`,
      },
    ],
  };

  return (
    <div>
      <ResourceViewBeacon resourceSlug={resource.slug} category={resource.category} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* ─── Article header ─── */}
      <header className="section surface-muted">
        <div className="container-page">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Resources", href: "/resources" },
              { label: resource.title },
            ]}
          />

          <div className="mx-auto max-w-[var(--container-prose)] space-y-stack">
            <div className="flex flex-wrap items-center gap-2">
              {category ? (
                <Badge variant="brandSoft" uppercase>
                  {category.label}
                </Badge>
              ) : null}
              <Badge variant="neutral">{resource.type}</Badge>
            </div>

            <h1 className="font-display text-h1 font-bold text-balance text-text-primary">
              {resource.title}
            </h1>

            <p className="text-body-lg text-text-secondary">{resource.excerpt}</p>

            {/* Only metadata that genuinely exists. */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-snug text-body-sm text-text-muted">
              {resource.publishedAt ? (
                <span className="inline-flex items-center gap-1.5">
                  <HiCalendarDays aria-hidden className="size-4" />
                  Published{" "}
                  <time dateTime={resource.publishedAt}>{formatDate(resource.publishedAt)}</time>
                </span>
              ) : null}
              {resource.updatedAt ? (
                <span className="inline-flex items-center gap-1.5">
                  Updated{" "}
                  <time dateTime={resource.updatedAt}>{formatDate(resource.updatedAt)}</time>
                </span>
              ) : null}
              {resource.reviewedAt ? (
                <span className="inline-flex items-center gap-1.5">
                  Last reviewed <time dateTime={resource.reviewedAt}>{formatDate(resource.reviewedAt, "month")}</time>
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <HiClock aria-hidden className="size-4" />
                {readingMinutes} min read
              </span>
            </div>

            <div className="space-y-1 border-t border-border pt-snug text-body-sm">
              {resource.author ? (
                <p className="text-text-secondary">
                  Written by <span className="font-semibold text-text-primary">{resource.author.name}</span>
                  {resource.author.role ? ` — ${resource.author.role}` : ""}
                </p>
              ) : (
                <p className="text-text-muted">
                  Published by the Bloom Haven Health content team. This resource has not yet been
                  reviewed by a named clinician.
                </p>
              )}
              {resource.reviewer ? (
                <p className="text-text-secondary">
                  Reviewed by <span className="font-semibold text-text-primary">{resource.reviewer.name}</span>
                  {resource.reviewer.role ? ` — ${resource.reviewer.role}` : ""}
                </p>
              ) : null}
            </div>

            {resource.image && resource.imageAlt ? (
              <figure>
                <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-background-muted">
                  <Image
                    src={resource.image}
                    alt={resource.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 46rem"
                    className="object-cover"
                    priority
                  />
                </div>
                {/* No caption: an approved image credit does not exist yet, and
                    repeating the alt text here would read the same line twice. */}
              </figure>
            ) : null}
          </div>
        </div>
      </header>

      {/* ─── Body ─── */}
      <article className="section">
        <div className="container-page">
          <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start">
            <div className="mx-auto w-full max-w-[var(--container-prose)] min-w-0">
              <ArticleBody content={resource.content} />
            </div>

            {showToc ? (
              <div className="hidden lg:block">
                <ArticleTableOfContents content={resource.content} className="sticky top-24" />
              </div>
            ) : null}
          </div>

          {/* Mobile / tablet TOC sits above the body only when the rail is hidden. */}
          {showToc ? (
            <div className="mx-auto mt-block max-w-[var(--container-prose)] lg:hidden">
              <ArticleTableOfContents content={resource.content} />
            </div>
          ) : null}

          <div className="mx-auto mt-block max-w-[var(--container-prose)] space-y-stack">
            {resource.sources?.length ? (
              <Card variant="quiet" className="space-y-2">
                <h2 className="font-display text-h4 font-bold text-text-primary">
                  Where this came from
                </h2>
                <ul role="list" className="space-y-2 text-body-sm">
                  {resource.sources.map((source) => (
                    <li key={source.href}>
                      <a
                        href={source.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-text-brand underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
                      >
                        {source.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Card>
            ) : (
              <Card variant="quiet" className="space-y-2">
                <h2 className="font-display text-h4 font-bold text-text-primary">
                  Sources and review
                </h2>
                <p className="text-body-sm text-text-secondary">
                  This article gives general wellbeing guidance rather than citing a specific study
                  or guideline. No source is listed because none was used to write it — and no
                  clinician is credited because none has reviewed it yet.
                </p>
              </Card>
            )}

            <ArticleDisclaimer />

            <ShareControls
              title={resource.title}
              resourceSlug={resource.slug}
              url={`${SITE_URL}/resources/${resource.slug}`}
            />
          </div>
        </div>
      </article>

      {/* ─── Related resources ─── */}
      {related.length > 0 ? (
        <section className="section surface-muted" aria-labelledby="related-resources-heading">
          <div className="container-page space-y-stack">
            <div className="max-w-[var(--container-prose)] space-y-1">
              <h2 id="related-resources-heading" className="font-display text-h2 font-bold text-text-primary">
                Keep reading
              </h2>
              <p className="text-body text-text-secondary">
                Chosen because they cover the same topic — not generated automatically.
              </p>
            </div>
            <ul role="list" className="grid gap-card sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <ResourceCard
                    article={toArticleData(item)}
                    context="article_related"
                    event="resource_related_resource_click"
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ─── Related service + CTA ─── */}
      <section className="section" aria-labelledby="related-service-heading">
        <div className="container-page">
          <div className="mx-auto max-w-[var(--container-prose)] space-y-stack">
            <h2 id="related-service-heading" className="font-display text-h2 font-bold text-text-primary">
              Need more support?
            </h2>
            <p className="text-body text-text-secondary">
              Understanding is not the same as care. These are the Bloom services closest to this
              topic.
            </p>
            {relatedServices.length > 0 ? (
              <ul role="list" className="space-y-card">
                {relatedServices.map((service) => (
                  <li key={service.slug}>
                    <TrackedServiceCard
                      service={{
                        slug: service.slug,
                        name: service.name,
                        description: service.shortDescription,
                        category: service.category,
                      }}
                      context={`article_${resource.slug}`}
                    />
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="flex flex-wrap gap-3">
              <TrackedLink
                event="resource_cta_click"
                href="/get-the-app#patient-app"
                variant="primary"
                params={{ resource_slug: resource.slug, section: "article_cta" }}
              >
                See the Bloom app
                <HiArrowRight aria-hidden className="size-4" />
              </TrackedLink>
              <Button asChild variant="outline">
                <Link href="/resources">Browse all resources</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
