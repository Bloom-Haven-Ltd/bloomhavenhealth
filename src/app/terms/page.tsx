/**
 * /terms — Bloom Haven Health Terms of Service.
 *
 * Server Component: no client JavaScript. Legal pages must render without
 * hydration so crawlers and cautious visitors see the full text immediately.
 *
 * Content mirrors TERMS_OF_SERVICE.md (root of the monorepo), structured into
 * React sections for consistent design-system rendering. The canonical source
 * is the markdown file; update both when terms change.
 */
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";
import { AppLink } from "@/components/ui/Link";
import { SITE_URL } from "@/lib/site";

/* ──────────────────────────────────────────────────────────── SEO */

const CANONICAL = "/terms";

export const metadata: Metadata = {
  title: "Terms of Service | Bloom Haven Health",
  description:
    "The terms and conditions governing your use of Bloom Haven Health's patient app, partner app, public website, and connected services.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Terms of Service | Bloom Haven Health",
    description:
      "Read the legally binding Terms of Service for Bloom Haven Health — covering telemedicine consultations, pharmacy orders, payments, provider obligations, and your rights under Ghanaian law.",
    url: `${SITE_URL}${CANONICAL}`,
  },
};

/* ──────────────────────────────────────────────────── Page content */

interface TermsSection {
  id: string;
  title: string;
  body: readonly string[];
  list?: readonly string[];
  subsections?: readonly { title: string; body: readonly string[] }[];
}

