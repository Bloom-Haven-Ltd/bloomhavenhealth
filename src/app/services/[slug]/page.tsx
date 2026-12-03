/**
 * /services/[slug] — Service Detail Page.
 *
 * Server Component with SSG via generateStaticParams.
 * Each service renders the full section architecture per Phase 4 brief.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TrackedLink } from "@/components/services/TrackedLink";
import { HiArrowRight, HiCheck, HiLockClosed } from "react-icons/hi2";
import { FaqAccordion } from "./FaqAccordion";
import { getServiceBySlug, getServiceSlugs } from "@/content/services";
import { getResourceBySlug } from "@/content/resources";
import { ResourceCard } from "@/components/resources/ResourceCard";
import { toArticleData } from "@/components/resources/resource-data";
import { SERVICE_THEME, CATEGORY_TINT, CATEGORY_ICON, CATEGORY_LABEL } from "@/components/services/theme";
import { SITE_URL } from "@/lib/site";

/* ──────────────────────────────────────────────────────────── SSG */

export function generateStaticParams() {
  return getServiceSlugs().map((slug) => ({ slug }));
}

/* ──────────────────────────────────────────────────────────── SEO */

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found | Bloom Haven Health" };

  return {
    title: service.seo.title,
    description: service.seo.description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: service.seo.title,
      description: service.seo.description,
      url: `${SITE_URL}/services/${service.slug}`,
      images: [{ url: service.image, width: 1200, height: 630, alt: service.imageAlt }],
    },
  };
}

