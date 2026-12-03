/**
 * /myths-vs-facts — integrated into the resource platform (Phase 6 §26).
 *
 * Previously this page held four hardcoded pairs in a client component with
 * scroll animations and no context. The claims now live in the resource content
 * model (`MYTHS_FACTS`) so the hub, this page and any future CMS feed read the
 * same source — and each pair carries a certainty label, because forcing a
 * nuanced topic into a binary "myth/fact" is exactly how misinformation gets
 * replaced by over-confidence.
 *
 * No study, statistic, or organisation is cited here because none was used to
 * write these lines. Each pair is general, widely-accepted public-health
 * education; anything more specific waits for a sourced, reviewed article.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { MythFactList } from "@/components/resources/MythFactList";
import { TrackedLink } from "@/components/services/TrackedLink";
import {
  EDUCATIONAL_DISCLAIMER,
  EMERGENCY_BOUNDARY,
  MYTHS_FACTS,
  RESOURCE_CATEGORIES,
  getCategory,
  getResourcesByCategory,
  type ResourceCategoryKey,
} from "@/content/resources";
import { getServiceBySlug } from "@/content/services";
import { SITE_URL } from "@/lib/site";
import { HiArrowRight, HiBookOpen } from "react-icons/hi2";

export const metadata: Metadata = {
  title: "Myths vs Facts | Bloom Haven Health",
  description:
    "Common health claims, checked — contraception, STIs and mental-health support explained without overstating the evidence.",
  alternates: { canonical: "/myths-vs-facts" },
  openGraph: {
    title: "Myths vs Facts | Bloom Haven Health",
    description:
      "Clear answers to things people are often told about their health — with the uncertainty labelled.",
    url: `${SITE_URL}/myths-vs-facts`,
    type: "website",
  },
};

/* Topic order follows the taxonomy, not the array order, so the page reads
   topically and stays stable when pairs are added. */
const TOPIC_ORDER: ResourceCategoryKey[] = RESOURCE_CATEGORIES.map((c) => c.key);

export default function MythsVsFactsPage() {
  const grouped = TOPIC_ORDER.map((key) => ({
    key,
    category: getCategory(key),
    items: MYTHS_FACTS.filter((item) => item.topic === key),
  })).filter((group) => group.items.length > 0 && group.category);

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Health myths and facts",
    itemListElement: MYTHS_FACTS.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.myth,
      text: item.fact,
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Myths vs Facts",
        item: `${SITE_URL}/myths-vs-facts`,
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* ─── Hero ─── */}
      <section className="section surface-muted">
        <div className="container-page">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Myths vs Facts" }]} />
          <div className="max-w-[var(--container-prose)] space-y-stack">
            <p className="eyebrow mb-2">Health education</p>
            <h1 className="font-display text-h1 font-bold text-balance text-text-primary">
              Things people are told about their health — checked
            </h1>
            <p className="text-body-lg text-text-secondary">
              Every claim below is quoted as it is commonly repeated, then answered with what is
              generally understood. Where the answer genuinely depends on the person, the card says
              so instead of picking a side.
            </p>
            <Alert tone="brand" title="Read these as starting points">
              {EDUCATIONAL_DISCLAIMER}
            </Alert>
          </div>
        </div>
      </section>

      {/* ─── Grouped pairs ─── */}
      {grouped.map((group) => {
        const publishedForTopic = getResourcesByCategory(group.key);
        const relatedService = group.category?.relatedService
          ? getServiceBySlug(group.category.relatedService)
          : undefined;

        return (
          <section
            key={group.key}
            className="section"
            aria-labelledby={`myths-${group.key}-heading`}
          >
            <div className="container-page space-y-stack">
              <div className="max-w-[var(--container-prose)] space-y-1">
                <h2
                  id={`myths-${group.key}-heading`}
                  className="font-display text-h2 font-bold text-text-primary"
                >
                  {group.category?.label}
                </h2>
                <p className="text-body text-text-secondary">{group.category?.description}</p>
              </div>

              <MythFactList items={group.items} context={`page_${group.key}`} />

              <div className="flex flex-wrap items-center gap-3 pt-tight">
                {publishedForTopic.length > 0 ? (
                  <Button asChild variant="outline">
                    <Link href={`/resources?topic=${group.key}`}>
                      <HiBookOpen aria-hidden className="size-4" />
                      {publishedForTopic.length}{" "}
                      {publishedForTopic.length === 1 ? "resource" : "resources"} on this topic
                    </Link>
                  </Button>
                ) : null}
                {relatedService ? (
                  <TrackedLink
                    event="resource_related_service_click"
                    href={`/services/${relatedService.slug}`}
                    variant="ghost"
                    params={{ service_slug: relatedService.slug, context: "myths_page" }}
                  >
                    Explore {relatedService.name}
                    <HiArrowRight aria-hidden className="size-4" />
                  </TrackedLink>
                ) : null}
              </div>
            </div>
          </section>
        );
      })}

      {/* ─── Closing ─── */}
      <section className="section surface-muted" aria-labelledby="myths-cta-heading">
        <div className="container-page">
          <div className="rule mx-auto max-w-[var(--container-prose)] space-y-stack py-block text-center">
            <h2 id="myths-cta-heading" className="font-display text-h2 font-bold text-text-primary">
              Heard something else you&apos;re not sure about?
            </h2>
            <p className="text-body text-text-secondary">
              {EMERGENCY_BOUNDARY}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <TrackedLink
                event="resource_cta_click"
                href="/resources"
                variant="primary"
                params={{ section: "myths_cta", destination: "/resources" }}
              >
                Browse all resources
                <HiArrowRight aria-hidden className="size-4" />
              </TrackedLink>
              <Button asChild variant="outline">
                <Link href="/contact">Ask Bloom about a claim</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
