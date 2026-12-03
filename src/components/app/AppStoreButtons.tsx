import { cn } from "@/lib/utils";
import { getAppById, type AppId, type AppPlatform } from "@/content/apps";
import { TrackedStoreLink } from "@/components/app/TrackedAppLink";
import type { AnalyticsEvent } from "@/lib/analytics";

/**
 * AppStoreButtons — the download affordance for one app, on both platforms.
 *
 * Three rules, inherited from the Phase 7 brief:
 *
 * 1. A button only appears when a verified store listing exists. Otherwise the
 *    same footprint renders a plainly-labelled "Coming soon" state, so the page
 *    never shows a control that leads nowhere (§6).
 * 2. Both platforms are always shown. Device detection (see PlatformSelector)
 *    may *recommend* one, it never hides the other (§16).
 * 3. No recreated Apple or Google artwork. The badges are typographic — the
 *    official badge assets are licensed for store marketing and we do not have
 *    them, so drawing our own approximation of a brand mark is not on the table
 *    (§15). White-on-#102424 contrast is 16.3:1.
 */

const PLATFORM_ORDER: AppPlatform[] = ["ios", "android"];

const PLATFORM_EYEBROW: Record<AppPlatform, string> = {
  ios: "Download on the",
  android: "Get it on",
};

const CLICK_EVENT: Record<AppPlatform, AnalyticsEvent> = {
  ios: "app_store_click",
  android: "google_play_click",
};

const LINK_BASE =
  "inline-flex min-h-12 items-center gap-3 rounded-md bg-ink-800 px-5 py-2.5 text-left " +
  "text-text-inverse shadow-subtle transition-[background-color,box-shadow,transform] " +
  "duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-ink-900 hover:shadow-card " +
  "active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus " +
  // Below `sm` a full-size badge measures ~152px, so two of them plus the 12px gap
  // need 317px against the 272px a 320px viewport leaves — the pair wrapped into a
  // column on every phone. The compact footprint keeps one row; `min-h-12` stays so
  // the tap target never shrinks with the badge.
  "max-sm:gap-2 max-sm:px-3.5 max-sm:py-1.5";

const WAITLIST_BASE =
  "inline-flex min-h-12 items-center gap-3 rounded-md border border-dashed border-border-strong " +
  "bg-surface px-5 py-2.5 text-left text-text-secondary max-sm:gap-2 max-sm:px-3.5 max-sm:py-1.5";

function BadgeCopy({
  eyebrow,
  store,
  size,
}: {
  eyebrow: string;
  store: string;
  size: "sm" | "md";
}) {
  return (
    <span className="leading-tight">
      <span
        className={cn(
          "block text-caption font-medium uppercase tracking-[0.08em] opacity-80",
          size === "sm" && "text-[0.625rem]",
          // The eyebrow line is what sets the badge's width, so it is the line that
          // has to give on a narrow screen.
          size === "md" && "max-sm:text-[0.625rem]",
        )}
      >
        {eyebrow}
      </span>
      <span
        className={cn(
          "block font-display font-bold",
          size === "sm" ? "text-body-sm" : "text-body max-sm:text-body-sm",
        )}
      >
        {store}
      </span>
    </span>
  );
}

export interface AppStoreButtonsProps {
  /** Which product the buttons are for — never assumed, always passed. */
  app: AppId;
  size?: "sm" | "md";
  layout?: "row" | "column";
  /** Analytics placement label, e.g. "hero", "footer", "patient-section". */
  placement?: string;
  /** Render the "not published yet" line under each unavailable platform. */
  showNotes?: boolean;
  className?: string;
}

export function AppStoreButtons({
  app,
  size = "md",
  layout = "row",
  placement = "unspecified",
  showNotes = true,
  className,
}: AppStoreButtonsProps) {
  const product = getAppById(app);

  return (
    <ul
      className={cn(
        "flex list-none flex-wrap items-center gap-3 p-0",
        layout === "column" && "flex-col items-start",
        className,
      )}
    >
      {PLATFORM_ORDER.map((platform) => {
        const listing = product.platforms[platform];

        if (!(listing.availability === "available" && listing.url)) {
          return (
            <li key={platform}>
              <div
                className={cn(
                  WAITLIST_BASE,
                  size === "sm" ? "gap-2 px-3.5 py-1.5" : undefined,
                )}
              >
                <BadgeCopy eyebrow="Coming soon" store={listing.storeName} size={size} />
              </div>
              {showNotes ? (
                <p className="mt-1 text-body-sm text-text-muted">
                  Not published on the {listing.storeName} yet
                </p>
              ) : null}
            </li>
          );
        }

        return (
          <li key={platform}>
            <TrackedStoreLink
              href={listing.url}
              event={CLICK_EVENT[platform]}
              params={{ app_type: app, platform, placement }}
              ariaLabel={`Download ${product.name} on the ${listing.storeName} (opens in a new tab)`}
              className={cn(LINK_BASE, size === "sm" && "gap-2 px-3.5 py-1.5")}
            >
              <BadgeCopy
                eyebrow={PLATFORM_EYEBROW[platform]}
                store={listing.storeName}
                size={size}
              />
            </TrackedStoreLink>
          </li>
        );
      })}
    </ul>
  );
}

export default AppStoreButtons;
