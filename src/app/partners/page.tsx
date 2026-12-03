/**
 * /partners — the partnership pathway, ending in a form on this page.
 *
 * Server Component. The only JavaScript is the enquiry form itself, which is the
 * point of the page; everything a provider needs in order to decide — what we
 * work with, what onboarding is not, which app they would actually use — is in
 * the first HTML response.
 *
 * Phase 8 §33–§38 and §63 asked for three things this page did not previously
 * do, and the layout is rearranged around them:
 *
 *   1. **The enquiry lives here.** `/partners` used to forward to `/contact`,
 *      which meant a provider filled in a general form and picked "partnership"
 *      from a dropdown. The partnership record has its own fields — organisation
 *      and organisation type, and the shape of collaboration — so it has its own
 *      form, and it lands in its own slice of the inbox (`channel=website_partner`).
 *   2. **A lead is not an application.** The distinction is stated next to the
 *      submit button rather than in a footnote (§38): nobody is verified by
 *      submitting this, so nobody should send licence numbers or patient lists
 *      into a lead inbox.
 *   3. **The partner app is named, with its real availability.** §63: a provider
 *      should be able to see what they would be working in. Bloom Partner is not
 *      on the public stores, and the page says that instead of implying an
 *      onboarding that does not exist.
 *
 * Structured data: `WebPage` + `BreadcrumbList`. No `Organization` schema with a
 * `contactPoint`, because the site has no verified email address to put in it —
 * see `src/content/contact.ts` for the DNS measurement behind that sentence.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AppLink } from "@/components/ui/Link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AppStoreButtons } from "@/components/app/AppStoreButtons";
import { TrackedLink } from "@/components/services/TrackedLink";
import { PartnerInquiryForm } from "@/components/forms/PartnerInquiryForm";
import {
  NOT_AN_APPLICATION_NOTICE,
  ORGANIZATION_TYPES,
  PARTNER_EXPECTATION,
  PARTNERSHIP_INTERESTS,
  PARTNER_INQUIRY_ANCHOR,
} from "@/content/partnership";
import { DATA_COLLECTED } from "@/content/contact";
import { SITE_URL } from "@/lib/site";

/* ──────────────────────────────────────────────────────────── SEO */

const CANONICAL = "/partners";

export const metadata: Metadata = {
  title: "Partner With Bloom Haven Health",
  description:
    "Work with Bloom Haven Health as a clinic, hospital, pharmacy, laboratory, therapy practice, school, employer or community organisation. Send the partnership enquiry — a person on the team reads it.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Partner With Bloom Haven Health",
    description:
      "Providers, institutions and organisations: what working with Bloom Haven looks like, and how to start the conversation.",
    url: `${SITE_URL}${CANONICAL}`,
  },
};

/* ───────────────────────────────────────────────── Structured data */

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Partners", item: `${SITE_URL}${CANONICAL}` },
  ],
};

const webPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Partner With Bloom Haven Health",
  url: `${SITE_URL}${CANONICAL}`,
  description:
    "How clinics, pharmacies, laboratories, institutions and organisations start a conversation with Bloom Haven Health.",
  isPartOf: { "@type": "WebSite", name: "Bloom Haven Health", url: SITE_URL },
};

/* ──────────────────────────────────────────────────── Page content */

/**
 * Who this page is written for. Descriptions name the thing the platform
 * actually does for them rather than a benefit adjective, so a reader can tell
 * whether they belong here in one line.
 */
const WHO_WE_WORK_WITH = [
  {
    title: "Clinics, hospitals and therapy practices",
    body: "Consultations and referrals with a professional workspace for availability, notes and follow-ups.",
    organizationTypes: ["clinic", "hospital", "therapy_practice"],
  },
  {
    title: "Pharmacies and laboratories",
    body: "Prescription fulfilment and test ordering with their own order queues, statuses and settlement.",
    organizationTypes: ["pharmacy", "laboratory"],
  },
  {
    title: "Schools, employers and community organisations",
    body: "Health education for a defined group — the library is free and unbranded; distribution is the conversation.",
    organizationTypes: ["educational_institution", "employer", "community_ngo"],
  },
] as const;

