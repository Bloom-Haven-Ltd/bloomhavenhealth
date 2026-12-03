/**
 * /contact — the site's one verified way to reach a human.
 *
 * Server Component: the only JavaScript on the page is the form itself and the
 * page-view beacon, both isolated client leaves. That is deliberate — a visitor
 * looking for help should get the help text, the emergency guidance and the
 * channel list in the first HTML response, not after a hydration pass.
 *
 * Section order follows the Phase 8 brief's information architecture (§6) with
 * one amendment of our own: the emergency notice sits *above* the form. The brief
 * put crisis guidance at the foot of the page; a person in immediate danger should
 * not have to scroll past a message box to find out that this form is not the way
 * to get help (§32).
 *
 *   01 Hero — what this page is for, and the three routes into it (§5)
 *   02 Emergency notice — verified numbers only, from `@/content/contact`
 *   03 Choose your route — general / app support / partnership
 *   04 Verified channels — rendered only when an operator configured one (§7)
 *   05 The form — the channel that demonstrably reaches the team
 *   06 What happens to your message — data kept, data not kept (§38, §72)
 *   07 Quick answer first (§61) and the app route (§62)
 *
 * Structured data: `WebPage` and `BreadcrumbList` only. No `ContactPage` schema
 * carrying an email or telephone: §47 allows structured data only for what is
 * true, and the addresses this site used to publish were proven unable to receive
 * mail (see `src/content/contact.ts`). When a verified address is configured, the
 * channel appears on the page — and could then appear in the schema too.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AppLink, ExternalLink } from "@/components/ui/Link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ContactForm } from "@/components/forms/ContactForm";
import { ContactPageBeacon } from "@/components/contact/ContactPageBeacon";
import { EmergencyNotice } from "@/components/contact/EmergencyNotice";
import {
  DATA_COLLECTED,
  getAvailableContactChannels,
  MESSAGE_GUIDANCE,
  PARTNER_INQUIRY_PATH,
  RESPONSE_EXPECTATION,
} from "@/content/contact";
import { SITE_URL } from "@/lib/site";

/* ──────────────────────────────────────────────────────────── SEO */

const CANONICAL = "/contact";

export const metadata: Metadata = {
  title: "Contact Bloom Haven Health",
  description:
    "Send Bloom Haven Health a message about our services, the apps, feedback or a partnership. A person on the team reads what you send. Urgent danger is not what this form is for — the page says where to take that.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Contact Bloom Haven Health",
    description:
      "Questions about Bloom Haven, the apps, or working with us? This is the channel that reaches the team.",
    url: `${SITE_URL}${CANONICAL}`,
  },
};

/* ───────────────────────────────────────────────── Structured data */

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Contact", item: `${SITE_URL}${CANONICAL}` },
  ],
};

const webPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Contact Bloom Haven Health",
  url: `${SITE_URL}${CANONICAL}`,
  description:
    "How to send a message to the Bloom Haven Health team, and where to go if you need help right now.",
  isPartOf: { "@type": "WebSite", name: "Bloom Haven Health", url: SITE_URL },
};

/* ──────────────────────────────────────────────────── Page content */

/**
 * The three audiences the brief asks for (§5), each with the destination that is
 * actually correct for them. Nothing here invents a department: "App support" is
 * the app because the app has its own support surface, and "Partnership" is the
 * partners page because that enquiry is a different record type in the inbox.
 */
const AUDIENCE_ROUTES = [
  {
    id: "general",
    title: "A question about Bloom Haven",
    body: "How the service works, what we do, something unclear on this site, or feedback you would rather tell us than keep to yourself.",
    action: { label: "Use the form below", href: "#contact-form", scroll: true },
  },
  {
    id: "app",
    title: "Something about the apps",
    body: "Sign-in, a feature you cannot find, or an appointment you need to change. Booking, records and results live in the app — this form cannot see them, and it is not monitored as a support queue.",
    action: { label: "Get the app", href: "/get-the-app", scroll: false },
  },
  {
    id: "partnership",
    title: "Working with us",
    body: "Clinics, pharmacies, laboratories, schools, employers and organisations. The partnership enquiry asks different questions and lands in a different part of our inbox.",
    action: { label: "Partner with Bloom", href: PARTNER_INQUIRY_PATH, scroll: false },
  },
] as const;