/* ──────────────────────────────────────────────────────────── Page */

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  const tint = CATEGORY_TINT[service.category];
  const theme = SERVICE_THEME[tint];
  const Icon = CATEGORY_ICON[service.category];

  /* Structured data: BreadcrumbList + FAQPage */
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
      { "@type": "ListItem", position: 3, name: service.name, item: `${SITE_URL}/services/${service.slug}` },
    ],
  };

  const faqSchema = service.faqs.length > 0
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: service.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  return (
    <div className="overflow-hidden">
      {/* JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}

      {/* ─── Service Hero ─── */}
      <section className="bg-background-muted py-section">
        <div className="container-page">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Services", href: "/services" },
              { label: service.name },
            ]}
          />

          <div className="grid gap-block lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
            {/* Text */}
            <div>
              <span
                className={`mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-caption font-medium ${theme.chip}`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {CATEGORY_LABEL[service.category]}
              </span>
              <h1 className="text-h1 font-display font-semibold tracking-tight text-balance text-ink-900">
                {service.name}
              </h1>
              <p className="mt-snug text-body-lg text-text-secondary max-w-prose">
                {service.heroDescription}
              </p>
              <div className="mt-block flex flex-wrap gap-4">
                <TrackedLink
                  event="service_cta_click"
                  href={service.cta.href}
                  variant="primary"
                  params={{ service_slug: service.slug, service_name: service.name, cta_name: service.cta.label }}
                >
                  {service.cta.label}
                  <HiArrowRight className="size-4" aria-hidden="true" />
                </TrackedLink>
                <Button asChild variant="outline">
                  <Link href="/services">All Services</Link>
                </Button>
              </div>
            </div>

            {/* Image */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-floating">
              <Image
                src={service.image}
                alt={service.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Who This Is For ─── */}
      <section className="bg-background py-section" aria-labelledby="audience-heading">
        <div className="container-page">
          <h2 id="audience-heading" className="text-h2 font-display font-semibold tracking-tight text-ink-900 mb-4">
            Who is this for?
          </h2>
          <p className="text-text-secondary mb-6">{service.audience}</p>
          <ul role="list" className="grid gap-3 sm:grid-cols-2 max-w-2xl">
            {service.audiencePoints.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <HiCheck className="mt-0.5 size-5 shrink-0 text-teal-700" aria-hidden="true" />
                <span className="text-body-sm text-ink-900">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── What This Service Includes ─── */}
      <section className="bg-background-muted py-section" aria-labelledby="includes-heading">
        <div className="container-page">
          <h2 id="includes-heading" className="text-h2 font-display font-semibold tracking-tight text-ink-900 mb-6">
            What you can access
          </h2>
          <ul role="list" className="grid gap-3 sm:grid-cols-2 max-w-2xl">
            {service.includes.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className={`mt-1 grid size-5 shrink-0 place-items-center rounded-full ${theme.plate} ${theme.glyph}`}>
                  <HiCheck className="size-3" aria-hidden="true" />
                </span>
                <span className="text-body-sm text-ink-900">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section className="bg-background py-section" aria-labelledby="how-it-works-heading">
        <div className="container-page">
          <h2 id="how-it-works-heading" className="text-h2 font-display font-semibold tracking-tight text-ink-900 mb-8">
            How it works
          </h2>
          <ol role="list" className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {service.howItWorks.map((step, i) => (
              <li key={step.step} className="flex flex-col">
                <span className="font-mono text-caption font-semibold text-teal-700" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-semibold text-ink-900">{step.step}</h3>
                <p className="mt-1 text-body-sm text-text-secondary">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ─── What to Expect ─── */}
      <section className="bg-background-muted py-section" aria-labelledby="expect-heading">
        <div className="container-page">
          <h2 id="expect-heading" className="text-h2 font-display font-semibold tracking-tight text-ink-900 mb-6">
            What to expect
          </h2>
          <ul role="list" className="space-y-3 max-w-prose">
            {service.expectations.map((exp) => (
              <li key={exp} className="flex items-start gap-3 text-body-sm text-ink-900">
                <HiCheck className="mt-0.5 size-4 shrink-0 text-teal-700" aria-hidden="true" />
                {exp}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── Privacy & Safety ─── */}
      <section className="bg-background py-snug" aria-labelledby="privacy-detail-heading">
        <div className="container-page">
          <div className="flex flex-col items-start gap-4 rounded-xl border border-ink-100 bg-surface p-card sm:flex-row">
            <HiLockClosed className="size-8 shrink-0 text-teal-700" aria-hidden="true" />
            <div className="flex-1">
              <h2 id="privacy-detail-heading" className="font-semibold text-ink-900">
                Your privacy matters.
              </h2>
              <p className="mt-1 text-body-sm text-text-secondary">
                Bloom Haven Health is designed to provide a respectful, privacy-conscious digital healthcare experience.
              </p>
              <p className="mt-2 text-body-sm text-text-secondary">
                <strong>Important:</strong> Bloom is not an emergency medical service. If you are experiencing a medical emergency, contact your local emergency service or seek immediate in-person medical attention.
              </p>
              <Link href="/privacy" className="mt-3 inline-flex items-center gap-1 text-body-sm font-medium text-text-brand hover:underline">
                Read our Privacy Promise
                <HiArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      {service.faqs.length > 0 && (
        <section className="bg-background-muted py-section" aria-labelledby="faq-heading">
          <div className="container-page">
            <h2 id="faq-heading" className="text-h2 font-display font-semibold tracking-tight text-ink-900 mb-8 text-center">
              Common questions
            </h2>
            <div className="mx-auto max-w-2xl">
              <ServiceFAQSection faqs={service.faqs} slug={service.slug} name={service.name} />
            </div>
          </div>
        </section>
      )}

      {/* ─── Related Resources ─── */}
      {(() => {
        /* Phase 6: the service model stores resource slugs only, so a service
           page can never advertise an article that does not exist or is not
           published yet. Unresolvable slugs are dropped silently. */
        const resources = service.relatedResourceSlugs
          .map((resourceSlug) => getResourceBySlug(resourceSlug))
          .filter((item): item is NonNullable<typeof item> => Boolean(item));

        if (resources.length === 0) return null;

        return (
          <section className="bg-background py-section" aria-labelledby="resources-heading">
            <div className="container-page">
              <h2
                id="resources-heading"
                className="text-h3 font-display font-semibold tracking-tight text-ink-900 mb-6"
              >
                Related health resources
              </h2>
              <ul role="list" className="grid gap-card sm:grid-cols-2">
                {resources.map((item) => (
                  <li key={item.slug}>
                    <ResourceCard
                      article={toArticleData(item)}
                      context={`service_${service.slug}`}
                      event="service_related_resource_click"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })()}

      {/* ─── Primary CTA ─── */}
      <section className="bg-background-muted py-section text-center">
        <div className="container-page">
          <h2 className="text-h2 font-display font-semibold tracking-tight text-ink-900">
            Ready to get started?
          </h2>
          <p className="mx-auto mt-2 max-w-prose text-text-secondary">
            {service.name} support happens inside Bloom Haven, our patient app.
            See what it does and whether it has reached your store yet.
          </p>
          <TrackedLink
            event="service_app_download_click"
            href="/get-the-app#patient-app"
            variant="primary"
            size="lg"
            className="mt-8"
            params={{ service_slug: service.slug, service_name: service.name }}
          >
            See the Bloom app
            <HiArrowRight className="size-4" aria-hidden="true" />
          </TrackedLink>
        </div>
      </section>

      {/* ─── Related Services ─── */}
      {service.relatedSlugs.length > 0 && (
        <section className="bg-background py-section" aria-labelledby="related-heading">
          <div className="container-page">
            <h2 id="related-heading" className="text-h3 font-display font-semibold tracking-tight text-ink-900 mb-6">
              You may also be interested in
            </h2>
            <ul role="list" className="grid gap-card sm:grid-cols-3">
              {service.relatedSlugs.map((relSlug) => {
                const rel = getServiceBySlug(relSlug);
                if (!rel) return null;
                return (
                  <li key={relSlug}>
                    <Link
                      href={`/services/${rel.slug}`}
                      className="group flex items-center gap-3 rounded-xl border border-ink-100 bg-surface p-4 transition-shadow hover:shadow-card"
                    >
                      <span className={`grid size-8 shrink-0 place-items-center rounded-full ${SERVICE_THEME[CATEGORY_TINT[rel.category]].plate} ${SERVICE_THEME[CATEGORY_TINT[rel.category]].glyph}`}>
                        {(() => { const I = CATEGORY_ICON[rel.category]; return <I className="size-4" aria-hidden="true" />; })()}
                      </span>
                      <span className="font-medium text-ink-900 group-hover:text-teal-800">{rel.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}

/* ───────────────────────── Client wrapper for FAQ accordion */

function ServiceFAQSection({ faqs, slug, name }: { faqs: { question: string; answer: string }[]; slug: string; name: string }) {
  return <FaqAccordion faqs={faqs} serviceSlug={slug} serviceName={name} />;
}
