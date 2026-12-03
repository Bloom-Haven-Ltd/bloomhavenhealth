/**
 * /resources — Health education discovery hub (Phase 6).
 *
 * Server Component by default. The only client leaf is `ResourceLibrary`
 * (search + topic filter); it avoids `useSearchParams()` deliberately so the
 * whole library is still rendered into the static HTML — see its doc comment.
 *
 * Deliberately absent, per the Phase 6 content rules:
 *  - no "medically reviewed by Dr. …" claims — the legacy page invented
 *    clinicians ("Dr. Sarah Bloom", "Dr. Elena Rossi"); that attribution is
 *    gone, and author/reviewer render only when a real approved person exists;
 *  - no statistics, study results or testimonials we cannot source;
 *  - no newsletter form — a subscription backend does not exist, so we ask for
 *    feedback through the real contact channel instead of faking a signup.
 */
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";
import { ResourceLibrary } from "@/components/resources/ResourceLibrary";
import { ResourceCard, TopicCard } from "@/components/resources/ResourceCard";
import { MythFactList } from "@/components/resources/MythFactList";
import { toArticleData, toSearchableResource } from "@/components/resources/resource-data";
import { TrackedLink } from "@/components/services/TrackedLink";
import { TrackedServiceCard } from "@/components/resources/TrackedServiceCard";
import {
  EDUCATIONAL_DISCLAIMER,
  MYTHS_FACTS,
  RESOURCE_CATEGORIES,
  getCategoryCounts,
  getFeaturedResource,
  getLatestResources,
  getPublishedResources,
} from "@/content/resources";
import { getServiceBySlug } from "@/content/services";
import { SITE_URL } from "@/lib/site";
import { HiArrowRight, HiCheck, HiSparkles } from "react-icons/hi2";

export const metadata: Metadata = {
  title: "Health Resources | Bloom Haven Health",
  description:
    "Clear, judgement-free health education on mental health, sexual and reproductive health, and everyday wellbeing — written for young adults, with the limits of educational content stated plainly.",
  alternates: { canonical: "/resources" },
  openGraph: {
    title: "Health Resources | Bloom Haven Health",
    description:
      "Browse Bloom's health education library by topic, or search for something specific.",
    url: "/resources",
    type: "website",
  },
};

/* Facts we can genuinely stand behind — no review credentials implied. */
const CONTENT_PRINCIPLES = [
  "General education only — never a diagnosis, prescription, or treatment plan.",
  "No invented authorities. If an article has no named, approved clinician, we say so instead of adding one.",
  "Nothing is published until it clears our internal content review, and clinical topics wait for a qualified reviewer.",
];

/* Services surfaced from the taxonomy — real slugs from the Phase 4 model. */
const SUPPORTED_SERVICE_SLUGS = ["mental-health", "sexual-health", "telehealth", "laboratory"];

