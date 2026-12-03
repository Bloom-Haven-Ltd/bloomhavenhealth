/**
 * /about — About, Trust & Organizational Credibility.
 *
 * Server Component. All institutional content reads from the governance-aware
 * content model in `src/content/about.ts`. No invented metrics, testimonials,
 * providers, certifications, or outcomes — only verifiable facts.
 *
 * The only client boundary is <TeamCard> (tracked founder links) and
 * <TrackedLink> (CTA analytics). Motion is CSS-only via the design tokens.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TrackedLink } from "@/components/services/TrackedLink";
import { TeamCard } from "@/components/about/TeamCard";
import {
  HiArrowRight,
  HiHeart,
  HiLockClosed,
  HiSparkles,
  HiUserCircle,
  HiBuildingStorefront,
  HiBeaker,
  HiCheck,
  HiXMark,
} from "react-icons/hi2";
import {
  BRAND_NAME,
  MISSION,
  VISION,
  VALUES,
  APPROACH,
  TRUST_POINTS,
  NETWORK_ROLES,
  FOUNDERS,
} from "@/content/about";
import { SITE_URL } from "@/lib/site";

/* ──────────────────────────────────────────────────────────── SEO */

export const metadata: Metadata = {
  title: `About ${BRAND_NAME} | Our Mission, Values & Approach`,
  description:
    "Learn who Bloom Haven Health is, why we exist, what we believe, and how we approach respectful, privacy-conscious healthcare for young adults.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: `About ${BRAND_NAME}`,
    description:
      "Healthcare that puts people first — our story, mission, values, and approach to respectful, private care.",
    url: `${SITE_URL}/about`,
    siteName: BRAND_NAME,
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: `About ${BRAND_NAME}`,
    description:
      "Who we are, why we exist, and how we approach healthcare — in plain terms.",
  },
};

/* ───────────────────────────────────────────────── Structured data */

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "About", item: `${SITE_URL}/about` },
  ],
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: BRAND_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  description:
    "Privacy-conscious digital healthcare platform helping young adults access respectful, judgment-free care.",
  foundingDate: "2024",
  founder: FOUNDERS.map((f) => ({
    "@type": "Person",
    name: f.name,
    jobTitle: f.role,
    sameAs: [f.linkedin],
  })),
  sameAs: [
    "https://facebook.com/bloomhealth",
    "https://instagram.com/bloomhealth",
    "https://linkedin.com/company/bloomhealth",
  ],
};

/* ───────────────────────────────────────────────── Icon lookup */

const NETWORK_ICON: Record<string, typeof HiHeart> = {
  Doctors: HiUserCircle,
  Therapists: HiSparkles,
  Pharmacists: HiBuildingStorefront,
  "Laboratory professionals": HiBeaker,
};

/* ──────────────────────────────────────────────────────────── Page */

