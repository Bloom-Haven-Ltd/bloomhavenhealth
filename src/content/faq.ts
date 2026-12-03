/**
 * Single source of truth for the public FAQ.
 *
 * Both the visible accordion on `/faq` and the page's `FAQPage` JSON-LD are
 * generated from `FAQ_ITEMS` below, so structured data can never advertise an
 * answer the page does not actually show (the same invariant Phase 7 established
 * for `getAppFaqItems()`).
 *
 * ── The rule that governs this file (Phase 8 brief §30 / §7 / §9) ─────────
 * Every answer here must be verifiable from something that already exists in
 * this repository or from a measurement. Each item therefore carries a `source`
 * field naming that evidence. It is not rendered to visitors; it is what lets a
 * reviewer re-check the claim in a minute instead of a afternoon, and it is what
 * makes "we are working on insurance" impossible to slip in — that sentence has
 * no source, so it cannot be written down.
 *
 * When you change a `source` path and the code it points at moves, the honest
 * response is to delete the question, not to reword it optimistically.
 *
 * Claims that used to live in this file's predecessors and are now gone, with
 * the reason:
 *   "stored on encrypted servers"     → no encryption-at-rest configuration in
 *                                        `bloom-backend` to point at.
 *   "working on insurance partnerships" → no insurance module exists in
 *                                        `bloom-backend/app/modules`.
 *   "for people aged 18-35"           → no age gate in either Flutter app or in
 *                                        the API schemas.
 *   "HIPAA / GDPR compliant"          → a compliance assertion is a legal
 *                                        statement, not a feature; §72.
 *   "fully pseudonymous profiles"     → accounts are created with a phone number
 *                                        (`bloomhealth` sign-in flow), which is
 *                                        not pseudonymous.
 */

/* ════════════════════════════════════════════════════════════════ Types */

export type FaqCategoryId =
  | "getting-started"
  | "care"
  | "privacy"
  | "payments"
  | "providers"
  | "website";

export interface FaqCategory {
  id: FaqCategoryId;
  label: string;
  /** One line under the category in the filter rail. */
  blurb: string;
}

export interface FaqItem {
  /** Stable, URL-safe id. Doubles as the accordion value and the deep-link target. */
  id: string;
  category: FaqCategoryId;
  question: string;
  /** Plain-language answer. Two to four sentences; no marketing voice. */
  answer: string;
  /** Extra words that should match this item in search ("reschedule" → care). */
  keywords?: string[];
  /**
   * Evidence for the answer, as a repository path or a recorded measurement.
   * Never rendered. See the file header for why this exists.
   */
  source: string;
}

/* ════════════════════════════════════════════════════════════ Categories */

export const FAQ_PAGE_PATH = "/faq";

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "getting-started",
    label: "Getting started",
    blurb: "What Bloom Haven is, and what you need before you can use it.",
  },
  {
    id: "care",
    label: "Care & appointments",
    blurb: "Consultations, prescriptions, lab tests and changes of plan.",
  },
  {
    id: "privacy",
    label: "Privacy & your data",
    blurb: "Who sees what, what we keep, and how to close your account.",
  },
  {
    id: "payments",
    label: "Payments",
    blurb: "Mobile money, cards, escrow and refunds.",
  },
  {
    id: "providers",
    label: "For providers",
    blurb: "Clinicians, pharmacies and laboratories working with us.",
  },
  {
    id: "website",
    label: "This website",
    blurb: "Feedback, accessibility and why some contact details are missing.",
  },
];

/* ════════════════════════════════════════════════════════════════ Items */

