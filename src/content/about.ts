/**
 * About / trust content — single source of truth for the institutional story.
 *
 * CONTENT GOVERNANCE: every string here must describe Bloom's actual product
 * and publicly verifiable facts. No invented metrics, testimonials, providers,
 * certifications, funding, or outcomes. Items that still need human sign-off
 * are marked with a `status` field; only `approved` content is intended for the
 * production build.
 *
 * Naming convention (established Phase 5): the public brand is
 * "Bloom Haven Health" everywhere. "Bloom" is acceptable as the short form in
 * running copy. "Bloom Haven Healthcare" is deprecated.
 */

export const BRAND_NAME = "Bloom Haven Health";
export const BRAND_SHORT = "Bloom";

export interface Value {
  name: string;
  description: string;
  status: "approved" | "review";
}

/** The values already present on the legacy About page — retained verbatim. */
export const VALUES: Value[] = [
  {
    name: "Compassion",
    description: "We lead with empathy in every interaction.",
    status: "approved",
  },
  {
    name: "Privacy",
    description: "We believe seeking care should never mean exposing your life.",
    status: "review",
  },
  {
    name: "Trust",
    description: "We are built on accurate information and honest communication.",
    status: "review",
  },
  {
    name: "Empowerment",
    description: "We give you the clarity and control to act on your own health.",
    status: "review",
  },
];

export interface Principle {
  title: string;
  body: string;
}

/** Human-centred design approach — describes actual product decisions only. */
export const APPROACH: Principle[] = [
  {
    title: "Simple by default",
    body: "We remove unnecessary steps between a person and the information or care they are looking for.",
  },
  {
    title: "Mobile-first",
    body: "Bloom is designed around the phone in your hand, because that is where real life happens.",
  },
  {
    title: "Respectful by design",
    body: "No shame, no fear-based messaging. Clear language that treats you like an adult.",
  },
  {
    title: "Accessible to more people",
    body: "We aim for experiences that work across connectivity, ability, and device.",
  },
];

export interface TrustPoint {
  title: string;
  body: string;
}

/** Why a visitor can reasonably trust Bloom — no unverifiable claims. */
export const TRUST_POINTS: TrustPoint[] = [
  {
    title: "Clear information",
    body: "We explain what each service is, who it is for, and how to access it — without overpromising.",
  },
  {
    title: "Privacy-conscious design",
    body: "Personal health information is treated with care. Read exactly how in our Privacy Policy.",
  },
  {
    title: "Respectful communication",
    body: "We speak to people the way they should be spoken to about their health: without judgment.",
  },
  {
    title: "Human care, enabled by technology",
    body: "Technology connects you to care. Qualified professionals deliver it.",
  },
  {
    title: "Transparent about our limits",
    body: "We are open about what Bloom is — and what Bloom is not.",
  },
];

export interface ProfessionalRole {
  role: string;
  description: string;
}

/**
 * Categories of the care network. These mirror the partner types supported by
 * the Bloom Partner application. No counts, no named providers.
 */
export const NETWORK_ROLES: ProfessionalRole[] = [
  { role: "Doctors", description: "Physicians for consultations and prescriptions." },
  { role: "Therapists", description: "Mental-health professionals for one-on-one support." },
  { role: "Pharmacists", description: "Pharmacies for discreet medication access." },
  { role: "Laboratory professionals", description: "Labs for confidential testing and results." },
];

export interface Founder {
  name: string;
  role: string;
  linkedin: string;
  /** biography + photo are pending verified assets — see content gaps. */
  status: "approved" | "needs-review";
}

/** Real, self-published co-founders. No placeholder people. */
export const FOUNDERS: Founder[] = [
  {
    name: "Christopher Dzorkpui",
    role: "Founder",
    linkedin: "https://www.linkedin.com/in/christopher-dzorkpui/",
    status: "approved",
  },
  {
    name: "Gazaf Jibril",
    role: "Co-Founder",
    linkedin: "https://www.linkedin.com/in/gazaf-jibril/",
    status: "approved",
  },
];

/** Verified mission / vision carried over from the existing brand copy. */
export const MISSION =
  "To give every young adult the knowledge, support, and care they need to navigate their health journey with confidence and dignity.";

export const VISION =
  "A world where stigma is a thing of the past, and every individual has easy, private access to the healthcare support they deserve.";
