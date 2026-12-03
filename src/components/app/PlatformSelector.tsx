"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { getAppById, type AppId, type AppPlatform } from "@/content/apps";

/**
 * PlatformSelector — helps a visitor pick their own platform without hiding the
 * other one (brief §16).
 *
 * The device check is a single, local, throwaway reading of the user agent
 * string: it is never sent to analytics, never stored, and never combined with
 * anything else about the visitor, so it is not a fingerprint. Both store
 * options are always rendered by `AppStoreButtons`; this component only adds a
 * sentence saying which one we would tap first, and reminds someone already
 * holding a phone that they do not need to scan a QR code at all (§41).
 *
 * It reads the device through `useSyncExternalStore` rather than state in an
 * effect: the server snapshot is `null`, so the prerendered HTML is complete
 * and the hint appears on the client without a hydration mismatch.
 */

const subscribe = () => () => {};

let cachedPlatform: AppPlatform | null = null;
let probed = false;

function probePlatform(): AppPlatform | null {
  if (probed) return cachedPlatform;
  probed = true;
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod|Macintosh/.test(ua) && "ontouchend" in document) cachedPlatform = "ios";
  else if (/Android/.test(ua)) cachedPlatform = "android";
  else if (/iPhone|iPad|iPod/.test(ua)) cachedPlatform = "ios";
  else cachedPlatform = null;
  return cachedPlatform;
}

function readClientSnapshot() {
  return probePlatform();
}

function readServerSnapshot() {
  return null;
}

export function useDetectedPlatform(): AppPlatform | null {
  return useSyncExternalStore(subscribe, readClientSnapshot, readServerSnapshot);
}

export interface PlatformSelectorProps {
  app: AppId;
  className?: string;
}

export function PlatformSelector({ app, className }: PlatformSelectorProps) {
  const detected = useDetectedPlatform();
  const product = getAppById(app);
  if (!detected) return null;

  const listing = product.platforms[detected];
  const deviceName = detected === "ios" ? "iPhone or iPad" : "Android phone";

  return (
    <p className={cn("text-body-sm text-text-secondary", className)}>
      <span className="font-semibold text-text-primary">
        You appear to be on {deviceName}.
      </span>{" "}
      {listing.availability === "available" && listing.url ? (
        <>
          Tap the <span className="font-semibold">{listing.storeName}</span> button below —
          it opens on this device. The other platform is listed there too.
        </>
      ) : (
        <>
          The {listing.storeName} version is not published yet, so there is nothing to tap
          from this phone yet. Both platforms are shown below, and we list them here the day
          either goes live.
        </>
      )}
    </p>
  );
}

export default PlatformSelector;
