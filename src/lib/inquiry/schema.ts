/**
 * Inquiry validation — one schema, used by the browser and by our own server.
 *
 * The same `zod` object runs in two places on purpose:
 *
 *   1. in `ContactForm` / `PartnerInquiryForm`, to give the visitor an inline
 *      message before they waste a round trip; and
 *   2. in the route handlers under `src/app/api/`, because client validation is
 *      a courtesy and never a control. Anyone can post to `/api/contact` with
 *      curl, and the handler must refuse the same junk the form does.
 *
 * Sharing the definition is what keeps those two verdicts identical, which is the
 * difference between "the form disagrees with the server" bugs and not having
 * them. It is also why this file imports nothing from React or Next: it has to be
 * safe to load in a browser bundle, in a route handler and in a node test.
 *
 * ── Relationship to the backend ───────────────────────────────────────────
 * `bloom-backend/app/modules/inquiries/schemas.py` enforces the same limits a
 * second time. That is not duplication, it is defence in depth: this layer is
 * ours and can change with the UI, while the backend is the last line before the
 * table. The mapping function `toBackendInquiryPayload()` below is the single
 * place where the two vocabularies meet (our `topic` becomes their
 * `inquiry_type`), so a rename is a one-line change with a failing test rather
 * than a silent 422 in production.
 */
import { z } from "zod";

import { INQUIRY_LIMITS, type InquiryTopic } from "@/content/contact";

/* ════════════════════════════════════════════════════════ Honeypot */

/**
 * Name of the hidden bot-trap field.
 *
 * It matches `company_website` on the backend so the value is recognised
 * identically at both ends, and it is stripped before anything is sent: the
 * route handler drops a submission that fills it, and the backend drops it too if
 * something ever bypasses us. A honeypot is a polite filter, not a security
 * control — the rate limiter and the validator are the controls.
 */
export const HONEYPOT_FIELD = "company_website";

/* ════════════════════════════════════════════════════ Shared primitives */

/**
 * CR and LF are refused in every short field.
 *
 * Not because a visitor might type them, but because an attacker's payload is
 * judged by what it can *become*: a `\r\n` inside a name is how a value turns
 * into an extra header, an extra row in a CSV export, or a second line in a log
 * that an operator will trust. A name has no legitimate line break.
 */
const noLineBreaks = (value: string): boolean => !/[\r\n]/.test(value);

const controlChars = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

/** Site-relative path, query string excluded — see `sourcePath` below. */
const SOURCE_PATH_PATTERN = /^\/[A-Za-z0-9/_.-]{0,198}$/;

/**
 * A phone number in anything a human would type, normalised to digits with an
 * optional leading `+`. The backend applies the same normalisation and then
 * requires 6–15 digits, so we do not accept a string it will reject.
 */
const normalisePhone = (raw: string): string => raw.replace(/[\s().-]/g, "");

export const inquiryNameSchema = z
  .string()
  .trim()
  .min(INQUIRY_LIMITS.nameMin, "Please tell us your name.")
  .max(INQUIRY_LIMITS.nameMax, "That name is longer than we can store.")
  .refine(noLineBreaks, "Please use a single line for your name.");

export const inquiryEmailSchema = z
  .string()
  .trim()
  .min(5, "Please enter the email address we should reply to.")
  .max(254, "That email address is longer than we can store.")
  .pipe(z.email("That does not look like an email address."));

export const inquiryPhoneSchema = z
  .string()
  .trim()
  .transform(normalisePhone)
  .refine(
    (value) => value === "" || /^\+?[0-9]{6,15}$/.test(value),
    "Please use a full phone number, like +233 24 123 4567.",
  );

export const inquiryMessageSchema = z
  .string()
  .trim()
  .min(INQUIRY_LIMITS.messageMin, "Please add a little more detail — at least a short sentence.")
  .max(INQUIRY_LIMITS.messageMax, "That is longer than one message can be. Please split it up, or send a follow-up.")
  .refine((value) => !controlChars.test(value), "Please remove any unusual characters from your message.")
  .refine(
    // A lone `\r` is not something a browser produces; refusing it keeps the
    // stored text unambiguous for whoever reads it.
    (value) => !value.includes("\r"),
    "Please use standard line breaks.",
  );

/**
 * Where the visitor was standing when they wrote to us.
 *
 * Only the path is accepted, never a full URL and never a query string. That is
 * a privacy decision, not a validation quirk: `/contact?email=someone@example.com`
 * is a real shape on the web, and storing it would attach a third party's address
 * — or a health question — to this visitor's message without either of them
 * knowing.
 */
export const inquirySourcePathSchema = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && SOURCE_PATH_PATTERN.test(value) ? value : undefined));

