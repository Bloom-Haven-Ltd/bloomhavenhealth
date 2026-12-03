import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getAppById, type AppId } from "@/content/apps";
import { AppStoreButtons } from "@/components/app/AppStoreButtons";
import { TrackedAppLink } from "@/components/app/TrackedAppLink";
import { HiArrowRight } from "react-icons/hi2";

/**
 * AppCTA — the reusable acquisition banner (brief §23 §24).
 *
 * `app`, `title` and `description` are all required, on purpose. A component
 * with sensible default marketing copy is how an unverifiable claim ends up on
 * twelve pages after one careless import: making the caller write the sentence
 * means somebody had to check it is true, and making them name the product
 * means a partner banner can never silently appear on a patient page.
 */
export interface AppCTAProps {
  app: AppId;
  title: ReactNode;
  description: ReactNode;
  /** Analytics placement label — required, so funnel rows are attributable. */
  placement: string;
  surface?: "brand" | "muted" | "inverse";
  className?: string;
  children?: ReactNode;
}

export function AppCTA({
  app,
  title,
  description,
  placement,
  surface = "brand",
  className,
  children,
}: AppCTAProps) {
  const product = getAppById(app);
  const inverse = surface === "inverse";

  return (
    <section
      aria-labelledby={`app-cta-${app}`}
      className={cn(
        "section",
        surface === "brand" && "surface-brand",
        surface === "muted" && "surface-muted",
        surface === "inverse" && "bg-primary text-text-on-brand",
        className,
      )}
    >
      <div className="container-page grid items-center gap-block lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="max-w-[var(--container-prose)] space-y-snug">
          <h2
            id={`app-cta-${app}`}
            className={cn(
              "font-display text-h2 font-bold",
              inverse ? "text-text-on-brand" : "text-text-primary",
            )}
          >
            {title}
          </h2>
          <p
            className={cn(
              "text-body-lg",
              inverse ? "text-text-on-brand/90" : "text-text-secondary",
            )}
          >
            {description}
          </p>
          <p className={cn("text-body-sm", inverse ? "text-text-on-brand/80" : "text-text-muted")}>
            This is {product.name}, the {app} app —{" "}
            <Link
              href="/get-the-app"
              className={cn(
                "font-semibold underline underline-offset-4",
                inverse ? "text-text-on-brand" : "text-text-brand",
              )}
            >
              see what it does and where it is available
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <AppStoreButtons
            app={app}
            placement={placement}
            showNotes={false}
            layout="column"
          />
          {children}
        </div>
      </div>
    </section>
  );
}

/**
 * AppDownloadLink — the quiet version of the CTA: one tracked link into the
 * acquisition page, for places where a banner would shout (article footers,
 * service sidebars, the footer nav).
 */
export function AppDownloadLink({
  app,
  placement,
  label,
  className,
}: {
  app: AppId;
  placement: string;
  label: string;
  className?: string;
}) {
  return (
    <TrackedAppLink
      href={`/get-the-app#${app}-app`}
      event="app_download_cta_click"
      params={{ app_type: app, placement, cta_name: label }}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 font-semibold text-text-brand underline underline-offset-4",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
    >
      {label}
      <HiArrowRight aria-hidden className="size-4" />
    </TrackedAppLink>
  );
}

export default AppCTA;
