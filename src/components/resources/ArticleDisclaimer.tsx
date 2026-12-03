import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Alert } from "@/components/ui/Alert";
import { HiArrowRight } from "react-icons/hi2";
import { EDUCATIONAL_DISCLAIMER, EMERGENCY_BOUNDARY } from "@/content/resources";

/**
 * ArticleDisclaimer — the single centralized health-education boundary.
 *
 * Phase 6 brief §20/§21: every article renders the same approved wording, from
 * the same source, so no page can drift into a conflicting or weaker version.
 * The emergency line is deliberately generic (no unreviewed crisis advice) and
 * points at real destinations: the Privacy Promise and the contact page.
 */
export function ArticleDisclaimer({ className }: { className?: string }) {
  return (
    <aside
      aria-labelledby="disclaimer-heading"
      className={cn("space-y-3 rounded-xl border border-border bg-surface p-card", className)}
    >
      <h2 id="disclaimer-heading" className="font-display text-h4 font-bold text-text-primary">
        Before you act on this
      </h2>

      <Alert tone="info">{EDUCATIONAL_DISCLAIMER}</Alert>

      <Alert tone="warning" title="In an emergency">
        {EMERGENCY_BOUNDARY}
      </Alert>

      <p className="text-body-sm text-text-secondary">
        <Link
          href="/privacy"
          className="inline-flex items-center gap-1 font-semibold text-text-brand underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
        >
          How Bloom handles your data
          <HiArrowRight aria-hidden className="size-3.5" />
        </Link>
      </p>
    </aside>
  );
}
