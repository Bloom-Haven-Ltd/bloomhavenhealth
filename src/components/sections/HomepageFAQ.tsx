/**
 * Section 11 — Homepage FAQ (client component for accordion interaction).
 */
"use client";

import { Accordion, AccordionItem } from "@/components/ui/Accordion";

const FAQS = [
  {
    id: "what-is-bloom",
    q: "What is Bloom Haven Health?",
    a: "Bloom is a digital health platform that gives young adults private access to healthcare services — including sexual health, mental wellness, telehealth consultations and pharmacy support — all from their phone.",
  },
  {
    id: "who-can-use",
    q: "Who can use Bloom?",
    a: "Bloom is designed for young adults and anyone who values private, judgment-free access to healthcare. You do not need a referral or existing patient record to get started.",
  },
  {
    id: "how-access",
    q: "How do I access care?",
    a: "Download the Bloom app, create an account, and choose the service you need. You can chat with a clinician, book a video consultation, or find a nearby pharmacy.",
  },
  {
    id: "is-private",
    q: "Is my information private?",
    a: "Yes. Your identity and health history are never shared without your explicit consent. Data in transit is encrypted via TLS, and we do not sell personal information to advertisers.",
  },
  {
    id: "emergency",
    q: "Is Bloom an emergency service?",
    a: "No. Bloom is not equipped for medical emergencies. If you are experiencing a life-threatening situation, contact your local emergency services or go to the nearest hospital immediately.",
  },
];

export function HomepageFAQ() {
  return (
    <section className="bg-background-muted py-section" aria-labelledby="faq-heading">
      <div className="container-page">
        <div className="mx-auto max-w-prose text-center mb-block">
          <p className="eyebrow mb-2">Common questions</p>
          <h2
            id="faq-heading"
            className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
          >
            Everything you need to know before getting started.
          </h2>
        </div>
        <div className="mx-auto max-w-2xl">
          <Accordion multiple>
            {FAQS.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id} label={faq.q}>
                <p className="text-body-sm leading-relaxed text-text-secondary">{faq.a}</p>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
