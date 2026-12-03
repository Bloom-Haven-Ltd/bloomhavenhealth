"use client";

import * as React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { HiArrowRight } from "react-icons/hi2";
import { cn } from "@/lib/utils";
import { CATEGORY_ICON, CATEGORY_LABEL, SERVICE_THEME, CATEGORY_TINT } from "@/components/services/theme";
import type { ServiceCategory } from "@/components/services/theme";
import { trackEvent } from "@/lib/analytics";

/**
 * TrackedServiceCard — the education → care bridge.
 *
 * The education platform's job is to end with a next step, never a sales pitch:
 * one service per card, canonical link to `/services/[slug]`, and no duplicated
 * service copy (Phase 6 brief §29/§30). The card is a real `<a>`; the handler
 * only reports the click, so navigation works without JavaScript.
 *
 * Icons are resolved inside this client leaf from the shared theme, because a
 * component reference passed from a Server Component is not serialisable.
 */
export interface RelatedServiceItem {
  slug: string;
  name: string;
  description?: string;
  category: ServiceCategory;
}

export function TrackedServiceCard({
  service,
  context,
  className,
}: {
  service: RelatedServiceItem;
  context: string;
  className?: string;
}) {
  const Icon = CATEGORY_ICON[service.category];
  const theme = SERVICE_THEME[CATEGORY_TINT[service.category]];

  return (
    <Card asChild variant="interactive" className={cn("h-full", className)}>
      <Link
        href={`/services/${service.slug}`}
        onClick={() =>
          trackEvent("resource_related_service_click", {
            service_slug: service.slug,
            category: service.category,
            context,
          })
        }
        className="focus-ring flex flex-wrap items-start gap-3"
      >
        <span
          aria-hidden
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-lg [&>svg]:size-5",
            theme.plate,
            theme.glyph,
          )}
        >
          <Icon />
        </span>
        <span className="min-w-0 flex-1 space-y-0.5">
          <span className="block text-caption font-semibold uppercase tracking-[0.08em] text-text-muted">
            {CATEGORY_LABEL[service.category]}
          </span>
          <span className="block font-display text-h4 font-bold text-text-primary">
            {service.name}
          </span>
          {service.description ? (
            <span className="block text-body-sm text-text-secondary">{service.description}</span>
          ) : null}
        </span>
        <HiArrowRight aria-hidden className="size-5 shrink-0 self-center text-text-brand" />
      </Link>
    </Card>
  );
}
