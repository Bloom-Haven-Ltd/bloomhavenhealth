import * as React from "react";
import { cn } from "@/lib/utils";
import { HiCheckCircle, HiInformationCircle, HiQuestionMarkCircle } from "react-icons/hi2";
import { Badge } from "@/components/ui/Badge";
import type { MythFact } from "@/content/resources";
import { getCategory } from "@/content/resources";

/**
 * MythFactCard — one claim, one correction, one honesty label.
 *
 * The myth is quoted, never endorsed, and the fact never claims more certainty
 * than the evidence holds: items marked `varies` are labelled "It varies" and
 * say so in the copy, instead of being dressed up as binary truth (Phase 6
 * brief §26). Meaning is carried by words and icons together, never by the red /
 * green tint alone (WCAG 1.4.1).
 */

const CERTAINTY = {
  established: {
    label: "Well established",
    icon: HiCheckCircle,
    badge: "bg-success-soft text-success border border-success/25",
  },
  varies: {
    label: "It varies",
    icon: HiInformationCircle,
    badge: "bg-info-soft text-info border border-info/25",
  },
} as const;

export function MythFactCard({ item, className }: { item: MythFact; className?: string }) {
  const certainty = CERTAINTY[item.certainty];
  const CertaintyIcon = certainty.icon;
  const category = getCategory(item.topic);

  return (
    <article
      className={cn(
        "rounded-xl border border-border bg-surface p-card shadow-subtle",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        {category ? <Badge variant="neutral">{category.label}</Badge> : null}
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-label font-semibold leading-none",
            certainty.badge,
          )}
        >
          <CertaintyIcon aria-hidden className="size-3.5" />
          {certainty.label}
        </span>
      </div>

      <div className="mt-stack grid gap-card sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-background-muted p-4">
          <p className="flex items-center gap-2 text-caption font-bold uppercase tracking-[0.08em] text-text-muted">
            <HiQuestionMarkCircle aria-hidden className="size-4" />
            The myth
          </p>
          <p className="mt-2 text-body font-medium text-text-secondary italic">“{item.myth}”</p>
        </div>

        <div className="rounded-lg border border-success/25 bg-success-soft p-4">
          <p className="flex items-center gap-2 text-caption font-bold uppercase tracking-[0.08em] text-success">
            <HiCheckCircle aria-hidden className="size-4" />
            What we know
          </p>
          <p className="mt-2 text-body leading-relaxed text-text-primary">{item.fact}</p>
        </div>
      </div>
    </article>
  );
}