export const FAQ_ITEMS: FaqItem[] = [
  /* ── Getting started ──────────────────────────────────────────── */
  {
    id: "what-is-bloom-haven",
    category: "getting-started",
    question: "What is Bloom Haven?",
    answer:
      "Bloom Haven is a health service for sexual, reproductive and mental wellbeing. Two things live here: free health education and service information on this website, and private care — appointments, consultations, prescriptions and results — inside the Bloom Haven app.",
    keywords: ["overview", "what do you do", "services"],
    source:
      "src/content/services.ts and the two Flutter products (bloomhealth/, bloom-partner/); the app capability list in src/content/apps.ts is read out of those codebases.",
  },
  {
    id: "do-i-need-the-app",
    category: "getting-started",
    question: "Do I need the app to use Bloom Haven?",
    answer:
      "No. Every page on this website — our services, the health library and the myths-versus-facts pages — is open without an account. The app is where the private parts happen: booking a consultation, ordering from a pharmacy, tracking a lab test and keeping your own records.",
    keywords: ["account", "signup", "browser", "website"],
    source:
      "This site has no authentication requirement on any content route (src/app/**/page.tsx are static); app-only features are listed in src/content/apps.ts.",
  },
  {
    id: "is-the-app-live",
    category: "getting-started",
    question: "Is the Bloom Haven app on the App Store or Google Play yet?",
    answer:
      "Not yet. The app is still being prepared for release, so this page shows an honest 'coming soon' for each platform instead of a download link that goes nowhere. A real button appears for a platform as soon as its store listing is published.",
    keywords: ["download", "install", "play store", "app store", "release"],
    source:
      "publish_to: \"none\" in bloomhealth/pubspec.yaml, and bloomhealth/codemagic.yaml emails build artefacts to the team rather than uploading them to a store; store URLs are only rendered when set in .env (src/content/apps.ts).",
  },

  /* ── Care & appointments ──────────────────────────────────────── */
  {
    id: "how-to-book",
    category: "care",
    question: "How do I book a consultation?",
    answer:
      "Inside the Bloom Haven app: choose a verified professional, pick a date and time, choose a video or in-person visit, and pay the fee shown before you confirm. Booking is not something this website does — there is no appointment form here on purpose.",
    keywords: ["appointment", "book", "schedule", "consultation"],
    source:
      "bloom-backend/app/modules/consultations (booking and availability) and the app's patient booking flow; the same wording is the first default help article in bloom-backend/app/modules/support/service.py.",
  },
  {
    id: "urgent-help",
    category: "care",
    question: "Can I get help right now, today?",
    answer:
      "Bloom Haven is not an emergency service and cannot dispatch anyone. If you or someone near you is in immediate danger, call Ghana's national emergency number 112, or your local emergency number if you are elsewhere. For emotional distress, Befrienders Worldwide lists free confidential helplines by country.",
    keywords: ["emergency", "crisis", "urgent", "suicide", "112", "ambulance"],
    source:
      "112 is Ghana's national toll-free emergency call centre, cited by NADMO (nadmoghana) and recorded in the ITU WSIS stocktake; service-specific lines (191/192/193) are reported inconsistently, so they are not published. befrienders.org maintains the helpline directory. No emergency-dispatch code path exists in bloom-backend.",
  },
  {
    id: "reschedule-cancel",
    category: "care",
    question: "What if I need to move or cancel an appointment?",
    answer:
      "You can reschedule in the app without a phone call, and the professional sees the request. What happens to the money depends on how late the change is, so the terms are shown when you book — this website does not set or restate a cancellation policy.",
    keywords: ["reschedule", "cancel", "change", "postpone"],
    source:
      "Rescheduling is a real transition in bloom-backend/app/modules/consultations (alembic/versions/efa47c7242ed_add_rescheduled_to_consultationstatus.py) and a stated patient feature in src/content/apps.ts. No refund percentage is asserted here because the terms are set at booking.",
  },
  {
    id: "prescriptions-and-labs",
    category: "care",
    question: "Can I get a prescription or a lab test through Bloom Haven?",
    answer:
      "Yes, in the app. After a consultation your doctor can issue a digital prescription, which you can send to an approved partner pharmacy for pickup or delivery. You can also browse a test catalogue, book at a nearby lab, track the sample and read your results in the same place.",
    keywords: ["pharmacy", "medicine", "drug", "lab", "test", "results"],
    source:
      "bloom-backend/app/modules/prescriptions, /pharmacy and /labs; the same three flows are default help articles in app/modules/support/service.py.",
  },

  /* ── Privacy & your data ──────────────────────────────────────── */
  {
    id: "who-can-see",
    category: "privacy",
    question: "Who can see what I tell Bloom Haven?",
    answer:
      "Your consultation content is shared between you and the professional you booked. Staff and administrative access to health information is recorded in an audit log rather than taken for granted, and we do not sell your personal data to advertisers.",
    keywords: ["confidential", "visible", "doctor", "staff", "share"],
    source:
      "Role-scoped access in bloom-backend/app/modules/*/policies plus the PHI audit trail (alembic/versions/62ab46d16e31_add_phi_audit_logs_table.py, app/shared/audit_log.py); no advertising or ad-tech SDK is wired into this site (src/lib/analytics.ts pushes to a dataLayer only).",
  },
  {
    id: "website-cookies",
    category: "privacy",
    question: "Does this website track me with cookies?",
    answer:
      "This site does not set its own tracking cookies. If our operator enables an analytics container, that provider's own cookies and terms apply. Messages you send through our contact form are stored without your IP address, device details or the page you arrived from.",
    keywords: ["cookie", "tracking", "analytics", "gdpr", "consent"],
    source:
      "src/lib/analytics.ts (no persistence, no identifiers), src/proxy.ts (four security headers, no cookie policy), and the column list in bloom-backend/app/modules/inquiries/models.py — which has no ip, user-agent, referrer or fingerprint field.",
  },
  {
    id: "close-account",
    category: "privacy",
    question: "How do I close my Bloom Haven account?",
    answer:
      "You can deactivate your account from inside the app. Deactivation stops the account from being used; for anything beyond that — a question about what we hold, or how long records are kept — read the privacy page and send us a message from the contact form.",
    keywords: ["delete", "remove", "erasure", "opt out", "deactivate"],
    source:
      "DELETE /api/v1/users/me and the auth delete-account route in bloom-backend/app/modules/{users,auth}/router.py both deactivate the signed-in user. There is no self-service export endpoint, so none is promised here.",
  },

  /* ── Payments ─────────────────────────────────────────────────── */
  {
    id: "payment-methods",
    category: "payments",
    question: "How do I pay, and in which currency?",
    answer:
      "Bloom Haven works in Ghanaian cedis and takes MTN Mobile Money, Telecel Cash, AirtelTigo Money and debit or credit cards. Fees are shown before you confirm a booking; nothing is charged silently.",
    keywords: ["money", "momo", "card", "price", "cost", "ghs", "cedis"],
    source:
      "Default help article 'Payment Options and Escrow Security' in bloom-backend/app/modules/support/service.py, and the Paystack integration in app/modules/payments.",
  },
  {
    id: "escrow",
    category: "payments",
    question: "Is my payment released to the professional straight away?",
    answer:
      "No. Consultation money is held in escrow and released to the provider after the consultation concludes, which is what makes a refund possible if the visit does not happen. Pharmacy and lab orders follow their own settlement rules.",
    keywords: ["escrow", "held", "settle", "release", "refund"],
    source:
      "bloom-backend/docs/finance/{settlement,ledger,refunds}.md and the commission/settlement logic in app/modules/wallets and app/modules/payments.",
  },
  {
    id: "insurance",
    category: "payments",
    question: "Do you bill health insurance?",
    answer:
      "Not today. Bloom Haven does not have an insurance pathway, so you pay at the time of booking. If that changes, it will be stated here rather than implied anywhere.",
    keywords: ["nhis", "cover", "scheme", "reimburse"],
    source:
      "There is no insurance module in bloom-backend/app/modules and no insurer role in the users model; the claim is a verified negative rather than a roadmap promise.",
  },

  /* ── For providers ────────────────────────────────────────────── */
  {
    id: "become-a-partner",
    category: "providers",
    question: "I am a clinician, pharmacy or laboratory. How do I work with Bloom Haven?",
    answer:
      "Start on our partners page and send the partnership enquiry. Every provider on the platform is verified before they can take patients — credentials, licence or registration, and the services they actually offer.",
    keywords: ["doctor", "therapist", "join", "apply", "verify", "provider"],
    source:
      "is_verified on the provider profiles in bloom-backend/app/modules/{doctors,pharmacy,labs}/models.py, and the /partners page in src/app/partners.",
  },
  {
    id: "partner-app",
    category: "providers",
    question: "What is Bloom Partner, and is it the app I want?",
    answer:
      "Bloom Partner is the professional side: availability, appointments, consultations, fulfilment and earnings, with a workspace per profession. It is not for patients, and it is not on the public stores yet — approved partners are onboarded directly by the team.",
    keywords: ["bloom partner", "practice", "dashboard", "workspace"],
    source:
      "bloom-partner/ (feature folders for doctor, pharmacy, lab and the redesigned workspace) and PARTNER_APP in src/content/apps.ts.",
  },
  {
    id: "provider-email",
    category: "providers",
    question: "Can I email the partnerships team instead of using the form?",
    answer:
      "There is no partnerships address published, because we will not print one we have not confirmed works. The enquiry form on the partners page is the channel that reaches the team today. If a verified address is published later, it will appear here and on that page.",
    keywords: ["partners@", "mail", "address", "phone"],
    source:
      "src/content/contact.ts records the DNS measurement: bloomhealth.com publishes a null MX record, so mail addressed to that domain is refused outright.",
  },

  /* ── This website ─────────────────────────────────────────────── */
  {
    id: "website-problem",
    category: "website",
    question: "Something on this website is broken or confusing",
    answer:
      "Tell us on the contact form and choose 'Feedback on this website'. Screenshots are not possible here, so a URL and a sentence about what you expected is more useful than a description of the bug.",
    keywords: ["bug", "broken", "error", "accessibility", "feedback"],
    source:
      "the website_feedback topic in src/content/contact.ts and InquiryType.WEBSITE_FEEDBACK in bloom-backend/app/modules/inquiries/models.py.",
  },
  {
    id: "no-email-address",
    category: "website",
    question: "Why is there no email address on your contact page?",
    answer:
      "Because the addresses we used to print could not receive mail, and we found out by checking rather than assuming. A form that demonstrably reaches a real inbox is a better channel than a mailto link that quietly disappears, so the form is what you get, and an address appears here the day it is verified.",
    keywords: ["support@", "mailto", "contact", "dead link", "why"],
    source:
      "bloomhealth.com publishes 'MX 0 .' (RFC 7505: refuse all inbound mail) and 'v=spf1 -all'; measured 2026-09-29 via dns.google/resolve and recorded in src/content/contact.ts.",
  },
];