const honeypotSchema = z
  .string()
  .trim()
  .max(200)
  .optional()
  .transform((value) => value ?? "");

/** The topic list, typed against `@/content/contact` so the two cannot drift. */
const topicSchema = z.enum(
  ["general", "partnership", "business", "website_feedback", "app_question", "media_press", "other"] as [
    InquiryTopic,
    ...InquiryTopic[],
  ],
);

/* ══════════════════════════════════════════════════════════ Schemas */

/** Fields the visitor sees on `/contact`. */
export const contactInquirySchema = z.object({
  name: inquiryNameSchema,
  email: inquiryEmailSchema,
  phone: inquiryPhoneSchema.optional(),
  message: inquiryMessageSchema,
  topic: topicSchema.default("general"),
  sourcePath: inquirySourcePathSchema,
  [HONEYPOT_FIELD]: honeypotSchema,
});

export type ContactInquiryInput = z.input<typeof contactInquirySchema>;
export type ContactInquiry = z.output<typeof contactInquirySchema>;

/** Fields the visitor sees on `/partners`. Organisation context is the point. */
export const partnerInquirySchema = z.object({
  name: inquiryNameSchema,
  email: inquiryEmailSchema,
  phone: inquiryPhoneSchema.optional(),
  organization: z
    .string()
    .trim()
    .min(2, "Please add the practice, pharmacy or laboratory name.")
    .max(INQUIRY_LIMITS.organizationMax, "That organisation name is longer than we can store.")
    .refine(noLineBreaks, "Please use a single line for the organisation name."),
  organizationType: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .refine(noLineBreaks, "Please use a single line."),
  partnershipInterest: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .refine(noLineBreaks, "Please use a single line."),
  message: inquiryMessageSchema,
  sourcePath: inquirySourcePathSchema,
  [HONEYPOT_FIELD]: honeypotSchema,
});

export type PartnerInquiryInput = z.input<typeof partnerInquirySchema>;
export type PartnerInquiry = z.output<typeof partnerInquirySchema>;

/* ════════════════════════════════════════════════════════ Error shape */

/** Field → first message. What the form components render under each input. */
export type FieldErrors = Record<string, string>;

/**
 * Turn a `ZodError` into per-field messages, keyed by the form's own field names.
 *
 * Only the first problem per field is reported. Five messages under one input is
 * noise, and the fifth one is usually the same sentence in a different case.
 */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const fields: FieldErrors = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key !== "string") continue;
    if (key === HONEYPOT_FIELD) continue; // never surfaced to a submitter
    if (fields[key]) continue;
    fields[key] = issue.message;
  }

  return fields;
}

/**
 * A single, flat message for the status region — the thing a screen reader is
 * told when a submission fails. Keeping it to one string means the live region
 * cannot flicker through five updates for one bad submission.
 */
export function summariseFieldErrors(fields: FieldErrors): string {
  const count = Object.keys(fields).length;
  if (count === 0) {
    return "We could not send that. Please check the form and try again.";
  }
  if (count === 1) {
    return "We could not send that — please check the highlighted field.";
  }
  return `We could not send that — please check the ${count} highlighted fields.`;
}

/* ════════════════════════════════════════════════════ Backend mapping */

export type InquiryChannel = "website_contact" | "website_partner";

/**
 * The body `bloom-backend` expects. Written out field by field rather than
 * spread, so an unexpected value has to be added deliberately and cannot ride in
 * from a form field that gained a property.
 */
export interface BackendInquiryPayload {
  name: string;
  email: string;
  phone?: string;
  message: string;
  inquiry_type: InquiryTopic;
  channel: InquiryChannel;
  organization?: string;
  organization_type?: string;
  partnership_interest?: string;
  source_path?: string;
}

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function toBackendInquiryPayload(
  parsed: ContactInquiry | PartnerInquiry,
  channel: InquiryChannel,
): BackendInquiryPayload {
  const payload: BackendInquiryPayload = {
    name: parsed.name,
    email: parsed.email,
    message: parsed.message,
    inquiry_type: "topic" in parsed ? parsed.topic : "partnership",
    channel,
  };

  const phone = optional(parsed.phone);
  if (phone) payload.phone = phone;

  if (parsed.sourcePath) payload.source_path = parsed.sourcePath;

  if (channel === "website_partner" && "organization" in parsed) {
    payload.organization = parsed.organization;
    payload.organization_type = parsed.organizationType;
    payload.partnership_interest = parsed.partnershipInterest;
  }

  // The honeypot is deliberately not mapped. It has no column on the backend
  // table, so there is exactly one way for it to be lost, and this is it.
  return payload;
}
