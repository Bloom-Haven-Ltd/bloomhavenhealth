"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

/**
 * ResourceViewBeacon — reports that an article was opened.
 *
 * It renders nothing and exists only so the article page itself can stay a
 * Server Component: this is the single client leaf on the page besides the
 * share controls. The payload is the slug and its category — reading an article
 * is never treated as a health disclosure, and no content or text is sent.
 */
export function ResourceViewBeacon({
  resourceSlug,
  category,
}: {
  resourceSlug: string;
  category: string;
}) {
  useEffect(() => {
    trackEvent("resource_view", { resource_slug: resourceSlug, category });
  }, [resourceSlug, category]);

  return null;
}
