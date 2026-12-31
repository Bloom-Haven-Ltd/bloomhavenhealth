/**
 * /services — Service Discovery Hub.
 *
 * Server Component. Reads from the centralized content model.
 * Displays all available services as accessible cards.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { HiArrowRight, HiShieldCheck, HiLockClosed } from "react-icons/hi2";
import { SERVICES } from "@/content/services";
import { SERVICE_THEME, CATEGORY_TINT, CATEGORY_ICON } from "@/components/services/theme";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";

/* ──────────────────────────────────────────────────────────── SEO */

export const metadata: Metadata = buildPageMetadata({
  title: "Healthcare Services | Bloom Haven Health",
  description:
    "Explore Bloom Haven Health's services: sexual health, mental wellness, telehealth, pharmacy and laboratory support — designed for young adults.",
  path: "/services",
  keywords: [
    "online healthcare consultations Ghana",
    "sexual health services",
    "mental health support Ghana",
    "telehealth Ghana",
    "pharmacy support",
    "laboratory tests",
  ],
});

/* ──────────────────────────────────────────────────────────── Page */

export default function ServicesPage() {
  return (
    <div className="overflow-hidden">
      <BreadcrumbSchema items={[{ name: "Home", path: "/" }, { name: "Services", path: "/services" }]} />

      {/* Page Header */}
      <section className="bg-background-muted py-section">
        <div className="container-page text-center">
          <p className="eyebrow mb-4">Our services</p>
          <h1 className="text-h1 font-display font-semibold tracking-tight text-balance text-ink-900">
            Healthcare designed around you.
          </h1>
          <p className="mx-auto mt-snug max-w-[var(--container-prose)] text-body-lg text-text-secondary">
            From routine care to sensitive questions, Bloom brings trusted
            healthcare services together in one private, easy-to-use platform.
          </p>
        </div>
      </section>

      {/* Service Discovery Grid */}
      <section className="bg-background py-section" aria-labelledby="services-grid-heading">
        <div className="container-page">
          <h2 id="services-grid-heading" className="sr-only">
            Available services
          </h2>
          <ul role="list" className="grid gap-card md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => {
              const tint = CATEGORY_TINT[service.category];
              const theme = SERVICE_THEME[tint];
              const Icon = CATEGORY_ICON[service.category];

              return (
                <li key={service.slug} id={service.slug} className="scroll-mt-24">
                  <Link
                    href={`/services/${service.slug}`}
                    className="group flex h-full flex-col rounded-xl border border-ink-100 bg-surface p-card transition-shadow hover:shadow-card"
                  >
                    {/* Icon plate */}
                    <span
                      className={`mb-6 grid size-12 place-items-center rounded-full ${theme.plate} ${theme.glyph}`}
                      aria-hidden="true"
                    >
                      <Icon className="size-6" />
                    </span>

                    <h3 className="font-display text-h4 font-semibold tracking-tight text-ink-900">
                      {service.name}
                    </h3>
                    <p className="mt-2 flex-1 text-body-sm leading-relaxed text-text-secondary">
                      {service.shortDescription}
                    </p>

                    <span className="mt-6 inline-flex items-center gap-1.5 text-body-sm font-medium text-text-brand">
                      Explore {service.name}
                      <HiArrowRight
                        className="size-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>

                    {/* Status badge */}
                    {service.status === "coming-soon" && (
                      <span className="mt-3 inline-block w-fit rounded-full bg-amber-50 px-3 py-1 text-caption font-medium text-amber-800">
                        Coming soon
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* How Access Works */}
      <section className="bg-background-muted py-section" aria-labelledby="how-access-heading">
        <div className="container-page">
          <h2 id="how-access-heading" className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900 text-center mb-block">
            How to access care
          </h2>
          <ol role="list" className="mx-auto grid max-w-3xl gap-8 text-center sm:grid-cols-2 lg:grid-cols-4">
            {[
              { n: "01", title: "Explore", desc: "Browse services and find what you need." },
              { n: "02", title: "Choose", desc: "Select the support that fits your situation." },
              { n: "03", title: "Access", desc: "Use the Bloom app to connect with care." },
              { n: "04", title: "Continue", desc: "Follow your care plan with ongoing support." },
            ].map(({ n, title, desc }) => (
              <li key={n} className="flex flex-col items-center">
                <span className="font-mono text-caption font-semibold text-teal-700">{n}</span>
                <h3 className="mt-2 font-semibold text-ink-900">{title}</h3>
                <p className="mt-1 text-body-sm text-text-secondary">{desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Privacy & Trust */}
      <section className="bg-background py-snug" aria-labelledby="privacy-services-heading">
        <div className="container-page">
          <div className="flex flex-col items-center gap-4 rounded-xl bg-teal-50 p-card text-center sm:flex-row sm:text-left">
            <HiLockClosed className="size-8 shrink-0 text-teal-700" aria-hidden="true" />
            <div>
              <h2 id="privacy-services-heading" className="font-semibold text-ink-900">
                Your privacy is built in.
              </h2>
              <p className="mt-1 text-body-sm text-text-secondary">
                Bloom is designed for sensitive conversations. Your health data stays private and is never shared without your consent.
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link href="/privacy">Privacy Promise</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Resources + Final CTA */}
      <section className="bg-background-muted py-section text-center">
        <div className="container-page">
          <HiShieldCheck className="mx-auto size-10 text-teal-700" aria-hidden="true" />
          <h2 className="mt-4 text-h2 font-display font-semibold tracking-tight text-ink-900">
            Want to learn more?
          </h2>
          <p className="mx-auto mt-2 max-w-prose text-body-lg text-text-secondary">
            Explore Bloom&apos;s health education resources or get the app to access
            care directly.
          </p>
          <div className="mt-block flex flex-wrap items-center justify-center gap-4">
            <Button asChild variant="primary">
              <Link href="/resources">Explore Resources</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/get-the-app#patient-app">See the Bloom app</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
