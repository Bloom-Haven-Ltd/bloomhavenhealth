/**
 * /get-the-app — the app acquisition and discovery experience (Phase 7).
 *
 * Server Component. Everything on this page is driven by `@/content/apps`,
 * which is the only place that knows whether a store listing exists. That is
 * what keeps the page honest: a download button cannot be rendered without a
 * verified URL, and the QR destinations, the availability notes and the FAQ
 * answers all read the same configuration.
 *
 * Section order follows the brief's information architecture (§7):
 *   App hero → choose your experience → patient app → partner app →
 *   privacy & permissions → FAQ → final CTA.
 * Platform choice, "what you can do" and "how it works" live inside each app's
 * own section, because they are properties of a product, not of the page —
 * splitting them out would force a reader to hold two contexts at once.
 *
 * Structured data: `WebPage`, `BreadcrumbList` and `FAQPage`. `SoftwareApplication`
 * is deliberately NOT emitted: its useful properties (live store URL, ratings,
 * review counts, price) cannot be stated truthfully before release, and §39
 * forbids inventing them — even an `operatingSystem`-only stub risks being read
 * by a crawler as "this app is installable".
 */
import type { Metadata } from "next";
import { AppHero } from "@/components/app/AppHero";
import { AppSelector } from "@/components/app/AppSelector";
import { PatientAppSection } from "@/components/app/PatientAppSection";
import { PartnerAppSection } from "@/components/app/PartnerAppSection";
import { AppPrivacySection } from "@/components/app/AppPrivacySection";
import { AppFAQ } from "@/components/app/AppFAQ";
import { AppCTA } from "@/components/app/AppCTA";
import { AppPageViewBeacon } from "@/components/app/AppPageViewBeacon";
import { APP_PAGE_PATH, getAppFaqItems } from "@/content/apps";
import { SITE_URL } from "@/lib/site";
import Link from "next/link";

/* ──────────────────────────────────────────────────────────── SEO */

export const metadata: Metadata = {
  title: "Get the Bloom Apps | Patient & Partner",
  description:
    "See what the Bloom Haven patient app and the Bloom Partner app actually do, which platforms they are on, and how to reach us if they are not on your phone yet.",
  alternates: { canonical: APP_PAGE_PATH },
  openGraph: {
    title: "Get the Bloom Apps | Patient & Partner",
    description:
      "Two apps, two jobs: Bloom Haven for your care, Bloom Partner for your practice. Real capabilities, real availability, no guesswork.",
    url: `${SITE_URL}${APP_PAGE_PATH}`,
  },
};

/* ───────────────────────────────────────────────── Structured data */

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Get the app",
      item: `${SITE_URL}${APP_PAGE_PATH}`,
    },
  ],
};

const webPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Get the Bloom apps",
  url: `${SITE_URL}${APP_PAGE_PATH}`,
  description:
    "What the Bloom Haven patient app and the Bloom Partner app do, and which stores they are on.",
  isPartOf: { "@type": "WebSite", name: "Bloom Haven Health", url: SITE_URL },
};

/**
 * Built from the same `getAppFaqItems()` call the visible accordion uses, so the
 * markup and the page can never disagree.
 */
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: getAppFaqItems().map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

/* ──────────────────────────────────────────────────────────── Page */

export default function GetTheAppPage() {
  return (
    <div className="overflow-hidden">
      <AppPageViewBeacon />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* 01 — App hero: the two-product distinction, and the route into the page */}
      <AppHero />

      {/* 02 — Choose your Bloom experience */}
      <section className="section" id="choose" aria-labelledby="choose-heading">
        <div className="container-page space-y-stack">
          <div className="max-w-[var(--container-prose)] space-y-snug">
            <h2 id="choose-heading" className="font-display text-h2 font-bold text-text-primary">
              Which app is yours?
            </h2>
            <p className="text-body-lg text-text-secondary">
              They come from the same organisation and look similar in a list of
              apps, so start here. Picking the wrong one is the most common way
              people get stuck.
            </p>
          </div>
          <AppSelector />
        </div>
      </section>

      {/* 03 — Patient app */}
      <PatientAppSection origin={SITE_URL} />

      {/* 04 — Partner app */}
      <PartnerAppSection origin={SITE_URL} />

      {/* 05 — Privacy & permissions */}
      <AppPrivacySection />

      {/* 06 — FAQ */}
      <section className="section surface-muted" aria-labelledby="app-faq-heading">
        <div className="container-page space-y-stack">
          <div className="max-w-[var(--container-prose)] space-y-snug">
            <h2 id="app-faq-heading" className="font-display text-h2 font-bold text-text-primary">
              Questions people actually ask before installing
            </h2>
            <p className="text-body-lg text-text-secondary">
              Answers only where we have them. When something depends on a store
              listing that does not exist yet, we say that instead of guessing.
            </p>
          </div>
          <AppFAQ />
        </div>
      </section>

      {/* 07 — Final CTA. Patient-facing by default (the majority of visitors),
          with the professional route one honest sentence away (§24). */}
      <AppCTA
        app="patient"
        placement="get-the-app-final"
        surface="inverse"
        title="Start with the app that is for you"
        description="Bloom Haven keeps your appointments, consultations, prescriptions and results together — and it is free to download when it reaches your store."
      >
        <p className="max-w-xs text-body-sm text-text-on-brand/80">
          A clinician, pharmacy or laboratory?{" "}
          <Link
            href="/get-the-app#partner-app"
            className="font-semibold text-text-on-brand underline underline-offset-4"
          >
            Bloom Partner is the app you want
          </Link>
          .
        </p>
      </AppCTA>
    </div>
  );
}
