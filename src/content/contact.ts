/**
 * Single source of truth for how a visitor reaches Bloom Haven.
 *
 * Every mailto link, support address, topic dropdown, response expectation and
 * emergency block on the site reads from here — no component is allowed to
 * hardcode an address, a phone number or a reply-time promise.
 *
 * ── The rule that governs this file (Phase 8 brief §7 / §64) ──────────────
 * A contact channel only appears on this site if it is *verified to work*.
 * There are no placeholder addresses and no fallback to an address that has not
 * been confirmed. Until a channel is verified, the UI shows the form, and says
 * plainly that the form is how to reach us.
 *
 * ── Why that rule is here, with the evidence ──────────────────────────────
 * Measured against live DNS on 2026-09-29 (Google DNS-over-HTTPS, `dns.google/resolve`):
 *
 *   bloomhealth.com   MX  "0 ."
 *       → an RFC 7505 null-MX record: the domain explicitly declares that it
 *         accepts no inbound mail at all. Nothing sent here is ever delivered.
 *   bloomhealth.com   TXT "v=spf1 -all"
 *       → no host on the internet is permitted to send mail as this domain.
 *   bloomhavenhealth.com
 *       → NXDOMAIN (the domain does not resolve; it appears only as a made-up
 *         API host in a `bloom-partner` test fixture).
 *   mybloomhaven.com  MX "10 mybloomhaven-com.mail.protection.outlook.com"
 *       → a real, mail-enabled Microsoft 365 domain, used operationally by this
 *         organisation (`SENDGRID_FROM_EMAIL` and the Flutter checkout fallback
 *         both address it). We cannot however confirm that any specific
 *         mailbox — `support@`, `hello@`, anything — exists there.
 *
 * So the two addresses this site used to print (`support@bloomhealth.com`,
 * `partners@bloomhealth.com`) were provably undeliverable: a visitor could send
 * a request for help into a domain that refuses all mail, and never learn it
 * failed. That is the same defect class as Phase 7's placeholder store URLs, and
 * it is worse here, because the visitor was asking for help.
 *
 * The fix is the same shape: an address exists when an operator sets the
 * environment variable, and setting it is the only action needed to turn the
 * channel on.
 *
 *   NEXT_PUBLIC_SUPPORT_EMAIL=…      (renders the general support address)
 *   NEXT_PUBLIC_PARTNERS_EMAIL=…     (renders the partnerships address)
 *
 * An unset variable renders nothing. It does not render a guess.
 *
 * ── There is no newsletter on this site ───────────────────────────────────
 * Brief §36: only offer a subscription when real mailing infrastructure exists.
 * It does not. `bloom-backend` has no email transport (the SendGrid settings in
 * `app/config.py` are unread by any code path; `auth/service.py` still carries
 * the comment "In production: send email via SendGrid"), there is no subscriber
 * table, no double opt-in and no unsubscribe handling. Rendering a form would
 * mean collecting addresses we cannot keep and cannot honour. If a real provider
 * is wired up later, the form belongs behind an explicit config flag and the
 * privacy page must be updated in the same change.
 */

/* ════════════════════════════════════════════════════════════ Channels */

/**
 * A contact channel that has been verified to exist. `null` everywhere in this
 * module means "not configured yet", which the UI renders as the absence of a
 * link — never as a dead one.
 */
function readEnvAddress(envKey: string): string | null {
  const raw = process.env[envKey]?.trim();
  if (!raw) return null;
  // A bare sanity check, not a validator: an address with no `@` is a mis-set
  // variable, and rendering it would put a broken link in front of someone
  // looking for help. Real validation happens where the value is used.
  if (!raw.includes("@") || /\s/.test(raw)) {
    console.warn(`[contact] ${envKey} does not look like an email address and has been ignored: ${raw}`);
    return null;
  }
  return raw;
}

/** General support address, or `null` when none has been verified. */
export const SUPPORT_EMAIL: string | null = readEnvAddress("NEXT_PUBLIC_SUPPORT_EMAIL");

/** Partnerships address, or `null` when none has been verified. */
export const PARTNERS_EMAIL: string | null = readEnvAddress("NEXT_PUBLIC_PARTNERS_EMAIL");

