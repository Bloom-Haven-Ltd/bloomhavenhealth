/**
 * Section 04 — What Bloom Can Help With.
 *
 * Shows 4 core service categories with icon, description and link.
 * The design deliberately uses a horizontal layout with a large statement
 * on the left and cards on the right — creating visual rhythm vs. the
 * centered-hero above and the step-journey below.
 */
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { SERVICES } from "@/content/services";
import { HiArrowRight } from "react-icons/hi2";
import {
  SERVICE_THEME,
  CATEGORY_TINT,
  CATEGORY_ICON,
} from "@/components/services/theme";

const HOMEPAGE_SERVICES = SERVICES.slice(0, 4);

export function ServicesSection() {
  return (
    <section className="bg-background py-section" aria-labelledby="services-heading">
      <div className="container-page">
        <div className="grid gap-block lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start">
          {/* Left — heading */}
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow mb-4">What Bloom helps with</p>
            <h2
              id="services-heading"
              className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              Care for every part of you.
            </h2>
            <p className="mt-snug text-body-lg text-text-secondary max-w-prose">
              Bloom brings together the health services young adults need most
              into one private, easy-to-use platform. No awkward conversations,
              no stigma — just clear, professional care.
            </p>
            <Button asChild variant="primary" className="mt-block">
              <Link href="/services">
                Explore all services
                <HiArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {/* Right — service cards */}
          <ul role="list" className="grid gap-card sm:grid-cols-1 lg:grid-cols-1">
            {HOMEPAGE_SERVICES.map((service) => {
              const theme = SERVICE_THEME[CATEGORY_TINT[service.category]];
              const Icon = CATEGORY_ICON[service.category];
              return (
              <li key={service.slug}>
                <Link
                  href={`/services/${service.slug}`}
                  className="group flex items-start gap-4 rounded-xl border border-ink-100 bg-surface p-card transition-shadow hover:shadow-card"
                >
                  <span
                    className={`grid size-12 shrink-0 place-items-center rounded-full ${theme.plate} ${theme.glyph}`}
                    aria-hidden="true"
                  >
                    <Icon className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-h4 font-semibold tracking-tight text-ink-900">
                      {service.name}
                    </h3>
                    <p className="mt-1 text-body-sm text-text-secondary leading-relaxed">
                      {service.shortDescription}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-body-sm font-medium text-text-brand">
                      Learn more
                      <HiArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
