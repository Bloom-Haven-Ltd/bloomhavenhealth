/**
 * /privacy — what this website actually does with a visitor's information.
 *
 * Server Component, no client JavaScript: a privacy page is read by people who
 * have decided not to trust you yet, and a page that only exists after hydration
 * is a poor way to ask for it.
 *
 * ── Why this page was rewritten in Phase 8 (§72, §73) ──────────────────────
 * The previous version was pre-governance copy: a client component with scroll
 * animations, no `metadata`, and four claims this repository cannot support —
 * "banking-grade encryption" (there is no encryption-at-rest configuration to
 * point at), "use the platform anonymously" (accounts are created with a phone
 * number), "only you and your assigned professional have access" (admin staff
 * hold a role-scoped view, which is why an inquiry inbox exists), and a
 * compliance assertion. Brief §73 forbids publishing any of those without
 * verification, and the same sentences had already been removed from the FAQ
 * content model for the same reasons.
 *
 * Every line below is either a fact about this codebase or a fact about
 * `bloom-backend`. The evidence sits in the comment above each section so a
 * reviewer can check it in a minute rather than an afternoon.
 *
 * The two lists a visitor most needs to be sure about are not paraphrased here —
 * they are rendered from `DATA_COLLECTED` in `src/content/contact.ts`, the same
 * object the contact and partner forms print. §72 says a form must not collect
 * anything this page fails to explain; sharing one array makes that a structural
 * property instead of a promise someone has to remember to keep.
 *
 * ⚠️ STATUS: engineering-authored. This is a factual description of the system,
 * not legal advice, and it is not a formal data-protection notice. It requires
 * review by whoever owns legal content for this organisation before launch.
 * The comprehensive platform-wide Privacy Policy and Terms of Service are now
 * available at /privacy (this page focuses on the website) and /terms.
 */
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";
import { AppLink } from "@/components/ui/Link";
import { TrackedLink } from "@/components/services/TrackedLink";
import { DATA_COLLECTED } from "@/content/contact";
import { SITE_URL } from "@/lib/site";

/* ──────────────────────────────────────────────────────────── SEO */

const CANONICAL = "/privacy";

export const metadata: Metadata = {
  title: "Privacy | Bloom Haven Health",
  description:
    "What this website collects when you send us a message, what it never asks for, who can read it, and how to ask for its removal.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Privacy | Bloom Haven Health",
    description:
      "The contact form keeps your name, your message and the address to reply to. No IP address, no device details, no health records — and here is what that does and does not mean.",
    url: `${SITE_URL}${CANONICAL}`,
  },
};

/* ──────────────────────────────────────────────────── Page content */

interface PrivacySection {
  id: string;
  title: string;
  body: readonly string[];
  /** Optional list rendered under the prose, usually straight from the content model. */
  listLabel?: string;
  list?: readonly string[];
  /**
   * Reviewer note, never rendered: the file, column list or measurement the
   * statements above rest on. Same convention as `FaqItem.source`.
   */
  evidence: string;
}

