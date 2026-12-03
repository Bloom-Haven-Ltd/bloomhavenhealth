/**
 * `/waitlist` — the app-launch waitlist page.
 *
 * A Server Component, like every other content route on this site: the page is
 * statically prerendered, and the only dynamic thing about it is the form,
 * which is a client island posting to our own `POST /api/waitlist`.
 *
 * Copy discipline (see `docs/ABOUT_AND_TRUST.md` and the Verified Content
 * policy): there is no launch date, no counter of "people already waiting",
 * and no scarcity theatre, because none of that is verified. What the page
 * does state is mechanically true — what is stored, what it is used for, and
 * where to go if someone actually needs to talk to a person today (the
 * contact route, not this form).
 */
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WaitlistForm } from "@/components/forms/WaitlistForm";
import { WaitlistPageBeacon } from "@/components/waitlist/WaitlistPageBeacon";
import { WAITLIST_COPY } from "@/content/waitlist";
import { SITE_URL } from "@/lib/site";
import { HiArrowRight } from "react-icons/hi2";

/* ──────────────────────────────────────────────────────────── SEO */

const CANONICAL = "/waitlist";

export const metadata: Metadata = {
  title: "Join the Waitlist | Bloom Haven Health",
  description:
    "Be emailed when the Bloom Haven patient app and the Bloom Partner app reach the App Store and Google Play. Name, email and nothing else about you — there is nowhere on this form to write a health detail.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Join the Bloom Haven waitlist",
    description:
      "The apps are finishing their path to the stores. Leave your email and we will tell you when there is something to download.",
    url: `${SITE_URL}${CANONICAL}`,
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
      name: "Waitlist",
      item: `${SITE_URL}${CANONICAL}`,
    },
  ],
};

/* ─────────────────────────────────────────────────── Transparency */

const STORED = [
  "Your name and email address — so we know who to tell, and can say hello.",
  "Your phone number, only if you chose to add one.",
  "Which app you picked, if you picked one, and the page you signed up from.",
] as const;

const NOT_STORED = [
  "Your IP address, device details or browsing history.",
  "Anything about your health — the form has no message box, on purpose.",
  "A duplicate row if you join twice: one address is one place on the list.",
] as const;

/* ──────────────────────────────────────────────────────────── Page */

export default function WaitlistPage() {
  return (
    <div className="overflow-hidden">
      <WaitlistPageBeacon />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* 01 — Promise + form, deliberately in one screen. A waitlist page that
          makes people scroll for the field is a landing page; this one is a
          door. */}
      <section className="section surface-brand" aria-labelledby="waitlist-heading">
        <div className="container-page">
          <div className="mx-auto max-w-[var(--container-narrow)] space-y-snug text-center">
            <p className="eyebrow">{WAITLIST_COPY.eyebrow}</p>
            <h1
              id="waitlist-heading"
              className="font-display text-display font-bold tracking-tight text-balance text-text-primary"
            >
              {WAITLIST_COPY.heading}
            </h1>
            <p className="text-body-lg leading-relaxed text-text-secondary">
              {WAITLIST_COPY.description}
            </p>
          </div>

          <div id="waitlist-form" className="mx-auto mt-section max-w-[var(--container-prose)]">
            <WaitlistForm describedBy="waitlist-heading" />
          </div>
        </div>
      </section>

      {/* 02 — What the row holds. Say it plainly rather than linking to a
          privacy policy and hoping: this is the page where a person decides
          whether their email is worth the trade. */}
      <section className="section-tight bg-background" aria-labelledby="waitlist-data-heading">
        <div className="container-page space-y-stack">
          <SectionHeading
            as="h2"
            titleId="waitlist-data-heading"
            title="What your signup actually is"
            description="One row in a list. Here is everything that row contains — and everything it does not."
          />

          <div className="grid gap-block md:grid-cols-2">
            <div className="rounded-card border border-border bg-surface p-6">
              <h3 className="font-display text-body-lg font-bold text-text-primary">
                Stored
              </h3>
              <ul className="mt-stack list-disc space-y-3 pl-5 text-body text-text-secondary marker:text-text-brand">
                {STORED.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-card border border-border bg-surface p-6">
              <h3 className="font-display text-body-lg font-bold text-text-primary">
                Never stored
              </h3>
              <ul className="mt-stack list-disc space-y-3 pl-5 text-body text-text-secondary marker:text-text-brand">
                {NOT_STORED.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* The honest exit: someone with a real question today should not
              wait for a launch they did not ask about. */}
          <p className="text-body-sm text-text-secondary">
            Not here for the waitlist?{" "}
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 font-semibold text-text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Send the team a message
              <HiArrowRight aria-hidden className="size-4" />
            </Link>
            , or read about{" "}
            <Link
              href="/get-the-app"
              className="inline-flex items-center gap-1.5 font-semibold text-text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              what the apps will do
              <HiArrowRight aria-hidden className="size-4" />
            </Link>
            .
          </p>
        </div>
      </section>

      {/* 03 — One last nudge for anyone who scrolled past the form. */}
      <section className="section-tight bg-background" aria-label="Join the waitlist">
        <div className="container-page text-center">
          <Button asChild size="lg">
            <a href="#waitlist-form">
              {WAITLIST_COPY.submit}
              <HiArrowRight aria-hidden className="size-4" />
            </a>
          </Button>
        </div>
      </section>
    </div>
  );
}
