/**
 * Configuration for the partnership enquiry pathway on `/partners`.
 *
 * Phase 8 brief §62/§63: a provider who wants to work with Bloom Haven must be
 * able to start that conversation on the page they are already reading, and must
 * be told plainly what starting it does and does not do.
 *
 * ── What this form is, in one sentence ─────────────────────────────────────
 * It is a business development lead. It is not an application, not a contract,
 * not a verification and not an onboarding. Nobody is approved by submitting it,
 * and the copy below says so where a visitor might otherwise assume it. That
 * distinction matters most for clinicians: a form that looked like an application
 * would invite people to disclose credentials and registration numbers into a
 * lead inbox, which is exactly the kind of over-collection §38 rules out.
 *
 * ── Where the values go ────────────────────────────────────────────────────
 * `organization_type` and `partnership_interest` are written into
 * `public_inquiries.organization_type` (50 chars) and
 * `.partnership_interest` (80 chars) in `bloom-backend`, with `channel` set to
 * `website_partner` and `inquiry_type` to `partnership`. The backend accepts any
 * short safe string in those two columns — this file owns the vocabulary, so a
 * reword never needs an API deploy. Values are snake_case identifiers for
 * filtering; the labels are what visitors read.
 */

/* ════════════════════════════════════════════════════════ Organisation types */

export type PartnerOrganizationType =
  | "clinic"
  | "hospital"
  | "pharmacy"
  | "laboratory"
  | "therapy_practice"
  | "community_ngo"
  | "educational_institution"
  | "employer"
  | "insurer"
  | "media"
  | "other";

export interface OrganizationTypeOption {
  value: PartnerOrganizationType;
  label: string;
  /** Shown in the option's helper text on wide viewports; kept short. */
  hint: string;
}

/**
 * Order is the order a visitor is most likely to find themselves in: the three
 * provider kinds the platform actually has workspaces for come first, because
 * they are who this page was written for.
 */
export const ORGANIZATION_TYPES: OrganizationTypeOption[] = [
  { value: "clinic", label: "Clinic or medical practice", hint: "Doctors and nurses seeing patients." },
  { value: "hospital", label: "Hospital or health network", hint: "Multiple sites or departments." },
  { value: "pharmacy", label: "Pharmacy or dispensing group", hint: "Filling prescriptions for patients." },
  { value: "laboratory", label: "Diagnostic laboratory", hint: "Running tests and returning results." },
  { value: "therapy_practice", label: "Therapy or counselling practice", hint: "Mental health and talking therapies." },
  { value: "community_ngo", label: "Non-profit or community organisation", hint: "Outreach, education or advocacy." },
  { value: "educational_institution", label: "School, college or student service", hint: "Health education for a student community." },
  { value: "employer", label: "Employer or workplace programme", hint: "Wellbeing cover for staff." },
  { value: "insurer", label: "Health insurer or micro-insurance", hint: "Cover arrangements for members." },
  { value: "media", label: "Press, media or publishing", hint: "Writing or broadcasting about health." },
  { value: "other", label: "Something else", hint: "Tell us in your own words below." },
];

/* ════════════════════════════════════════════════════════ Interests */

export type PartnershipInterest =
  | "offer_services"
  | "refer_patients"
  | "health_education"
  | "workplace_wellbeing"
  | "coverage_partnership"
  | "research"
  | "press"
  | "other";

export interface PartnershipInterestOption {
  value: PartnershipInterest;
  label: string;
  /**
   * What we would actually do next. This is the field that stops a partnership
   * page becoming a wish list: each option states a concrete shape of
   * collaboration rather than a sentiment.
   */
  detail: string;
}

export const PARTNERSHIP_INTERESTS: PartnershipInterestOption[] = [
  {
    value: "offer_services",
    label: "Provide care through Bloom Haven",
    detail:
      "You would be verified as a provider and work with patients in the Bloom Partner app.",
  },
  {
    value: "refer_patients",
    label: "Refer patients to or from Bloom Haven",
    detail: "A two-way pathway for handing someone's care over with their consent.",
  },
  {
    value: "health_education",
    label: "Run health education with a student or community group",
    detail: "Our library is free and unbranded; sessions and distribution are the conversation.",
  },
  {
    value: "workplace_wellbeing",
    label: "A workplace wellbeing programme",
    detail: "Access for a defined group of people, with an agreement about what is reported back.",
  },
  {
    value: "coverage_partnership",
    label: "Discuss insurance or prepaid cover for care",
    detail: "We do not bill insurance today, so this starts as a commercial conversation.",
  },
  {
    value: "research",
    label: "Research or evaluation using Bloom Haven data",
    detail: "Any data request goes through our own review first; we do not open patient records to partners.",
  },
  {
    value: "press",
    label: "Press, media or a speaking invitation",
    detail: "The fastest route is our press topic on the contact form.",
  },
  {
    value: "other",
    label: "Something else entirely",
    detail: "Describe it in your own words — that is what the message box is for.",
  },
];

export function getOrganizationTypeLabel(value: string): string {
  return ORGANIZATION_TYPES.find((option) => option.value === value)?.label ?? value;
}

export function getPartnershipInterestLabel(value: string): string {
  return PARTNERSHIP_INTERESTS.find((option) => option.value === value)?.label ?? value;
}

/* ════════════════════════════════════════════════════════════════ Copy */

/**
 * What happens after the submit button, stated as a process rather than a
 * promise. There is no reply-time SLA anywhere in the organisation's code, and
 * this page is where a visitor would otherwise invent one.
 */
export const PARTNER_EXPECTATION = {
  title: "What happens after you send this",
  steps: [
    {
      step: "A person reads it",
      description:
        "Your enquiry lands in the Bloom Haven team's inbox. It is not routed to an automated sequence, because there is not one.",
    },
    {
      step: "We reply to your address",
      description:
        "Whoever replies will say what we would need from you and what we can realistically do. Nothing is decided before that conversation.",
    },
    {
      step: "Verification comes later, and separately",
      description:
        "For clinicians, pharmacies and laboratories, credential and licence checks happen before anyone can see a patient. This form does not start or satisfy that process.",
    },
  ],
} as const;

/**
 * The sentence that keeps the form from looking like an application. Rendered
 * beside the submit button, not buried in a footnote — it is the piece of
 * information most likely to change what a provider decides to include.
 */
export const NOT_AN_APPLICATION_NOTICE =
  "This is a first message, not an application. Please do not attach licence numbers, registration certificates, patient lists or anything else you would only send to a verifier.";

/** Deep link used by the partner-app section and the footer CTA. */
export const PARTNER_INQUIRY_ANCHOR = "partner-enquiry";