export default function AboutPage() {
  return (
    <div className="overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      {/* ─── Hero */}
      <section className="bg-background-muted py-section" aria-labelledby="about-heading">
        <div className="container-page">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
          <div className="max-w-[var(--container-prose)]">
            <p className="eyebrow mb-4">Who we are</p>
            <h1
              id="about-heading"
              className="text-h1 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              Healthcare that puts people first.
            </h1>
            <p className="mt-snug text-body-lg text-text-secondary max-w-prose">
              {BRAND_NAME} is building a more accessible, respectful, and connected
              way for young adults to engage with their health — free from shame,
              stigma, and unnecessary barriers.
            </p>
            <div className="mt-block flex flex-wrap gap-4">
              <TrackedLink
                event="about_services_cta_click"
                href="/services"
                variant="primary"
                params={{ section: "hero", cta_name: "Explore our services" }}
              >
                Explore our services
                <HiArrowRight className="size-4" aria-hidden="true" />
              </TrackedLink>
              <TrackedLink
                event="about_app_download_click"
                href="/get-the-app#patient-app"
                variant="outline"
                params={{ section: "hero", cta_name: "See the Bloom app" }}
              >
                See the Bloom app
              </TrackedLink>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Why Bloom exists */}
      <section className="bg-background py-section" aria-labelledby="why-heading">
        <div className="container-page">
          <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
            <div>
              <p className="eyebrow mb-4">Why Bloom exists</p>
              <h2
                id="why-heading"
                className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
              >
                Care should never feel shameful.
              </h2>
            </div>
            <div className="space-y-stack text-body-lg text-text-secondary leading-relaxed">
              <p>
                Too many young people delay or avoid care — not because help is
                unavailable, but because fear of judgment, shame, and stigma
                feels louder than the problem itself. This is especially true
                for sexual and mental health.
              </p>
              <p>
                The result is preventable: untreated conditions, growing anxiety,
                and unsafe choices that proper, respectful support could have
                avoided. Bloom exists to remove those barriers and make trusted
                care feel as comfortable and private as it should.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── The Bloom story */}
      <section className="bg-background-muted py-section" aria-labelledby="story-heading">
        <div className="container-page">
          <div className="mx-auto max-w-[var(--container-prose)]">
            <p className="eyebrow mb-4">Our story</p>
            <h2
              id="story-heading"
              className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              The seed of an idea.
            </h2>
            <div className="mt-block space-y-6 text-body-lg text-text-secondary leading-relaxed">
              <p>
                {BRAND_NAME} began in 2024 out of a shared frustration. We kept
                watching the people we cared about struggle in silence — not
                because there was no help, but because asking for it felt unsafe.
              </p>
              <p className="border-l-2 border-teal-600 pl-6 font-display text-h4 italic text-ink-900">
                &ldquo;Why shouldn&rsquo;t health support feel as comfortable and private
                as a text to a best friend?&rdquo;
              </p>
              <p>
                So we set out to build a platform that bridges expert medical
                guidance and the human need for empathy — a space where no
                question is too small and no topic is off-limits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Mission & Vision */}
      <section className="bg-background py-section" aria-labelledby="belief-heading">
        <div className="container-page">
          <div className="mx-auto max-w-prose text-center">
            <p className="eyebrow mb-4">What we believe</p>
            <h2
              id="belief-heading"
              className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              Where we&apos;re heading, and why.
            </h2>
          </div>
          <div className="mt-block grid gap-card md:grid-cols-2">
            <div className="rounded-2xl bg-primary p-card text-text-on-brand shadow-card">
              <h3 className="font-display text-h3 font-semibold">Our mission</h3>
              <p className="mt-4 text-body-lg leading-relaxed">{MISSION}</p>
            </div>
            <div className="rounded-2xl border border-ink-100 bg-surface p-card shadow-subtle">
              <h3 className="font-display text-h3 font-semibold text-ink-900">Our vision</h3>
              <p className="mt-4 text-body-lg leading-relaxed text-text-secondary">{VISION}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Values */}
      <section className="bg-background-muted py-section" aria-labelledby="values-heading">
        <div className="container-page">
          <div className="mx-auto max-w-prose text-center">
            <p className="eyebrow mb-4">Our values</p>
            <h2
              id="values-heading"
              className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              The heart of everything we do.
            </h2>
          </div>
          <ul role="list" className="mt-block grid gap-card sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <li
                key={value.name}
                className="flex flex-col rounded-xl border border-ink-100 bg-surface p-card shadow-subtle"
              >
                <span className="mb-4 grid size-11 place-items-center rounded-full bg-teal-50 text-teal-700">
                  <HiHeart className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-h4 font-semibold text-ink-900">{value.name}</h3>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  {value.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── Our approach */}
      <section className="bg-background py-section" aria-labelledby="approach-heading">
        <div className="container-page">
          <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
            <div className="lg:sticky lg:top-32">
              <p className="eyebrow mb-4">How we design</p>
              <h2
                id="approach-heading"
                className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
              >
                Human-centred, on purpose.
              </h2>
              <p className="mt-snug text-body-lg text-text-secondary max-w-prose">
                Bloom is designed to reduce unnecessary complexity between a
                person and the information or care they are looking for.
              </p>
            </div>
            <ul role="list" className="grid gap-card sm:grid-cols-2">
              {APPROACH.map((p) => (
                <li key={p.title} className="rounded-xl border border-ink-100 bg-background-muted p-card">
                  <h3 className="font-semibold text-ink-900">{p.title}</h3>
                  <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ─── Who Bloom serves */}
      <section className="bg-background-muted py-section" aria-labelledby="serve-heading">
        <div className="container-page">
          <div className="mx-auto max-w-[var(--container-prose)]">
            <p className="eyebrow mb-4">Who we serve</p>
            <h2
              id="serve-heading"
              className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              Built for young adults. Open to more.
            </h2>
            <p className="mt-snug text-body-lg text-text-secondary max-w-prose">
              Bloom is designed primarily for young adults navigating their health
              independently for the first time — including people seeking sexual
              health, mental wellness, pharmacy, telehealth, and laboratory
              support, and anyone who wants trustworthy health education.
            </p>
            <p className="mt-4 text-body-sm text-text-muted max-w-prose">
              Who Bloom is designed to serve and who can currently access each
              service are not always the same. Availability varies by service —
              see each service page for what is accessible today.
            </p>
            <Link
              href="/services"
              className="mt-6 inline-flex items-center gap-1.5 text-body-sm font-semibold text-text-brand hover:text-primary-hover"
            >
              Explore our services
              <HiArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Healthcare network */}
      <section className="bg-background py-section" aria-labelledby="network-heading">
        <div className="container-page">
          <div className="mx-auto max-w-prose text-center">
            <p className="eyebrow mb-4">Our care network</p>
            <h2
              id="network-heading"
              className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              Technology connects you to care. People deliver it.
            </h2>
            <p className="mt-snug text-text-secondary">
              Bloom is not a replacement for qualified healthcare professionals.
              Our platform makes it easier to reach the right person for your
              needs — privately and without judgment.
            </p>
          </div>
          <ul role="list" className="mx-auto mt-block grid max-w-4xl gap-card sm:grid-cols-2 lg:grid-cols-4">
            {NETWORK_ROLES.map((r) => {
              const Icon = NETWORK_ICON[r.role] ?? HiHeart;
              return (
                <li key={r.role} className="flex flex-col items-center gap-3 rounded-xl bg-background-muted p-card text-center">
                  <span className="grid size-12 place-items-center rounded-full bg-teal-50 text-teal-700">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="font-semibold text-ink-900">{r.role}</h3>
                  <p className="text-body-sm text-text-secondary">{r.description}</p>
                </li>
              );
            })}
          </ul>
          <div className="mt-block text-center">
            <TrackedLink
              event="about_partner_click"
              href="/partners"
              variant="outline"
              params={{ section: "network", cta_name: "Join as a partner" }}
            >
              Partner with Bloom
            </TrackedLink>
          </div>
        </div>
      </section>

      {/* ─── Trust & privacy */}
      <section className="bg-background-muted py-section" aria-labelledby="trust-heading">
        <div className="container-page">
          <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
            <div>
              <p className="eyebrow mb-4">Trust &amp; transparency</p>
              <h2
                id="trust-heading"
                className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
              >
                Why you can take us at our word.
              </h2>
              <p className="mt-snug text-body-lg text-text-secondary max-w-prose">
                We would rather be honest about what Bloom is than impressive
                about what it might become. Trust is built through clarity, not
                claims.
              </p>
              <div className="mt-block flex items-start gap-4 rounded-xl border border-ink-100 bg-surface p-card">
                <HiLockClosed className="size-8 shrink-0 text-teal-700" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold text-ink-900">Your information matters.</h3>
                  <p className="mt-1 text-body-sm text-text-secondary">
                    We believe healthcare experiences should treat personal
                    information with care and responsibility.
                  </p>
                  <TrackedLink
                    event="about_privacy_click"
                    href="/privacy"
                    variant="link"
                    className="mt-2"
                    params={{ section: "trust", cta_name: "Read our Privacy Policy" }}
                  >
                    Read our Privacy Policy
                  </TrackedLink>
                </div>
              </div>
            </div>
            <ol role="list" className="space-y-stack">
              {TRUST_POINTS.map((t, i) => (
                <li key={t.title} className="flex gap-4">
                  <span className="font-mono text-caption font-semibold text-teal-700" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-semibold text-ink-900">{t.title}</h3>
                    <p className="mt-1 text-body-sm leading-relaxed text-text-secondary">{t.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ─── Transparency: what Bloom is / is not */}
      <section className="bg-background py-section" aria-labelledby="transparency-heading">
        <div className="container-page">
          <h2
            id="transparency-heading"
            className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
          >
            What Bloom is — and what it isn&apos;t.
          </h2>
          <div className="mt-block grid gap-card md:grid-cols-2">
            <div className="rounded-2xl border border-ink-100 bg-background-muted p-card">
              <h3 className="font-display text-h4 font-semibold text-ink-900">What Bloom is</h3>
              <ul role="list" className="mt-4 space-y-3">
                {[
                  "A digital healthcare platform improving access to health information and services.",
                  "A private, respectful way to explore and seek support.",
                  "A connection to qualified professionals and honest health education.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-body-sm text-ink-900">
                    <HiCheck className="mt-0.5 size-5 shrink-0 text-teal-700" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-ink-100 bg-background-muted p-card">
              <h3 className="font-display text-h4 font-semibold text-ink-900">What Bloom is not</h3>
              <ul role="list" className="mt-4 space-y-3">
                {[
                  "A replacement for emergency medical care.",
                  "A guarantee of diagnosis, cure, or specific outcomes.",
                  "Available around the clock for urgent, life-threatening situations.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-body-sm text-ink-900">
                    <HiXMark className="mt-0.5 size-5 shrink-0 text-ink-500" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-block max-w-prose text-body-sm text-text-secondary">
            <strong className="text-ink-900">Important:</strong> If you are experiencing a
            medical emergency, contact your local emergency service or seek
            immediate in-person medical attention.
          </p>
        </div>
      </section>

      {/* ─── Team */}
      <section className="bg-background-muted py-section" aria-labelledby="team-heading">
        <div className="container-page">
          <div className="mx-auto max-w-prose text-center">
            <p className="eyebrow mb-4">Our team</p>
            <h2
              id="team-heading"
              className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              Meet the founders.
            </h2>
          </div>
          <div className="mx-auto mt-block grid max-w-[var(--container-prose)] gap-card sm:grid-cols-2">
            {FOUNDERS.map((founder) => (
              <TeamCard key={founder.name} founder={founder} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── Final CTA */}
      <section className="bg-background py-section text-center" aria-labelledby="cta-heading">
        <div className="container-page">
          <h2
            id="cta-heading"
            className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
          >
            Ready to see what Bloom can help with?
          </h2>
          <p className="mx-auto mt-2 max-w-prose text-text-secondary">
            Explore our services, read our health resources, or see what the
            app can do — privately, and at your own pace.
          </p>
          <div className="mt-block flex flex-wrap items-center justify-center gap-4">
            <TrackedLink
              event="about_app_download_click"
              href="/get-the-app#patient-app"
              variant="primary"
              size="lg"
              params={{ section: "final-cta", cta_name: "See the Bloom app" }}
            >
              See the Bloom app
              <HiArrowRight className="size-4" aria-hidden="true" />
            </TrackedLink>
            <TrackedLink
              event="about_contact_click"
              href="/contact"
              variant="outline"
              size="lg"
              params={{ section: "final-cta", cta_name: "Contact Bloom" }}
            >
              Contact Bloom
            </TrackedLink>
          </div>
        </div>
      </section>
    </div>
  );
}
