"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics";

/**
 * Tracked links for app acquisition.
 *
 * Kept as tiny client leaves so every section around them can stay a Server
 * Component. They render real anchors — the link works with JavaScript turned
 * off, the tracking is only a side effect of the click.
 *
 * Payload rule (docs/APP_DOWNLOAD.md → Analytics): `app_type`, `platform`,
 * `placement` and `page_path` only.
 */

export type TrackingParams = Record<string, string | number | boolean>;

interface TrackedStoreLinkProps {
  href: string;
  event: AnalyticsEvent;
  params?: TrackingParams;
  className?: string;
  children: ReactNode;
  ariaLabel: string;
}

/** An outbound store link (`target="_blank"` + `rel` hardening). */
export function TrackedStoreLink({
  href,
  event,
  params,
  className,
  children,
  ariaLabel,
}: TrackedStoreLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer external"
      className={className}
      aria-label={ariaLabel}
      onClick={() =>
        trackEvent(event, { ...params, page_path: window.location.pathname })
      }
    >
      {children}
    </a>
  );
}

interface TrackedAppLinkProps {
  href: string;
  event: AnalyticsEvent;
  params?: TrackingParams;
  className?: string;
  children: ReactNode;
}

/** An internal CTA link (client-side routed, still a genuine `<a>`). */
export function TrackedAppLink({
  href,
  event,
  params,
  className,
  children,
}: TrackedAppLinkProps) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() =>
        trackEvent(event, { ...params, page_path: window.location.pathname })
      }
    >
      {children}
    </Link>
  );
}
