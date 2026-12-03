"use client";

import { useCallback } from "react";
import { Accordion, AccordionItem } from "@/components/ui/Accordion";
import { trackEvent } from "@/lib/analytics";

interface Faq {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  faqs: Faq[];
  /** Optional service context for privacy-conscious analytics. */
  serviceSlug?: string;
  serviceName?: string;
}

export function FaqAccordion({ faqs, serviceSlug, serviceName }: FaqAccordionProps) {
  const handleToggle = useCallback(
    (_value: string, isOpen: boolean) => {
      if (!isOpen || !serviceSlug) return;
      trackEvent("service_faq_open", {
        service_slug: serviceSlug,
        service_name: serviceName ?? serviceSlug,
      });
    },
    [serviceSlug, serviceName],
  );

  return (
    <Accordion multiple onItemToggle={handleToggle}>
      {faqs.map((faq, i) => (
        <AccordionItem key={i} value={`faq-${i}`} label={faq.question}>
          <p className="text-body-sm leading-relaxed text-text-secondary">{faq.answer}</p>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