export default function ContactPage() {
  const channels = getAvailableContactChannels();

  return (
    <div className="overflow-hidden">
      <ContactPageBeacon />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />

      {/* 01 — Hero */}
      <section className="section surface-brand" aria-labelledby="contact-heading">
        <div className="container-page">
          <div className="mx-auto max-w-[var(--container-narrow)] space-y-snug text-center">
            <p className="eyebrow">Contact</p>
            <h1
              id="contact-heading"
              className="font-display text-display font-bold tracking-tight text-balance text-text-primary"
            >
              We&apos;re here to help.
            </h1>
            <p className="text-body-lg leading-relaxed text-text-secondary">
              Have a question about Bloom Haven Health, our services, partnerships, or the Bloom
              apps? Send us a message and we&apos;ll direct your request to the right person.
            </p>
            <div className="mt-stack flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <a href="#contact-form">Send us a message</a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/faq">Explore FAQs</Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link href="/get-the-app">Get the app</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — Emergency guidance, above the form on purpose (§32) */}
      <EmergencyNotice />

      {/* 03 — Choose the route that matches the question (§5) */}
      <section className="section-tight bg-background" aria-labelledby="routes-heading">
        <div className="container-page space-y-stack">
          <SectionHeading
            as="h2"
            titleId="routes-heading"
            title="What are you writing about?"
            description="Picking the right route is the difference between an answer in a day and an answer when we next open that folder."
          />

          {/* Grouped with dividers rather than three identical cards: these are
              three exits, not three features, and a card grid would sell them. */}
          <ul role="list" className="divide-y divide-border border-y border-border">
            {AUDIENCE_ROUTES.map((route) => (
              <li key={route.id} className="py-6 sm:py-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                  <div className="max-w-[var(--container-prose)]">
                    <h3 className="font-display text-body-lg font-bold text-text-primary">
                      {route.title}
                    </h3>
                    <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                      {route.body}
                    </p>
                  </div>
                  <div className="shrink-0">
                    {route.action.scroll ? (
                      <Button asChild variant="outline" size="sm">
                        <a href={route.action.href}>{route.action.label}</a>
                      </Button>
                    ) : (
                      <Button asChild variant="outline" size="sm">
                        <Link href={route.action.href}>{route.action.label}</Link>
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 — Verified channels (§7). Renders only what an operator has confirmed;
          an unset variable renders nothing rather than a guess. */}
      {channels.length > 1 ? (
        <section className="section-tight bg-background-muted" aria-labelledby="channels-heading">
          <div className="container-page space-y-stack">
            <SectionHeading
              as="h2"
              titleId="channels-heading"
              title="Other ways to reach us"
              description="Every channel listed here has been checked. We would rather show you one working route than four plausible ones."
            />
            <ul role="list" className="grid gap-card sm:grid-cols-2">
              {channels.map((channel) => (
                <li key={channel.kind}>
                  <Card variant="quiet" className="h-full">
                    <h3 className="font-bold text-body-lg text-text-primary">{channel.label}</h3>
                    <p className="mt-2 text-body-sm text-text-secondary">{channel.description}</p>
                    {channel.kind === "email" && channel.href ? (
                      <a
                        href={channel.href}
                        className="mt-4 inline-block font-semibold text-text-brand underline underline-offset-4"
                      >
                        {channel.label}
                      </a>
                    ) : (
                      <AppLink variant="cta" href={channel.href ?? "#contact-form"}>
                        Go to the form
                      </AppLink>
                    )}
                  </Card>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* 05 + 06 — The form, and what it does with what you type */}
      <section className="section-tight bg-background" aria-labelledby="contact-form-heading">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-block lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
            <div id="contact-form" className="order-2 scroll-mt-24 lg:order-1">
              <Card variant="elevated" className="p-6 sm:p-8 md:p-10">
                <h2 id="contact-form-heading" className="font-display text-h4 font-bold">
                  Send us a message
                </h2>
                <p className="mt-2 max-w-[var(--container-prose)] text-body-sm text-text-secondary">
                  {RESPONSE_EXPECTATION.note}
                </p>
                <div className="mt-6">
                  <ContactForm />
                </div>
              </Card>
            </div>

            <aside className="order-1 space-y-6 lg:order-2" aria-label="Before you write">
              <div>
                <h3 className="font-display text-body-lg font-bold text-text-primary">
                  {RESPONSE_EXPECTATION.headline}
                </h3>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  There is no reply-time promise on this page because nobody has written one down.
                  What we can say is that a person reads it, and the address you give is the address
                  we answer to.
                </p>
              </div>

              <div className="rounded-xl border border-warning/30 bg-warning-soft p-5">
                <h3 className="font-bold text-body-sm text-text-primary">
                  Please keep health details out of this form
                </h3>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  {MESSAGE_GUIDANCE.avoid}
                </p>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  {MESSAGE_GUIDANCE.instead}
                </p>
              </div>

              <div>
                <h3 className="font-bold text-body-sm text-text-primary">
                  {DATA_COLLECTED.intro}
                </h3>
                <ul role="list" className="mt-2 list-disc space-y-1 pl-5 text-body-sm text-text-secondary">
                  {DATA_COLLECTED.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-3 text-body-sm text-text-muted">{DATA_COLLECTED.excludes[0]}</p>
                <p className="mt-1 text-body-sm text-text-muted">{DATA_COLLECTED.excludes[1]}</p>
                <AppLink variant="cta" href={DATA_COLLECTED.policyHref}>
                  Read the privacy notice
                </AppLink>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 07 — The two journeys the brief asks for: a faster answer (§61) and the
          app route, which this form does not replace (§62). */}
      <section className="section-tight bg-background-muted" aria-labelledby="next-steps-heading">
        <div className="container-page space-y-stack">
          <h2 id="next-steps-heading" className="sr-only">
            Next steps
          </h2>
          <div className="grid gap-card md:grid-cols-2">
            <Card variant="outlined" className="flex flex-col justify-between gap-6 p-6 sm:p-8">
              <div>
                <h3 className="font-display text-h4 font-bold text-text-primary">
                  Looking for a quick answer?
                </h3>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  Most of what people write to us is already answered on the FAQ page — what the app
                  is for, what we keep, how payments work. Reading it first is usually faster than
                  waiting for a reply.
                </p>
              </div>
              <Button asChild variant="primary">
                <Link href="/faq">Check the FAQs</Link>
              </Button>
            </Card>

            <Card variant="outlined" className="flex flex-col justify-between gap-6 p-6 sm:p-8">
              <div>
                <h3 className="font-display text-h4 font-bold text-text-primary">
                  Ready to access Bloom?
                </h3>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  A message here cannot book, prescribe or report. Care happens in the app, and this
                  page tells you honestly which platforms it has reached so far.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="primary">
                  <Link href="/get-the-app">Get the Bloom app</Link>
                </Button>
                <ExternalLink
                  href="https://www.befrienders.org/"
                  variant="inline"
                  className="self-center"
                >
                  Helpline directory
                </ExternalLink>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
