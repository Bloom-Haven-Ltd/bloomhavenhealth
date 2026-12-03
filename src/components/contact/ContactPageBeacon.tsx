"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

/**
 * Reports that the contact page was opened, so `/contact → submit → success`
 * reads as a funnel.
 *
 * Renders nothing. It exists so the page itself can stay a Server Component.
 * The only property is the path — no referrer, no query string, because a
 * contact-page URL can carry someone's question in `?subject=` and that is
 * exactly the kind of text this site never forwards to an analytics provider
 * (§49, §50).
 */
export function ContactPageBeacon() {
  useEffect(() => {
    trackEvent("contact_page_view", { page_path: window.location.pathname });
  }, []);

  return null;
}

export default ContactPageBeacon;