/**
 * The one channel that is always real: the form on `/contact`, which writes to
 * the organisation's `public_inquiries` table in `bloom-backend`. Path-only, so
 * it is usable in `Link` and in analytics `page_path` without a host.
 */
export const CONTACT_FORM_PATH = "/contact";
export const PARTNER_INQUIRY_PATH = "/partners";

/** The inquiry's home in the staff inbox (`bloomdashboard`), for internal docs. */
export const INQUIRY_INBOX_ROUTE = "/inquiries";

/**
 * How a visitor should judge whether a channel is worth using. Order matters:
 * the form is first because it is the only channel with a delivery guarantee.
 */
export type ContactChannelKind = "form" | "email";

export interface ContactChannel {
  kind: ContactChannelKind;
  label: string;
  description: string;
  /** `null` when there is nothing verified to link to. */
  href: string | null;
  /** `true` only when a real inbound mailbox has been configured. */
  available: boolean;
}

export function getContactChannels(): ContactChannel[] {
  return [
    {
      kind: "form",
      label: "Send us a message",
      description:
        "The form below reaches the Bloom Haven team directly. It is the fastest way to get a real reply.",
      href: CONTACT_FORM_PATH,
      available: true,
    },
    {
      kind: "email",
      label: "Email us",
      description: "For people who would rather write in their own mail app.",
      href: SUPPORT_EMAIL ? `mailto:${SUPPORT_EMAIL}` : null,
      available: SUPPORT_EMAIL !== null,
    },
  ];
}

/** Channels that can actually be used today — what the page renders. */
export function getAvailableContactChannels(): ContactChannel[] {
  return getContactChannels().filter((channel) => channel.available && channel.href);
}

/* ════════════════════════════════════════════════════════════ Topics */

/**
 * Values are the wire contract with `InquiryType` in
 * `bloom-backend/app/modules/inquiries/models.py` — the backend rejects anything
 * else. Labels are for visitors; keep them in the visitor's language, not the
 * inbox's.
 *
 * There is deliberately no "medical emergency" and no "report a symptom" topic:
 * a web form is not a clinical intake, and offering either would invite the exact
 * message nobody is watching (§32, §38).
 */
export type InquiryTopic =
  | "general"
  | "partnership"
  | "business"
  | "website_feedback"
  | "app_question"
  | "media_press"
  | "other";

export interface InquiryTopicOption {
  value: InquiryTopic;
  label: string;
  /** Shown as the field's helper text when the topic is chosen. */
  hint: string;
}

export const INQUIRY_TOPICS: InquiryTopicOption[] = [
  {
    value: "general",
    label: "A question about Bloom Haven",
    hint: "Anything about how the service works.",
  },
  {
    value: "app_question",
    label: "Something about the apps",
    hint: "Installation, sign-in, or what a feature is for.",
  },
  {
    value: "partnership",
    label: "Working with us as a provider",
    hint: "You are a clinician, pharmacy or laboratory.",
  },
  {
    value: "business",
    label: "A business or partner enquiry",
    hint: "Employer wellness, insurance, research or press partnerships.",
  },
  {
    value: "website_feedback",
    label: "Feedback on this website",
    hint: "Something confusing, broken or missing here.",
  },
  {
    value: "media_press",
    label: "Press or media",
    hint: "You are writing about Bloom Haven.",
  },
  {
    value: "other",
    label: "Something else",
    hint: "Just write it in your own words.",
  },
];

export function getTopicLabel(value: InquiryTopic): string {
  return INQUIRY_TOPICS.find((topic) => topic.value === value)?.label ?? value;
}

/* ════════════════════════════════════════════════════════ Field limits */

/**
 * Mirrors the limits enforced by the backend, stated once so the client and the
 * server cannot disagree about what "too long" means.
 */
export const INQUIRY_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  messageMin: 10,
  messageMax: 5000,
  organizationMax: 150,
} as const;

/* ════════════════════════════════════════════════ What we do and do not promise */

