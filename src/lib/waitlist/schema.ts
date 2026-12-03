/**
 * Waitlist validation — one schema, used by the browser and by our own server.
 *
 * Same two-place execution as `src/lib/inquiry/schema.ts`, and the same reason:
 * client validation is a courtesy, the route handler is the control, and sharing
 * the definition is what keeps their verdicts identical. The primitives (name,
 * email, phone, source path, honeypot) are imported from the inquiry schema
 * rather than re-typed, so "what is a valid name" has exactly one answer on
 * this site.
 *
 * What is deliberately absent: any free-text field. An inquiry has a `message`
 * because replying is its purpose; a waitlist signup has nothing to say, and a
 * box to type into is a box some visitors will use to describe the health
 * situation that scared them — which this table must never hold.
 *
 * ── Relationship to the backend ───────────────────────────────────────────
 * `bloom-backend/app/modules/waitlist/schemas.py` enforces the same limits a
 * second time. `toBackendWaitlistPayload()` is the single place where the two
 * vocabularies meet, written out field by field like its inquiry counterpart.
 */
import { z } from "zod";

import {
  HONEYPOT_FIELD,
  inquiryEmailSchema,
  inquiryNameSchema,
  inquiryPhoneSchema,
  inquirySourcePathSchema,
} from "@/lib/inquiry/schema";
import { WAITLIST_INTERESTS, type WaitlistInterest } from "@/content/waitlist";

/** The interest list, typed against `@/content/waitlist` so the two cannot drift. */
const interestSchema = z.enum(
  WAITLIST_INTERESTS.map((interest) => interest.value) as [
    WaitlistInterest,
    ...WaitlistInterest[],
  ],
);

/**
 * Optional, and tolerant of the empty `<select>` value.
 *
 * The form's "No preference yet" option posts `""`; a bare `z.enum` would
 * refuse that as a malformed interest, while an untyped `.optional()` would
 * store an empty string. Empty means *not chosen*, so it is mapped to
 * undefined before validation — and `toBackendWaitlistPayload` then leaves the
 * field off entirely, which is what "they did not pick" looks like in the row.
 */
const interestField = z.preprocess(
  (value) => (value === "" ? undefined : value),
  interestSchema.optional(),
);

const honeypotSchema = z
  .string()
  .trim()
  .max(200)
  .optional()
  .transform((value) => value ?? "");

/** Fields the visitor sees on `/waitlist`. */
export const waitlistSchema = z.object({
  name: inquiryNameSchema,
  email: inquiryEmailSchema,
  phone: inquiryPhoneSchema.optional(),
  interest: interestField,
  sourcePath: inquirySourcePathSchema,
  [HONEYPOT_FIELD]: honeypotSchema,
});

export type WaitlistInput = z.input<typeof waitlistSchema>;
export type WaitlistSignupInput = z.output<typeof waitlistSchema>;

/* ════════════════════════════════════════════════════ Backend mapping */

/**
 * The body `bloom-backend` expects for a waitlist signup. Written out field by
 * field rather than spread, so an unexpected value has to be added
 * deliberately and cannot ride in from a form field that gained a property.
 */
export interface BackendWaitlistPayload {
  name: string;
  email: string;
  phone?: string;
  interest?: WaitlistInterest;
  source_path?: string;
}

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function toBackendWaitlistPayload(
  parsed: WaitlistSignupInput,
): BackendWaitlistPayload {
  const payload: BackendWaitlistPayload = {
    name: parsed.name,
    email: parsed.email,
  };

  const phone = optional(parsed.phone);
  if (phone) payload.phone = phone;

  if (parsed.interest) payload.interest = parsed.interest;
  if (parsed.sourcePath) payload.source_path = parsed.sourcePath;

  // The honeypot is deliberately not mapped. It has no column on the backend
  // table, so there is exactly one way for it to be lost, and this is it.
  return payload;
}