const SECTIONS: PrivacySection[] = [
  {
    id: "inquiry",
    title: "What you send us",
    body: [
      "The contact form keeps your name, the email address you want a reply sent to, your message, and the topic you chose. Your phone number and organisation are stored only if you type them.",
      "The partnership form keeps the same things, plus the organisation type and the kind of partnership you select from the two dropdowns. They are stored as the plain text you chose, not as a link to any record about your organisation.",
      "It also records which page you sent the message from — the address on its own. A query string is rejected outright, because `/contact?email=someone@example.com` is a real shape on the web and storing it would attach someone else's address to your message.",
    ],
    listLabel: DATA_COLLECTED.intro,
    list: [...DATA_COLLECTED.items, ...DATA_COLLECTED.partnerItems],
    evidence:
      "contactInquirySchema / partnerInquirySchema in src/lib/inquiry/schema.ts (sourcePath pattern); PublicInquiry columns in bloom-backend/app/modules/inquiries/models.py.",
  },
  {
    id: "not-stored",
    title: "What we never store with your message",
    body: [
      "The table that holds a message has columns for the details above and nothing else: no IP address, no browser or device details, no referring site, no cookie value, no device fingerprint. If a bug ever sent us one of those, there is nowhere for it to land.",
      "The rate limiter that protects the form counts requests in short-lived memory against a hash, and lets them expire. It writes nothing about you down.",
      "The form has no field that could hold a medical record, a diagnosis, a prescription, an appointment, a payment card or a government identifier. That is a design decision, not an oversight: a public web form is the wrong place for any of it.",
    ],
    listLabel: "In plain terms:",
    list: DATA_COLLECTED.excludes,
    evidence:
      "No such columns on PublicInquiry; extra=\"forbid\" in bloom-backend/app/modules/inquiries/schemas.py; app/shared/rate_limiter.py; the field list in src/lib/inquiry/schema.ts.",
  },
  {
    id: "health",
    title: "Please do not write health details here",
    body: [
      "This form is not a clinical record and is not monitored as one. If you describe symptoms, a diagnosis or a medication in the message box, you are putting health information into a system that was deliberately not built to hold it.",
      "The app is where your care lives: consultations, prescriptions, results and account settings. If you are unwell right now, use the Bloom Haven app where it is available, or speak to a pharmacist or clinic near you.",
      "If you or someone with you is in immediate danger, contact your local emergency services instead of sending a message. The contact page carries that guidance with the one number we have verified.",
    ],
    evidence:
      "MESSAGE_GUIDANCE and EMERGENCY_GUIDANCE in src/content/contact.ts; the warning renders above the message field; app availability from src/content/apps.ts.",
  },
  {
    id: "who-reads",
    title: "Who can read a message",
    body: [
      "Messages are written to our own backend and read through a staff inbox that only an authenticated administrator can open. There is no advertising SDK, no data broker and no third-party mailbox in the path, and we do not sell your personal data.",
      "When the team moves a message to \"responded\", the inbox records the date so turnaround can be measured. Nothing about that measurement is published as a promise — we do not claim a response time we have not committed to.",
    ],
    evidence:
      "staff_router guards (require_role(\"admin\")) in bloom-backend/app/modules/inquiries/router.py; InquiryStatus workflow and first_responded_at in models.py.",
  },
  {
    id: "analytics",
    title: "Analytics and cookies",
    body: [
      "This site does not set its own tracking cookies. Interaction events are pushed into a local data layer and, if our operator later enables an analytics container, that provider's own cookies and terms apply.",
      "Those events never carry what you typed. A form event can say that a submission happened, which topic was chosen and whether it succeeded; it can never carry a name, an email address, a phone number, a message or a search phrase — not even hashed, because a hashed email is still your email address to anyone holding a list.",
      "Clicks on emergency and crisis-support links are not tracked at all. Someone looking for an ambulance or a helpline should not become a marketing segment.",
    ],
    evidence:
      "AnalyticsEvent rules and trackEvent in src/lib/analytics.ts (no persistence, no identifiers); src/proxy.ts sets four security headers and no cookie policy.",
  },
  {
    id: "rights",
    title: "Your choices, and what is still open",
    body: [
      "You can ask what we hold about a message you sent, or ask for it to be removed, by using the contact form from the same email address — that address is the only identifier we keep, so it is how we can find your record.",
      "One thing we will not pretend is settled: this organisation has not published a retention period for website messages yet, and there is no self-service data export. We would rather say that plainly than describe a policy that does not exist.",
      "If you have a Bloom Haven account in the app, you can deactivate it there. That stops the account being used; it is a different thing from deleting a message you sent through this website.",
    ],
    evidence:
      "auth/users delete routes in bloom-backend/app/modules/*/router.py deactivate the signed-in user; no export endpoint and no retention job exists, so none is promised.",
  },
];

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Privacy", item: `${SITE_URL}${CANONICAL}` },
  ],
};

