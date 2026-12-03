/**
 * Waitlist content — the single source of truth for the `/waitlist` form.
 *
 * The vocabulary here is the backend's (`WaitlistInterest` in
 * `bloom-backend/app/modules/waitlist/models.py`), restated as `as const` so
 * the schema in `src/lib/waitlist/schema.ts` can type against it. A value may
 * describe only *which product* someone is waiting for — never a service, a
 * condition or anything a visitor volunteers about their health. That is not
 * squeamishness: a waitlist row that records "I need STI testing" is a shadow
 * medical record for a person who has no account and no way to see or correct
 * it. The form cannot ask the question, so nobody can answer it.
 */

export const WAITLIST_INTERESTS = [
  { value: "patient_app", label: "Bloom Haven — for my own care" },
  { value: "partner_app", label: "Bloom Partner — for my practice" },
  { value: "both", label: "Both apps" },
  { value: "curious", label: "Just exploring for now" },
] as const;

export type WaitlistInterest = (typeof WAITLIST_INTERESTS)[number]["value"];

/**
 * What the page promises — and what it deliberately does not.
 *
 * There is no launch date to quote (the stores have no listing yet — see
 * `src/content/apps.ts`), so the copy promises only what is mechanically true:
 * the address goes on a list, and the list is how we will find people when the
 * apps are released. No "exclusive", no "early access perks", no countdown.
 */
export const WAITLIST_COPY = {
  eyebrow: "Coming soon",
  heading: "Be first to know when the apps land.",
  description:
    "The Bloom Haven and Bloom Partner apps are finishing their path to the stores. " +
    "Leave your details here and we will email you when there is something to download.",
  purpose:
    "We use this address only to tell you when the apps go live. No newsletter, no third parties, no health questions.",
  submit: "Join the waitlist",
  submitting: "Joining…",
  successTitle: "You are on the list",
  successBody:
    "Nothing more to do. Keep the address you just typed handy — that is where the launch note will go.",
} as const;