export default function ResourcesPage() {
  const published = getPublishedResources();
  const featured = getFeaturedResource();
  const latest = getLatestResources();
  const counts = getCategoryCounts();
  const topicsWithContent = RESOURCE_CATEGORIES.filter((category) => counts[category.key] > 0);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Resources", item: `${SITE_URL}/resources` },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* ─── Hero ─── */}
      <section className="section surface-muted">
        <div className="container-page">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Resources" }]} />
          <div className="grid gap-block lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
            <div className="max-w-[var(--container-prose)] space-y-stack">
              <p className="eyebrow">Health education</p>
              <h1 className="font-display text-h1 font-bold text-balance text-text-primary">
                Understand your health before you decide what to do next
              </h1>
              <p className="text-body-lg text-text-secondary">
                Bloom&apos;s resources cover mental, sexual and reproductive health and everyday
                wellbeing — in plain language, organised by topic, and searchable.
              </p>
              <Alert tone="brand" title="What these resources are — and are not">
                {EDUCATIONAL_DISCLAIMER}
              </Alert>
            </div>

            <Card variant="quiet" className="space-y-2">
              <h2 className="flex items-center gap-2 font-display text-h4 font-bold text-text-primary">
                <HiSparkles aria-hidden className="size-5 text-text-brand" />
                How Bloom writes health content
              </h2>
              <ul role="list" className="space-y-2">
                {CONTENT_PRINCIPLES.map((principle) => (
                  <li key={principle} className="flex items-start gap-2 text-body-sm text-text-secondary">
                    <HiCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-text-brand" />
                    <span>{principle}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {published.length === 0 ? (
        /* §51 — no resources yet. Calm, honest state; no filler content. */
        <section className="section">
          <div className="container-page">
            <Card variant="quiet" className="mx-auto max-w-[var(--container-narrow)] text-center">
              <h2 className="font-display text-h2 font-bold text-text-primary">
                We&apos;re preparing more health education resources
              </h2>
              <p className="mt-snug text-body text-text-secondary">
                Every resource is reviewed before it goes live, so we publish fewer articles that
                are genuinely useful rather than many that are not.
              </p>
              <Button asChild variant="outline" className="mt-stack">
                <Link href="/contact">Tell us what you need help understanding</Link>
              </Button>
            </Card>
          </div>
        </section>
      ) : (
        <>
          {/* ─── Featured resource ─── */}
          {featured ? (
            <section className="section" aria-labelledby="featured-heading">
              <div className="container-page space-y-stack">
                <div className="rule flex flex-wrap items-end justify-between gap-3 pt-block">
                  <div>
                    <p className="eyebrow mb-2">Featured</p>
                    <h2 id="featured-heading" className="font-display text-h2 font-bold text-text-primary">
                      Start here
                    </h2>
                  </div>
                </div>
                <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
                  <ResourceCard article={toArticleData(featured)} context="hub_featured" />
                  <div className="space-y-snug">
                    {featured.image && featured.imageAlt ? (
                      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-background-muted">
                        <Image
                          src={featured.image}
                          alt={featured.imageAlt}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover"
                        />
                      </div>
                    ) : null}
                    <p className="text-body-sm text-text-secondary">
                      Chosen by our editorial review for this moment — not simply the newest
                      article.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* ─── Library: search, filter, browse ─── */}
          <section className="section surface-muted" aria-labelledby="library-heading" id="resource-library">
            <div className="container-page space-y-stack">
              <div className="max-w-[var(--container-prose)] space-y-1">
                <h2 id="library-heading" className="font-display text-h2 font-bold text-text-primary">
                  Browse all resources
                </h2>
                <p className="text-body text-text-secondary">
                  Search by keyword or narrow the library to one topic. Your search stays in your
                  browser — it is never sent to a third-party service.
                </p>
              </div>

              {/* Rendered directly (no Suspense/`useSearchParams`): the full
                  published library is in the HTML, so crawlers and readers
                  without JavaScript still get the grid and every article link. */}
              <ResourceLibrary
                resources={latest.map(toSearchableResource)}
                categories={topicsWithContent.map((category) => ({
                  key: category.key,
                  label: category.label,
                }))}
              />
            </div>
          </section>

          {/* ─── Topics ─── */}
          <section className="section" aria-labelledby="topics-heading">
            <div className="container-page space-y-stack">
              <div className="max-w-[var(--container-prose)] space-y-1">
                <h2 id="topics-heading" className="font-display text-h2 font-bold text-text-primary">
                  Explore by topic
                </h2>
                <p className="text-body text-text-secondary">
                  Topics mirror the care Bloom actually provides, so a resource can lead naturally
                  to the right kind of support.
                </p>
              </div>
              <ul role="list" className="grid gap-card sm:grid-cols-2 lg:grid-cols-3">
                {topicsWithContent.map((category) => (
                  <li key={category.key}>
                    <TopicCard
                      topicKey={category.key}
                      label={category.label}
                      description={category.description}
                      count={counts[category.key]}
                      href={`/resources?topic=${category.key}`}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}

      {/* ─── Myths & facts ─── */}
      <section className="section surface-muted" aria-labelledby="myths-heading">
        <div className="container-page space-y-stack">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[var(--container-prose)] space-y-1">
              <p className="eyebrow mb-2">Myths vs facts</p>
              <h2 id="myths-heading" className="font-display text-h2 font-bold text-text-primary">
                Common things people are told — checked
              </h2>
              <p className="text-body text-text-secondary">
                Where the evidence varies between people, we say so rather than forcing a
                yes-or-no answer.
              </p>
            </div>
            <Button asChild variant="outline" className="shrink-0">
              <Link href="/myths-vs-facts">
                All myths vs facts
                <HiArrowRight aria-hidden className="size-4" />
              </Link>
            </Button>
          </div>

          <MythFactList items={MYTHS_FACTS.slice(0, 2)} context="hub_preview" />
        </div>
      </section>

      {/* ─── From understanding to support ─── */}
      <section className="section" aria-labelledby="support-heading">
        <div className="container-page space-y-stack">
          <div className="max-w-[var(--container-prose)] space-y-1">
            <h2 id="support-heading" className="font-display text-h2 font-bold text-text-primary">
              From understanding to support
            </h2>
            <p className="text-body text-text-secondary">
              Reading is one step. When you want to talk it through, these are the services Bloom
              offers.
            </p>
          </div>
          <ul role="list" className="grid gap-card sm:grid-cols-2">
            {SUPPORTED_SERVICE_SLUGS.map((slug) => {
              const service = getServiceBySlug(slug);
              if (!service || service.status !== "available") return null;
              return (
                <li key={slug}>
                  <TrackedServiceCard
                    service={{
                      slug: service.slug,
                      name: service.name,
                      description: service.shortDescription,
                      category: service.category,
                    }}
                    context="hub_services"
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ─── Education CTA (no fake newsletter) ─── */}
      <section className="section surface-muted" aria-labelledby="resources-cta-heading">
        <div className="container-page">
          <div className="rule flex flex-col items-start gap-stack py-block md:flex-row md:items-center md:justify-between">
            <div className="max-w-[var(--container-prose)] space-y-1">
              <h2 id="resources-cta-heading" className="font-display text-h2 font-bold text-text-primary">
                Something not covered yet?
              </h2>
              <p className="text-body text-text-secondary">
                We build new resources from real questions. Tell us what you would like explained —
                and keep your health details out of the message.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <TrackedLink
                event="resource_cta_click"
                href="/contact"
                variant="primary"
                params={{ section: "resources_cta", destination: "/contact" }}
              >
                Suggest a topic
                <HiArrowRight aria-hidden className="size-4" />
              </TrackedLink>
              <Button asChild variant="outline">
                <Link href="/get-the-app#patient-app">See the Bloom app</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
