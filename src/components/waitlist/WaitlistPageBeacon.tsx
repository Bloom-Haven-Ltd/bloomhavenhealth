"use client";

import { useEffect } from "react";

import { trackEvent } from "@/lib/analytics";

/**
 * Reports that the waitlist page was opened, so `/waitlist → submit → success`
 * reads as a launch funnel.
 *
 * Renders nothing. It exists so the page itself can stay a Server Component.
 * The only property is the path — same rule as `ContactPageBeacon`: no
 * referrer, no query string (§49, §50).
 */
export function WaitlistPageBeacon() {
  useEffect(() => {
    trackEvent("waitlist_page_view", { page_path: window.location.pathname });
  }, []);

  return null;
}

export default WaitlistPageBeacon;