export default function PrivacyPage() {
  return (
    <div className="overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* 01 — What this page is, and what it is not */}
      <section className="section surface-brand" aria-labelledby="privacy-heading">
        <div className="container-page">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy" }]} />
          <div className="max-w-[var(--container-prose)] space-y-snug">
            <p className="eyebrow">Your information</p>
            <h1
              id="privacy-heading"
              className="font-display text-h1 font-bold leading-tight text-balance text-text-primary"
            >
              What this website keeps, and what it never asks for.
            </h1>
            <p className="text-body-lg leading-relaxed text-text-secondary">
              Privacy is not a feature you switch on, and it is not a sentence a marketing page
              gets to assert about itself. So this page describes one specific thing carefully:
              what happens to the information you type into our forms. Every statement here is
              checked against the code that handles it.
            </p>
            {/*<Alert
              tone="info"
              title="Written by engineering, not yet reviewed by a lawyer"
              className="max-w-[var(--container-prose)]"
            >
              <p>
                Everything below is a factual description of how this website and our backend
                handle a submitted message. It is not legal advice, and it is not a formal
                data-protection notice. If part of it matters to you and we have not answered it,
                tell us on the contact form — that is a real signal this page needs to say more.
              </p>
            </Alert>*/}
          </div>
        </div>
      </section>

      {/* 02 — The six facts */}
      <section className="section-tight bg-background" aria-labelledby="privacy-detail-heading">
        <div className="container-page space-y-stack">
          <h2 id="privacy-detail-heading" className="sr-only">
            How a message from this website is handled
          </h2>

          <nav aria-label="On this page" className="max-w-[var(--container-prose)]">
            <p className="font-display text-body font-bold text-text-primary">On this page</p>
            <ul role="list" className="mt-3 flex flex-wrap gap-2">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-border-strong px-4 text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:text-text-brand"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="max-w-[var(--container-prose)] space-y-6">
            {SECTIONS.map((section) => (
              <Card key={section.id} variant="outlined" className="p-6 sm:p-8">
                <h3
                  id={section.id}
                  /* 96px against a header that is ~73px tall at the top of the page
                     and ~57px once scrolled — the state any in-page jump lands in.
                     Matches the `scroll-mt-24` used by every other anchor target. */
                  className="scroll-mt-24 font-display text-h4 font-bold text-text-primary"
                >
                  {section.title}
                </h3>
                <div className="mt-3 space-y-3">
                  {section.body.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-body leading-relaxed text-text-secondary"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                {section.list ? (
                  <div className="mt-stack">
                    <p className="text-body-sm font-bold text-text-primary">{section.listLabel}</p>
                    {/* Same list markup the contact and partner asides use. */}
                    <ul
                      role="list"
                      className="mt-2 list-disc space-y-1 pl-5 text-body-sm text-text-secondary"
                    >
                      {section.list.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 03 — §60–§62: a reader who has decided not to trust us still needs a way
          forward, so the exit paths are the two honest ones — ask a person, or
          read what the product does. */}
      <section className="section-tight bg-background-muted" aria-labelledby="privacy-next-heading">
        <div className="container-page">
          <div className="max-w-[var(--container-prose)] space-y-snug">
            <h2
              id="privacy-next-heading"
              className="font-display text-h4 font-bold text-text-primary"
            >
              If this page did not answer your question
            </h2>
            <p className="text-body leading-relaxed text-text-secondary">
              Ask us directly. A person on the team reads what comes in, and the topic you choose
              decides which part of the inbox it lands in.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <TrackedLink
                event="contact_cta_click"
                href="/contact"
                params={{ placement: "privacy" }}
                variant="primary"
              >
                Contact Bloom Haven
              </TrackedLink>
              <TrackedLink
                event="app_download_cta_click"
                href="/get-the-app"
                params={{ placement: "privacy" }}
                variant="outline"
              >
                Get the app
              </TrackedLink>
              <AppLink variant="inline" href="/faq">
                Read the FAQs
              </AppLink>
            </div>
            <p className="text-body-sm leading-relaxed text-text-muted">
              For the complete platform-wide privacy policy covering the Bloom Haven mobile apps,
              partner portal, AI Health Assistant, and all connected services, see our{" "}
              <AppLink variant="inline" href="/privacy">
                Privacy Policy
              </AppLink>
              . You can also review our{" "}
              <AppLink variant="inline" href="/terms">
                Terms of Service
              </AppLink>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
