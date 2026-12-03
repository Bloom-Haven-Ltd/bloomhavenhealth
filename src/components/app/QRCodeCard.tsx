"use client";

import * as React from "react";
import QRCodeSVG from "react-qr-code";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import { getAppById, getQrDestination, type AppId, type AppPlatform } from "@/content/apps";

/**
 * QRCodeCard — a scannable shortcut that is never the only way to download.
 *
 * What it encodes is decided by `getQrDestination`: a verified store listing if
 * one exists, otherwise this site's own app section — an address we control and
 * can prove resolves. It is never pointed at a guessed store URL (§17).
 *
 * Accessibility and legibility:
 * - rendered on white inside a 16px padded card, which acts as the quiet zone,
 *   with high-contrast modules;
 * - wrapped in `role="img"` with a label, and paired with the same destination
 *   as a visible text link, so nothing is available only to someone who can
 *   scan;
 * - at least 160px, which stays scannable at arm's length on a phone camera.
 */

export interface QRCodeCardProps {
  app: AppId;
  platform: AppPlatform;
  /** Absolute origin used to build the QR destination. */
  origin: string;
  size?: number;
  className?: string;
}

export function QRCodeCard({
  app,
  platform,
  origin,
  size = 168,
  className,
}: QRCodeCardProps) {
  const product = getAppById(app);
  const listing = product.platforms[platform];
  const destination = getQrDestination(app, platform, origin);
  const toStore = listing.availability === "available" && !!listing.url;

  const cardRef = React.useRef<HTMLElement>(null);
  const reported = React.useRef(false);

  React.useEffect(() => {
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !reported.current) {
          reported.current = true;
          trackEvent("qr_code_view", { app_type: app, platform });
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [app, platform]);

  const heading = toStore ? `Scan for the ${product.name} ${listing.storeName} page` : `Scan to open the ${product.name} section on your phone`;

  return (
    <figure
      ref={cardRef}
      className={cn("flex flex-col items-center gap-3 text-center", className)}
    >
      <div
        role="img"
        aria-label={heading}
        className="rounded-xl border border-border bg-surface p-4 shadow-card"
      >
        <QRCodeSVG value={destination} size={size} level="H" fgColor="#102424" bgColor="#ffffff" />
      </div>

      <figcaption className="max-w-[14rem]">
        <span className="block text-label font-semibold text-text-primary">
          {toStore ? `Scan to install from the ${listing.storeName}` : "Scan to open this page on your phone"}
        </span>
        <span className="mt-0.5 block text-body-sm text-text-secondary">
          {toStore
            ? `Opens the ${product.name} listing on the ${listing.storeName}.`
            : `The ${listing.storeName} version is not published yet — scanning shows the honest status and the contact route.`}
        </span>
      </figcaption>

      {/* The same destination as text: scannable codes are a convenience, not a
          gate. Someone on a desktop with no second device uses this link. */}
      <a
        href={destination}
        target={destination.startsWith(origin) ? undefined : "_blank"}
        rel={destination.startsWith(origin) ? undefined : "noopener noreferrer external"}
        className="min-h-11 break-all text-body-sm text-text-brand underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        onClick={() =>
          trackEvent("qr_code_download_click", { app_type: app, platform })
        }
      >
        {destination.replace(/^https?:\/\//, "")}
      </a>
    </figure>
  );
}

export default QRCodeCard;