function organizationTypeLabels(values: readonly string[]) {
  return values
    .map((value) => ORGANIZATION_TYPES.find((option) => option.value === value)?.label ?? value)
    .join(", ");
}

export default function PartnersPage() {
  return (
    <div className="overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />

      {/* 01 — Hero */}
      <section className="section surface-brand" aria-labelledby="partners-heading">
        <div className="container-page">
          <div className="grid gap-block lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
            <div className="space-y-snug">
              <p className="eyebrow">Partnerships</p>
              <h1
                id="partners-heading"
                className="font-display text-display font-bold tracking-tight text-balance text-text-primary"
              >
                Care that reaches more people than one building can.
              </h1>
              <p className="max-w-[var(--container-prose)] text-body-lg leading-relaxed text-text-secondary">
                Bloom Haven works with clinics, pharmacies, laboratories, therapy practices,
                schools, employers and community organisations. What we ask of a partner is small
                to describe and hard to fake: be verifiable, and be honest about what you can
                actually deliver.
              </p>
              <div className="mt-stack flex flex-wrap items-center gap-3">
                <TrackedLink
                  event="partner_cta_click"
                  href={`#${PARTNER_INQUIRY_ANCHOR}`}
                  params={{ placement: "hero" }}
                  size="lg"
                >
                  Start a partnership enquiry
                </TrackedLink>
                <Button asChild size="lg" variant="outline">
                  <Link href="/get-the-app#partner-app">See Bloom Partner</Link>
                </Button>
              </div>
            </div>

            {/* The expectation, set before the ask — a short list of things that
                are true, rather than a longer list of things that sound good. */}
            <Card variant="outlined" className="p-6 sm:p-8">
              <h2 className="font-display text-body-lg font-bold text-text-primary">
                {PARTNER_EXPECTATION.title}
              </h2>
              <ol role="list" className="mt-4 space-y-4">
                {PARTNER_EXPECTATION.steps.map((step, index) => (
                  <li key={step.step} className="flex gap-3">
                    <span
                      aria-hidden
                      className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-border text-label font-semibold text-text-secondary"
                    >
                      {index + 1}
                    </span>
                    <span>
                      <span className="block font-semibold text-body-sm text-text-primary">
                        {step.step}
                      </span>
                      <span className="mt-1 block text-body-sm leading-relaxed text-text-secondary">
                        {step.description}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </div>
      </section>

      {/* 02 — Who we work with, grouped with dividers rather than a three-card
          feature grid: these are audiences, not selling points. */}
      <section className="section-tight bg-background" aria-labelledby="who-heading">
        <div className="container-page space-y-stack">
          <SectionHeading
            titleId="who-heading"
            title="Who we work with"
            description="Pick the line closest to what you run. The enquiry form asks for the same categories, which is what lets a person route it without reading it twice."
          />
          <ul role="list" className="divide-y divide-border border-y border-border">
            {WHO_WE_WORK_WITH.map((entry) => (
              <li key={entry.title} className="py-6 sm:py-8">
                <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-8">
                  <h3 className="font-display text-body-lg font-bold text-text-primary">
                    {entry.title}
                  </h3>
                  <div>
                    <p className="text-body-sm leading-relaxed text-text-secondary">{entry.body}</p>
                    <p className="mt-2 text-caption text-text-muted">
                      In the enquiry form: {organizationTypeLabels(entry.organizationTypes)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 — The shapes of collaboration, straight from the form's own dropdown
          so the page and the enquiry can never disagree. */}
      <section className="section-tight bg-background-muted" aria-labelledby="shapes-heading">
        <div className="container-page space-y-stack">
          <SectionHeading
            titleId="shapes-heading"
            title="What a partnership looks like"
            description="These are the same options the enquiry offers, with the sentence we would say back to you if you chose them."
          />
          <ul role="list" className="grid gap-card md:grid-cols-2">
            {PARTNERSHIP_INTERESTS.map((option) => (
              <li key={option.value}>
                <Card variant="quiet" className="h-full">
                  <h3 className="font-bold text-body-lg text-text-primary">{option.label}</h3>
                  <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                    {option.detail}
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 — §63: the app a provider would actually work in, with its real
          availability rather than an implied onboarding. */}
      <section className="section-tight bg-background" aria-labelledby="partner-app-heading">
        <div className="container-page">
          <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
            <div className="space-y-snug">
              <SectionHeading
                titleId="partner-app-heading"
                title="The app you would work in"
                description="Bloom Partner is the professional side: availability, appointments, consultations, fulfilment and earnings, with a workspace per profession."
              />
              <p className="max-w-[var(--container-prose)] text-body-sm leading-relaxed text-text-secondary">
                It is not on the public stores yet. Approved partners are onboarded directly by the
                team, which is why this page has an enquiry form and not a download button — the
                honest order of operations is conversation, verification, then access.
              </p>
              <AppLink variant="cta" href="/get-the-app#partner-app">
                What Bloom Partner does
              </AppLink>
            </div>
            <div className="space-y-snug">
              <AppStoreButtons app="partner" placement="partners-page" showNotes={false} />
              <Card variant="outlined" className="p-5">
                <h3 className="font-bold text-body-sm text-text-primary">
                  What verification involves
                </h3>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  Credentials, licence or registration, and the services you actually offer are
                  checked before a profile can take a patient. That happens with a human on our
                  side — not through this form, and not by uploading documents to a website.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* 05 — The enquiry itself (§33–§38). */}
      <section
        className="section-tight bg-background-muted"
        aria-labelledby="partner-enquiry-heading"
      >
        <div className="container-page">
          <div
            id={PARTNER_INQUIRY_ANCHOR}
            className="grid scroll-mt-24 gap-block lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]"
          >
            <Card variant="elevated" className="p-6 sm:p-8 md:p-10">
              <h2 id="partner-enquiry-heading" className="font-display text-h4 font-bold">
                Start a partnership enquiry
              </h2>
              <p className="mt-2 max-w-[var(--container-prose)] text-body-sm text-text-secondary">
                Six fields, and none of them a CV. Tell us what you run and what you would like to
                change by working together; everything else is a conversation.
              </p>
              <div className="mt-6">
                <PartnerInquiryForm sourcePath={CANONICAL} anchorId={PARTNER_INQUIRY_ANCHOR} />
              </div>
            </Card>

            <aside className="space-y-6" aria-label="Before you send this">
              <div className="rounded-xl border border-warning/30 bg-warning-soft p-5">
                <h3 className="font-bold text-body-sm text-text-primary">Not an application</h3>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  {NOT_AN_APPLICATION_NOTICE}
                </p>
              </div>

              <div>
                <h3 className="font-bold text-body-sm text-text-primary">{DATA_COLLECTED.intro}</h3>
                <ul role="list" className="mt-2 list-disc space-y-1 pl-5 text-body-sm text-text-secondary">
                  {[...DATA_COLLECTED.items, ...DATA_COLLECTED.partnerItems].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-3 text-body-sm text-text-muted">{DATA_COLLECTED.excludes[0]}</p>
                <AppLink variant="cta" href={DATA_COLLECTED.policyHref}>
                  Read the privacy notice
                </AppLink>
              </div>

              <div>
                <h3 className="font-bold text-body-sm text-text-primary">
                  Prefer a general question first?
                </h3>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  The contact form is the right place for anything that is not yet a conversation
                  about working together — including press.
                </p>
                <AppLink variant="cta" href="/contact">
                  Use the contact form
                </AppLink>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
