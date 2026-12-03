"use client";

import { Accordion, AccordionItem } from "@/components/ui/Accordion";
import { getAppFaqItems, type AppId } from "@/content/apps";
import { trackEvent } from "@/lib/analytics";

/**
 * AppFAQ — answers that already have support elsewhere (brief §30).
 *
 * Every question here is one a visitor can actually be stuck on, and every
 * answer is traceable: the store status comes from the app configuration, the
 * sign-in flow from the auth screens in the Flutter app, the pricing and
 * confidentiality lines from the published FAQ and services pages. Anything we
 * could not answer truthfully — ratings, download counts, device requirements,
 * release dates — is simply not asked here.
 *
 * The visible list and the `FAQPage` structured data on the page are both
 * generated from `APPS`, so a search engine can never be told something the
 * page does not say.
 */
const APP_LABEL: Record<AppId, string> = { patient: "Patient", partner: "Partner" };

export function AppFAQ() {
  const items = getAppFaqItems();

  return (
    <Accordion
      multiple
      onItemToggle={(value, isOpen) => {
        const app = value.split("-")[0] as AppId;
        trackEvent(isOpen ? "faq_open" : "faq_close", { app_type: app, section: "app-download" });
      }}
    >
      {items.map((item, index) => {
        const value = `${item.app}-faq-${index}`;
        return (
          <AccordionItem
            key={value}
            value={value}
            label={item.question}
            icon={
              <span className="rounded-full border border-border px-2 py-0.5 text-label font-semibold uppercase tracking-[0.06em] text-text-muted">
                {APP_LABEL[item.app]}
              </span>
            }
          >
            <p>{item.answer}</p>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}

export default AppFAQ;
