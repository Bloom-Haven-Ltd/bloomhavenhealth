import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import type { PlatformAvailability } from "@/content/apps";

/**
 * AppAvailability — the one place that words a platform's release state.
 *
 * The text carries the meaning and the colour only reinforces it, so the state
 * survives greyscale, colour-blind users and screen readers. Every download
 * surface reads its label from here, which is why no component can quietly
 * describe an unpublished app as "available".
 */

export interface AvailabilityCopy {
  label: string;
  badge: "success" | "neutral" | "outline";
  /** Plain sentence for prose contexts (FAQ answer, banner, QR caption). */
  sentence: () => string;
}

export function availabilityCopy(storeName: string): Record<PlatformAvailability, AvailabilityCopy> {
  return {
    available: {
      label: `Available on the ${storeName}`,
      badge: "success",
      sentence: () => `Available now on the ${storeName}.`,
    },
    "coming-soon": {
      label: `Coming soon to the ${storeName}`,
      badge: "neutral",
      sentence: () =>
        storeName === "Google Play"
          ? "Not on Google Play yet — we will publish the listing here the day it goes live."
          : "Not on the App Store yet — we will publish the listing here the day it goes live.",
    },
    unavailable: {
      label: `Not offered on the ${storeName}`,
      badge: "outline",
      sentence: () => `We are not offering this app on the ${storeName}.`,
    },
  };
}

export function AppAvailability({
  availability,
  storeName,
  className,
}: {
  availability: PlatformAvailability;
  storeName: string;
  className?: string;
}) {
  const copy = availabilityCopy(storeName)[availability];

  return (
    <Badge variant={copy.badge} className={cn("whitespace-nowrap", className)}>
      {copy.label}
    </Badge>
  );
}

export default AppAvailability;
