"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

/**
 * AppPageViewBeacon — reports that the acquisition page was opened.
 *
 * Renders nothing. It exists so `/get-the-app` can stay a Server Component
 * while still measuring the top of the funnel. The only property is where the
 * visitor came from, taken from `document.referrer`'s path when it is internal;
 * an external referrer is reduced to the label "external" so a person's previous
 * site — possibly another health site — is never forwarded.
 */
export function AppPageViewBeacon() {
  useEffect(() => {
    const referrer = document.referrer;
    let from = "direct";
    if (referrer) {
      try {
        from = new URL(referrer).origin === window.location.origin ? "internal" : "external";
      } catch {
        from = "external";
      }
    }
    trackEvent("app_download_page_view", { page_path: window.location.pathname, from });
  }, []);

  return null;
}

export default AppPageViewBeacon;