const SECTIONS: TermsSection[] = [
  {
    id: "agreement",
    title: "1. Agreement to Terms",
    body: [
      "These Terms of Service (\"Terms\") constitute a legally binding agreement between you (\"User\", \"you\", or \"your\") and Bloom Haven Health (\"Bloom Haven\", \"we\", \"us\", or \"our\").",
      "By creating an account, downloading, accessing, or using any part of the Bloom Haven ecosystem — including the Bloom Haven Patient Mobile App (iOS & Android), the Bloom Partner App, the Bloom USSD Gateway, or the Bloom Haven Public Website — you agree to be bound by these Terms and our Privacy Policy.",
      "If you do not agree to these Terms, you must not access or use any part of the Bloom Haven ecosystem.",
    ],
  },
  {
    id: "emergency",
    title: "2. Emergency Medical Disclaimer",
    body: [
      "CRITICAL NOTICE — NOT FOR MEDICAL EMERGENCIES: Bloom Haven Health is a digital health, telemedicine, and triage platform. It is not designed, intended, or licensed for acute or life-threatening medical emergencies.",
      "If you believe you are experiencing a life-threatening medical emergency, severe bleeding, acute chest pain, anaphylaxis, sudden loss of consciousness, or a severe psychiatric or self-harm crisis: In Ghana, call 193 (National Ambulance Service) or 112 (General Emergency) immediately, or proceed to the casualty/emergency department of the nearest hospital. Outside Ghana, contact your national or local emergency medical dispatch immediately.",
      "Do not disregard, delay, or discontinue professional in-person medical care because of information accessed through our apps, website, or AI Health Assistant.",
    ],
  },
  {
    id: "platform",
    title: "3. Nature of the Platform & The Provider Relationship",
    body: [],
    subsections: [
      {
        title: "3.1 Technology Platform vs. Independent Clinical Practice",
        body: [
          "Bloom Haven Health operates as a digital healthcare technology platform that connects patients with independent, licensed medical practitioners, counselors, registered pharmacies, and accredited diagnostic laboratories.",
          "Healthcare professionals delivering services through the platform are independent practitioners. Each practitioner exercises independent clinical judgment and is solely responsible for their clinical evaluations, diagnoses, treatment recommendations, and prescriptions.",
          "Bloom Haven Health does not practice medicine, prescribe regulated pharmaceutical products, or provide definitive diagnostic testing in its corporate capacity.",
        ],
      },
      {
        title: "3.2 AI Health Assistant & Symptom Checker",
        body: [
          "The automated Bloom AI Health Assistant is an informational triage and digital education tool powered by an OpenAI-compatible multi-provider inference router (utilizing Hugging Face inference models, with Groq and OpenAI fallbacks).",
          "The AI Assistant does not establish a doctor-patient relationship, does not issue binding medical diagnoses, and cannot prescribe drugs. It is designed to assist you in understanding potential health topics, preparing questions for your clinician, and locating appropriate clinical care.",
          "In accordance with enterprise API agreements, your health conversations with the AI Assistant are never used to train public foundation models and are never sold to commercial third parties.",
        ],
      },
    ],
  },
  {
    id: "eligibility",
    title: "4. User Eligibility & Account Management",
    body: [],
    subsections: [
      {
        title: "4.1 Age & Capacity",
        body: [
          "You must be at least 18 years of age to register an independent patient account.",
          "In accordance with public health guidance and clinical duty of care, mature minors seeking confidential sexual, reproductive, or mental health counseling may access educational content and professional guidance within the parameters established by national laws, youth protection frameworks, and healthcare ethics.",
          "Parents or legal guardians may manage profiles for minor dependants under their account.",
        ],
      },
      {
        title: "4.2 Account Registration & Security",
        body: [
          "Registration requires a valid mobile telephone number capable of receiving SMS One-Time Passcodes (OTP). OTP delivery is powered by our multi-provider gateway (BMS Africa, Arkesel, and Twilio).",
          "You agree to provide accurate, current, and truthful personal details, medical history, and contact information. Submitting fraudulent identities or deliberately falsified clinical symptoms compromises patient safety and is strictly prohibited.",
          "You are responsible for safeguarding your login credentials, device security, and OTP codes. You must promptly notify support@bloomhavenhealth.com of any suspected unauthorized access.",
        ],
      },
    ],
  },
  {
    id: "telehealth",
    title: "5. Telehealth Consultations & Real-Time Communications",
    body: [],
    subsections: [
      {
        title: "5.1 Telemedicine Consultations via Agora RTC",
        body: [
          "Consultations are conducted via encrypted real-time video and audio (powered by Agora RTC) or secure clinical messaging.",
          "Consultations are live, ephemeral communications. Bloom Haven does not record, store, or transcribe video or audio sessions. Only session metadata (session duration, timestamps, channel ID, and join/leave events) is recorded in our database.",
          "You acknowledge that remote clinical evaluations have inherent diagnostic limitations compared to physical, in-person examinations. Attending clinicians reserve the right to recommend or mandate an in-person clinic or hospital visit if your condition cannot be safely evaluated remotely.",
        ],
      },
      {
        title: "5.2 Appointments, Cancellations & Rescheduling",
        body: [
          "Patients and practitioners must attend scheduled video/audio consultations on time.",
          "Patients may reschedule or cancel appointments up to two (2) hours prior to the scheduled consultation time for a full credit or refund. Cancellations made within two (2) hours of the start time or failures to attend without prior notice (\"no-shows\") may be subject to a cancellation fee or forfeiture of the consultation fee.",
          "If a healthcare professional is unable to fulfill a scheduled consultation, the patient will receive a full refund or the option to rebook with another practitioner immediately at no additional charge.",
        ],
      },
    ],
  },
  {
    id: "pharmacy",
    title: "6. E-Prescriptions, Pharmacy Orders & Deliveries",
    body: [
      "Attending licensed physicians issue structured electronic prescriptions through the Bloom Partner interface only when clinically justified. Prescriptions are transmitted directly to partner pharmacies selected by the patient or dispatched via the Bloom pharmacy fulfillment network.",
      "All partner pharmacies are registered and licensed by the Pharmacy Council of Ghana under the Health Professions Regulatory Bodies Act, 2013 (Act 857). Partner pharmacists possess the statutory duty and discretion to review every prescription for drug interactions, correct dosing, and contraindications.",
      "Regulated medications will never be dispensed without an authentic, valid prescription issued by an authorized practitioner. Uploaded photos of physical prescriptions will be verified prior to fulfillment.",
      "Patients must provide an accurate physical delivery address and a reachable contact telephone number. Perishable, temperature-sensitive, or opened pharmaceuticals cannot be returned once delivered, except where the item delivered is demonstrably defective or mislabeled by the pharmacy.",
    ],
  },
  {
    id: "laboratory",
    title: "7. Diagnostic Laboratory Services",
    body: [
      "Diagnostic test requests ordered by physicians or selected by patients are routed to accredited diagnostic laboratory partners.",
      "Laboratory diagnostic samples are assigned a unique tracking barcode across collection, transport, processing, and validation stages.",
      "Diagnostic reports uploaded by licensed laboratory scientists are made available securely in the patient's medical history portal and shared with the attending physician for clinical interpretation.",
    ],
  },
  {
    id: "payments",
    title: "8. Fees, Payments & Financial Terms",
    body: [
      "All consultation fees, medication prices, lab fees, and delivery charges are displayed transparently in Ghana Cedis (GHS) prior to order confirmation. Prices are inclusive of applicable statutory taxes and levies as required by Ghanaian law (including E-Levy where applicable).",
      "Payments are processed securely through Paystack using Mobile Money (MTN MoMo, Telecel Cash, AT Money) or debit/credit cards (Visa, Mastercard, Verve). Full debit/credit card numbers and CVV codes are tokenized directly through Paystack. Bloom Haven stores only transaction references, amounts in GHS, and payment timestamps.",
      "Healthcare providers, pharmacies, and diagnostic laboratories accrue net earnings (after deduction of platform facilitation commissions) in their secure in-app wallet. Payouts are disbursed to verified provider Mobile Money wallets or commercial bank accounts upon request.",
    ],
  },
  {
    id: "partner-obligations",
    title: "9. Healthcare Professional & Partner Obligations",
    body: [
      "Any healthcare provider, pharmacy, or diagnostic laboratory accessing the Bloom Partner platform warrants that:",
    ],
    list: [
      "They possess an active, unrestricted professional license issued by the Medical and Dental Council (MDC), Pharmacy Council of Ghana, Allied Health Professions Council, or Nurses and Midwives Council under Act 857.",
      "They will document structured SOAP notes for patient encounters and maintain clinical records in accordance with regulatory best practices.",
      "They will maintain strict doctor-patient confidentiality regarding patient health data, communications, and clinical charts in compliance with the Data Protection Act, 2012 (Act 843).",
      "They must notify Bloom Haven immediately if their professional license is suspended, restricted, under disciplinary review, or expired.",
    ],
  },
  {
    id: "prohibited-conduct",
    title: "10. Prohibited Conduct & Community Guidelines",
    body: [
      "When interacting within the Bloom Haven ecosystem (including consultations, chat, reviews, and community forums), you agree NOT to:",
    ],
    list: [
      "Provide false, forged, or misleading personal or medical information.",
      "Harass, threaten, abuse, or use profane language toward healthcare providers, patient support staff, or fellow community members.",
      "Attempt to solicit unauthorized prescriptions for controlled or habit-forming substances.",
      "Share, republish, or screenshot private consultation chats or telehealth calls without explicit written consent.",
      "Distribute unsolicited advertisements, spam, commercial promotions, or medical misinformation.",
      "Probe, scan, tamper with, or reverse-engineer the applications, APIs, or infrastructure.",
      "Impersonate another individual, healthcare professional, or administrative staff member.",
    ],
  },
  {
    id: "ip",
    title: "11. Intellectual Property Rights",
    body: [
      "All software, interfaces, user experience designs, source code, visual branding, logos, trademarks, and educational health content authored by Bloom Haven Health are the exclusive property of Bloom Haven Health or its licensors.",
      "Users are granted a limited, personal, non-exclusive, revocable, and non-transferable license to access the apps for personal, non-commercial healthcare management.",
    ],
  },
  {
    id: "liability",
    title: "12. Limitation of Liability",
    body: ["To the maximum extent permitted by applicable law:"],
    list: [
      "Bloom Haven Health, its directors, officers, employees, and software agents shall not be liable for any indirect, incidental, punitive, special, or consequential damages resulting from your use or inability to use the platform.",
      "Bloom Haven is not liable for any clinical malpractice, negligence, misdiagnosis, or treatment failure committed by independent third-party healthcare professionals, pharmacies, or diagnostic laboratories.",
      "Bloom Haven is not liable for consultation interruptions, dropouts, or delayed SMS OTP deliveries caused by telecommunications network downtime, mobile carrier disruptions, or internet service provider outages.",
      "Bloom Haven Health's total cumulative liability arising out of these Terms or use of the services shall not exceed the total fees paid by you to the platform in the three (3) months preceding the incident.",
    ],
  },
  {
    id: "termination",
    title: "13. Account Termination & Record Retention",
    body: [
      "You may terminate your account at any time from the patient app (Profile > Account Settings > Delete Account, confirmed with your password) or by contacting support@bloomhavenhealth.com.",
      "Termination revokes every active session and stored refresh token, deletes your authentication identity and personal contact data, and marks the record inactive.",
      "In accordance with Ghanaian healthcare laws and medical ethics guidelines, clinical charts, consultation records, prescriptions, and financial transactions are securely archived for the mandatory statutory retention period (typically 5 to 10 years) and are not subject to immediate destruction. See our Privacy Policy for the full deletion mechanism.",
    ],
  },
  {
    id: "governing-law",
    title: "14. Dispute Resolution & Governing Law",
    body: [
      "These Terms and any dispute or claim arising out of or in connection with them shall be governed by and construed in accordance with the laws of the Republic of Ghana.",
      "In the event of any dispute, the parties shall first attempt to resolve the issue amicably through good-faith discussions with Bloom Haven management.",
      "If an amicable resolution cannot be reached within thirty (30) days, the dispute shall be submitted to the exclusive jurisdiction of the competent Courts of the Republic of Ghana.",
    ],
  },
  {
    id: "modifications",
    title: "15. Modifications to Terms",
    body: [
      "We may update these Terms periodically to align with evolving health regulations, new service features, or operational enhancements.",
      "We will notify you of material amendments via in-app banners, push notifications, or registered email at least fourteen (14) days prior to the effective date.",
      "Your continued access or use of Bloom Haven services after updated Terms take effect signifies your acknowledgment and acceptance of the revised terms.",
    ],
  },
  {
    id: "contact",
    title: "16. Contact Information & Legal Department",
    body: [
      "For legal inquiries, terms clarification, or customer dispute resolution, please contact:",
    ],
    list: [
      "Legal & Regulatory Affairs: legal@bloomhavenhealth.com",
      "General Support & Inquiries: support@bloomhavenhealth.com",
      "Privacy Officer: privacy@bloomhavenhealth.com",
      "Healthcare Partner Relations: partners@bloomhavenhealth.com",
      "Postal Address: Bloom Haven Health, Accra, Republic of Ghana",
    ],
  },
];

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Terms of Service", item: `${SITE_URL}${CANONICAL}` },
  ],
};