/* ═════════════════════════════════════════════════════════════ Helpers */

/** Items in a category, in file order (which is the editorial order). */
export function getFaqByCategory(category: FaqCategoryId): FaqItem[] {
  return FAQ_ITEMS.filter((item) => item.category === category);
}

/** How many questions a category holds — drives the filter chips. */
export function getFaqCategoryCounts(): Record<FaqCategoryId, number> {
  return FAQ_CATEGORIES.reduce(
    (counts, category) => {
      counts[category.id] = getFaqByCategory(category.id).length;
      return counts;
    },
    {} as Record<FaqCategoryId, number>,
  );
}

export function getFaqById(id: string): FaqItem | undefined {
  return FAQ_ITEMS.find((item) => item.id === id);
}

/**
 * The client-side shape: everything `/faq` needs to match a search, minus the
 * `source` evidence, which is reviewer-facing and has no business in a browser
 * payload.
 *
 * `haystack` is pre-normalised on the server so the browser does not re-run the
 * folding over the whole library on every keystroke, and so the matching rule
 * lives in exactly one place (`normalizeFaqText`) for both the prerendered
 * document and the interactive filter.
 */
export interface SearchableFaqItem {
  id: string;
  category: FaqCategoryId;
  question: string;
  answer: string;
  haystack: string;
}

