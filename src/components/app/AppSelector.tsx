"use client";

import { cn } from "@/lib/utils";
import { APP_ANCHORS, APPS, isAppDownloadable } from "@/content/apps";
import { trackEvent } from "@/lib/analytics";
import { HiArrowRight, HiUser, HiBriefcase } from "react-icons/hi2";

/**
 * AppSelector — "Choose your Bloom experience" (brief §8).
 *
 * The single most important job of this page is making the Patient / Partner
 * difference obvious, because the two apps look similar from the outside and
 * installing the wrong one wastes a person's evening. Each card therefore leads
 * with *who it is for*, in one sentence, before anything about features.
 *
 * The cards are anchors to the two sections further down the page — both
 * sections are always in the HTML, so choosing is a scroll, not a fetch, and the
 * page still works with JavaScript disabled. The click only records which way a
 * visitor leaned (`patient_app_selected` / `partner_app_selected`).
 */

const ICONS = {
  patient: HiUser,
  partner: HiBriefcase,
} as const;

export function AppSelector({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid gap-card md:grid-cols-2 md:items-stretch",
        className,
      )}
    >
      {APPS.map((app) => {
        const Icon = ICONS[app.id];
        const downloadable = isAppDownloadable(app.id);
        const status = downloadable
          ? `Available to install now`
          : `Not on the stores yet`;

        return (
          <a
            key={app.id}
            href={`#${APP_ANCHORS[app.id]}`}
            className={cn(
              "group flex min-h-11 flex-col gap-3 rounded-2xl border border-border bg-surface",
              "p-card shadow-card transition-[border-color,box-shadow,transform] duration-200",
              "ease-[cubic-bezier(0.2,0,0,1)] hover:border-primary hover:shadow-floating",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
            )}
            onClick={() =>
              trackEvent(
                app.id === "patient" ? "patient_app_selected" : "partner_app_selected",
                { app_type: app.id, placement: "app-selector" },
              )
            }
          >
            <span className="flex items-center gap-3">
              <span
                aria-hidden
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-text-brand"
              >
                <Icon className="size-5" strokeWidth={1.5} />
              </span>
              <span className="font-display text-h4 font-bold text-text-primary">
                {app.name}
              </span>
            </span>

            <span className="text-label font-semibold uppercase tracking-[0.08em] text-text-muted">
              {app.id === "patient" ? "For you, if you want care" : "For you, if you provide care"}
            </span>

            <span className="text-body text-text-secondary">{app.audience}</span>

            <span className="text-body-sm text-text-muted">{status}</span>

            <span className="mt-auto inline-flex items-center gap-2 font-semibold text-text-brand">
              See what the {app.id === "patient" ? "patient" : "partner"} app does
              <HiArrowRight
                aria-hidden
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </span>
          </a>
        );
      })}
    </div>
  );
}

export default AppSelector;
