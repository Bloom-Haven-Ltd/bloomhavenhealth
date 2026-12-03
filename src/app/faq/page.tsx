/**
 * /faq — the answers this site can actually stand behind.
 *
 * Server Component. Every question and answer is in the first HTML response:
 * `/faq` is a help surface, and a help page that only exists after hydration
 * fails the two readers most likely to need it — a crawler indexing the answers
 * and a person on a slow connection with JavaScript blocked. Interactivity is
 * confined to `FaqExplorer`, a client leaf that filters the already-rendered
 * list (see the notes there for why it reads the URL instead of the router).
 *
 * Section order follows the Phase 8 brief's FAQ information architecture
 * (§27–§31), then the outward links the brief asks for: §60 "ask a human" sits
 * directly under the answers, because that is the moment a reader has run out
 * of FAQs.
 *
 *   01 Hero — what is answered here, and the size of it
 *   02 Explorer — search, topic filter, accordion, empty state (§28–§31, §64)
 *   03 Where to read further — the pages that hold the detail (§61)
 *   04 Ask a human — the contact route, plus the app route (§60, §62)
 *
 * Structured data: `FAQPage` is generated from the same `FAQ_ITEMS` array the
 * page renders, via `getFaqJsonLd()`, so a search engine can never be told an
 * answer the page does not show (§41–§43). `source` — the evidence field that
 * governs this content — stays on the server and is never serialized to the
 * browser.
 */
import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { AppLink } from "@/components/ui/Link";
import { TrackedLink } from "@/components/services/TrackedLink";
import { FaqExplorer } from "@/components/faq/FaqExplorer";
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  FAQ_PAGE_PATH,
  getFaqCategoryCounts,
  getFaqJsonLd,
  toSearchableFaqItems,
} from "@/content/faq";
import { SITE_URL } from "@/lib/site";

/* ──────────────────────────────────────────────────────────── SEO */

const CANONICAL = FAQ_PAGE_PATH;

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Bloom Haven Health",
  description:
    "Answers about Bloom Haven, the app, appointments, prescriptions, payments, privacy and working with us — each one written from what the product actually does today.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Frequently Asked Questions | Bloom Haven Health",
    description:
      "What Bloom Haven does, what the app is for, and what happens to your data — plain answers, no marketing.",
    url: `${SITE_URL}${CANONICAL}`,
  },
};

/* ───────────────────────────────────────────────── Structured data */

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "FAQ", item: `${SITE_URL}${CANONICAL}` },
  ],
};

const faqSchema = getFaqJsonLd(SITE_URL);

/* ──────────────────────────────────────────────────── Page content */

/**
 * Where a reader goes next, per §61: the FAQ answers the summary; these pages
 * hold the detail. Routes only — no restated claims here, because a second copy
 * of a fact is a second copy that can go out of date.
 */
const FURTHER_READING = [
  {
    href: "/services",
    label: "What Bloom Haven does",
    body: "The service pages describe each care pathway, what it costs to start and who provides it.",
  },
  {
    href: "/resources",
    label: "Health education library",
    body: "Free, plain-language reading on sexual, reproductive and mental health. No account needed.",
  },
  {
    href: "/privacy",
    label: "Privacy notice",
    body: "The longer version of the answers in the Privacy section above, including what we do not collect.",
  },
  {
    href: "/partners",
    label: "Working with us",
    body: "Clinics, pharmacies, laboratories and organisations — including the partnership enquiry form.",
  },
] as const;

export default function FaqPage() {
  const counts = getFaqCategoryCounts();

  return (
    <div className="overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* 01 — Hero */}
      <section className="section surface-brand" aria-labelledby="faq-heading">
        <div className="container-page">
          <div className="mx-auto max-w-[var(--container-narrow)] space-y-snug text-center">
            <p className="eyebrow">FAQ</p>
            <h1
              id="faq-heading"
              className="font-display text-display font-bold tracking-tight text-balance text-text-primary"
            >
              Questions people actually ask.
            </h1>
            <p className="text-body-lg leading-relaxed text-text-secondary">
              {FAQ_ITEMS.length} answers about how Bloom Haven works — what the app is for, what
              happens to your data, how payment and refunds run, and how providers join. If yours is
              not here, the page says where to take it rather than guessing.
            </p>
          </div>
        </div>
      </section>

      {/* 02 — Search, filter and the answers themselves */}
      <section className="section-tight bg-background" aria-labelledby="faq-answers-heading">
        <div className="container-page">
          <h2 id="faq-answers-heading" className="sr-only">
            All questions and answers
          </h2>
          <div className="mx-auto max-w-[var(--container-wide)]">
            <FaqExplorer
              items={toSearchableFaqItems()}
              categories={FAQ_CATEGORIES}
              counts={counts}
              total={FAQ_ITEMS.length}
            />
          </div>
        </div>
      </section>

      {/* 03 — The pages that carry the detail (§61) */}
      <section className="section-tight bg-background-muted" aria-labelledby="faq-further-heading">
        <div className="container-page space-y-stack">
          <div className="max-w-[var(--container-prose)] space-y-snug">
            <h2 id="faq-further-heading" className="font-display text-h2 font-bold text-text-primary">
              Where to read further
            </h2>
            <p className="text-body-lg text-text-secondary">
              A FAQ answer is a summary by design. These are the pages that hold the detail, so the
              version of truth stays in one place.
            </p>
          </div>
          <ul role="list" className="divide-y divide-border border-y border-border">
            {FURTHER_READING.map((entry) => (
              <li key={entry.href} className="py-5 sm:py-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                  <div className="max-w-[var(--container-prose)]">
                    <h3 className="font-display text-body-lg font-bold text-text-primary">
                      {entry.label}
                    </h3>
                    <p className="mt-1 text-body-sm leading-relaxed text-text-secondary">
                      {entry.body}
                    </p>
                  </div>
                  <AppLink variant="cta" href={entry.href} className="shrink-0 self-center">
                    Open
                  </AppLink>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 — §60: the end of a FAQ session is either a human or the app. */}
      <section className="section-tight bg-background" aria-labelledby="faq-contact-heading">
        <div className="container-page">
          <div className="grid gap-card md:grid-cols-2">
            <Card variant="outlined" className="flex flex-col justify-between gap-6 p-6 sm:p-8">
              <div>
                <h2 id="faq-contact-heading" className="font-display text-h4 font-bold text-text-primary">
                  Still stuck? Ask a person
                </h2>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  The contact form reaches the Bloom Haven team, and the topic you choose decides
                  which part of our inbox it lands in. It cannot book, prescribe or report — those
                  happen in the app — but it does reach somebody who reads it.
                </p>
              </div>
              <TrackedLink
                event="contact_cta_click"
                href="/contact"
                params={{ placement: "faq" }}
                variant="primary"
              >
                Contact Bloom Haven
              </TrackedLink>
            </Card>

            <Card variant="outlined" className="flex flex-col justify-between gap-6 p-6 sm:p-8">
              <div>
                <h2 className="font-display text-h4 font-bold text-text-primary">
                  Looking for something in the app?
                </h2>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  Appointments, prescriptions, lab results and account settings live in the Bloom
                  Haven app, not on this website. The download page says honestly which platforms
                  the app has reached so far.
                </p>
              </div>
              <TrackedLink
                event="app_download_cta_click"
                href="/get-the-app"
                params={{ placement: "faq" }}
                variant="outline"
              >
                Get the app
              </TrackedLink>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