export default function TermsPage() {
  return (
    <div className="overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* 01 — Header */}
      <section className="section surface-brand" aria-labelledby="terms-heading">
        <div className="container-page">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]} />
          <div className="max-w-[var(--container-prose)] space-y-snug">
            <p className="eyebrow">Legal</p>
            <h1
              id="terms-heading"
              className="font-display text-h1 font-bold leading-tight text-balance text-text-primary"
            >
              Terms of Service
            </h1>
            <p className="text-body-lg leading-relaxed text-text-secondary">
              These Terms of Service govern your use of the Bloom Haven Health ecosystem — including
              our patient and partner mobile apps, public website, USSD gateway, and connected
              services. By using any part of Bloom Haven, you agree to these terms.
            </p>
            <div className="flex flex-wrap gap-4 text-body-sm text-text-muted">
              <span><strong>Effective:</strong> October 26, 2026</span>
              <span><strong>Last Updated:</strong> October 26, 2026</span>
              <span><strong>Jurisdiction:</strong> Republic of Ghana</span>
            </div>
            <Alert
              tone="warning"
              title="Not for medical emergencies"
              className="max-w-[var(--container-prose)]"
            >
              <p>
                In Ghana, call <strong>193</strong> (National Ambulance Service) or{" "}
                <strong>112</strong> (General Emergency) immediately. Outside Ghana, contact your
                local emergency services. Bloom Haven Health is not an emergency response service.
              </p>
            </Alert>
          </div>
        </div>
      </section>

      {/* 02 — Table of contents + sections */}
      <section className="section-tight bg-background" aria-labelledby="terms-detail-heading">
        <div className="container-page space-y-stack">
          <h2 id="terms-detail-heading" className="sr-only">
            Terms of Service — full text
          </h2>

          <nav aria-label="On this page" className="max-w-[var(--container-prose)]">
            <p className="font-display text-body font-bold text-text-primary">On this page</p>
            <ul role="list" className="mt-3 flex flex-wrap gap-2">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-border-strong px-4 text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:text-text-brand"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="max-w-[var(--container-prose)] space-y-6">
            {SECTIONS.map((section) => (
              <Card key={section.id} variant="outlined" className="p-6 sm:p-8">
                <h3
                  id={section.id}
                  className="scroll-mt-24 font-display text-h4 font-bold text-text-primary"
                >
                  {section.title}
                </h3>
                <div className="mt-3 space-y-3">
                  {section.body.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-body leading-relaxed text-text-secondary"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                {section.subsections?.map((sub) => (
                  <div key={sub.title} className="mt-stack">
                    <h4 className="text-body font-bold text-text-primary">{sub.title}</h4>
                    <div className="mt-2 space-y-2">
                      {sub.body.map((paragraph) => (
                        <p
                          key={paragraph}
                          className="text-body leading-relaxed text-text-secondary"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
                {section.list ? (
                  <div className="mt-stack">
                    <ul
                      role="list"
                      className="mt-2 list-disc space-y-1 pl-5 text-body-sm text-text-secondary"
                    >
                      {section.list.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 03 — Exit paths */}
      <section className="section-tight bg-background-muted" aria-labelledby="terms-next-heading">
        <div className="container-page">
          <div className="max-w-[var(--container-prose)] space-y-snug">
            <h2
              id="terms-next-heading"
              className="font-display text-h4 font-bold text-text-primary"
            >
              Related legal pages
            </h2>
            <p className="text-body leading-relaxed text-text-secondary">
              These Terms work alongside our Privacy Policy, which describes exactly what data Bloom
              Haven collects, how it is stored, and what rights you have under the Ghana Data
              Protection Act (Act 843).
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <AppLink variant="cta" href="/privacy">
                Read Privacy Policy
              </AppLink>
              <AppLink variant="inline" href="/contact">
                Contact Bloom Haven
              </AppLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