/**
 * There is no response-time promise on this site.
 *
 * Nothing in the repository measures or guarantees turnaround: the in-app
 * `SupportTicket` system has no SLA field, and `public_inquiries` records a
 * `first_responded_at` timestamp so the team can *measure* response time — not so
 * the website can promise one. A "within two working days" line used to sit in
 * `ContactForm.tsx`; it was written by nobody in particular and would have become
 * a commitment the moment a visitor quoted it back. Until the team states an SLA
 * in writing, the copy says only what is true.
 */
export const RESPONSE_EXPECTATION = {
  headline: "We read every message ourselves",
  note: "A person on the Bloom Haven team picks up what you send and replies to the address you give us.",
} as const;

/**
 * Shown above the message field. This is the honesty hinge of the whole form:
 * the one field that could accidentally become a medical record is the one we
 * warn people away from, and the warning tells them where to go instead.
 */
export const MESSAGE_GUIDANCE = {
  ask: "Tell us what you need in a sentence or two.",
  avoid:
    "Please do not include symptoms, diagnoses, test results or any other health details — this form is not a clinical record and is not monitored as one.",
  instead:
    "If you are unwell right now, use the Bloom Haven app once it is on your store, or speak to a pharmacist or clinic near you.",
} as const;

/**
 * What the form keeps, why, and where the visitor can read the long version.
 *
 * Brief §72: a form must not collect anything the privacy policy does not
 * explain. These bullets are a summary of the columns in `public_inquiries`
 * (`bloom-backend/app/modules/inquiries/models.py`) — if a column is added there,
 * this list and `/privacy` both have to change in the same review.
 */
export const DATA_COLLECTED = {
  intro: "Here is exactly what your message keeps:",
  items: [
    "Your name and email address — so we can reply.",
    "Your phone number or organisation, only if you choose to add them.",
    "The message itself, the topic you chose, and which page you sent it from.",
  ],
  /**
   * Added to the list above on `/partners` only, because the partnership form
   * asks for more and §72 is about disclosing what is actually taken.
   */
  partnerItems: [
    "On the partnership form, also the type of organisation you work with and the kind of partnership you have in mind.",
  ],
  excludes: [
    "No IP address, device details, cookies or referral information is stored with your message.",
    "No password, no account, no payment details — never send those here.",
  ],
  policyHref: "/privacy",
} as const;

/* ════════════════════════════════════════════════════ Emergency guidance */

/**
 * Emergency and crisis support.
 *
 * The numbers below were checked, which is why there is only one of them:
 *   * 112 is Ghana's national toll-free emergency number, operated as a public
 *     emergency call centre (cited by NADMO — Ghana's national disaster
 *     management organisation — and recorded in the ITU WSIS stocktake).
 *   * The country's service-specific lines (police 191, fire 192, ambulance 193)
 *     are reported inconsistently across sources, and an earlier version of this
 *     page printed "112 / 911" — 911 is North American and would be wrong for
 *     almost every visitor here. Rather than publish numbers we cannot stand
 *     behind, the page names the one number that works nationally and defers to
 *     the visitor's own local emergency services everywhere else.
 *   * For emotional distress we link to Befrienders Worldwide, which maintains a
 *     directory of confidential helplines by country, instead of asserting a
 *     crisis line of our own that we could not staff.
 *
 * Bloom Haven is not an emergency service and does not present itself as one.
 */
export const EMERGENCY_GUIDANCE = {
  title: "If this is an emergency",
  body: "Bloom Haven is not an emergency service and cannot dispatch help. If you, or someone with you, is in immediate danger — or you are having thoughts of ending your life — contact emergency services now. Do not use this form to ask for urgent help.",
  primary: {
    label: "Call 112",
    description: "Ghana's national toll-free emergency number, for an ambulance, the police or the fire service.",
    href: "tel:112",
  },
  secondary: {
    label: "Outside Ghana, use your local emergency number",
    description:
      "Every country has its own. If you are travelling, your government's travel advice page lists the number that works where you are.",
    href: null,
  },
  crisis: {
    label: "Find a confidential helpline near you",
    description:
      "Befrienders Worldwide lists free, confidential emotional support lines by country, including lines you can call at 3am.",
    href: "https://befrienders.org/",
  },
} as const;