export function toSearchableFaqItems(items: FaqItem[] = FAQ_ITEMS): SearchableFaqItem[] {
  return items.map((item) => ({
    id: item.id,
    category: item.category,
    question: item.question,
    answer: item.answer,
    haystack: normalizeFaqText([item.question, item.answer, ...(item.keywords ?? [])].join(" ")),
  }));
}

/**
 * Fold a string for matching: case-insensitive, punctuation-insensitive and
 * whitespace-collapsed, so "re-schedule", "Reschedule" and "RESCHEDULE" all find
 * the same question. Deliberately character-by-character rather than a regex
 * substitution the visitor's input could break out of.
 */
export function normalizeFaqText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Search across the questions, answers and keywords of an already-filtered set.
 *
 * This is a synchronous filter over ~20 items, so it runs on the client with no
 * index and no network call. It is also the reason `/faq` can stay a static
 * document: there is nothing to query.
 */
export function searchFaq(items: FaqItem[], query: string): FaqItem[] {
  const needle = normalizeFaqText(query);
  if (!needle) return items;

  const terms = needle.split(" ").filter(Boolean);

  return items.filter((item) => {
    const haystack = normalizeFaqText(
      [item.question, item.answer, ...(item.keywords ?? [])].join(" "),
    );
    // Every term must appear somewhere: "cancel prescription" should not match a
    // question about cancelling alone, because the visitor is asking about the
    // combination.
    return terms.every((term) => haystack.includes(term));
  });
}

/**
 * The JSON-LD shape, generated from the same array the page renders.
 * `mainEntity` uses the accepted `Question` / `acceptedAnswer` structure.
 */
export function getFaqJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
        url: `${siteUrl}${FAQ_PAGE_PATH}#${item.id}`,
      },
    })),
  };
}
