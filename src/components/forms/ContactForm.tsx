/**
 * Public contact form — the site's only verified contact channel.
 *
 * What changed from the previous version of this file, and why it matters:
 *
 *   * The transport stub (`submitContactMessage` returning `{ ok: false }`) is
 *     gone. The form posts to our own `POST /api/contact`, which validates again
 *     on the server and forwards the message to `bloom-backend`'s
 *     `public_inquiries` table. A visitor is told it arrived only when the server
 *     has said so.
 *   * The mailto fallback is gone. It pointed at `support@bloomhealth.com`, a
 *     domain that publishes a null-MX record and therefore refuses all inbound
 *     mail — so the "safe" route was the one that silently discarded messages.
 *     See `src/content/contact.ts` for the measurement.
 *   * The "expect a reply within two working days" line is gone. Nobody in the
 *     organisation wrote that promise; it would have become a commitment the
 *     first time a visitor quoted it back.
 *   * Field errors now come from the same `zod` schema the server runs, so the
 *     two cannot disagree about what a valid message is.
 *
 * Accessibility behaviour worth keeping intact:
 *   * `noValidate` on the `<form>`: native bubbles would override our messages,
 *     and a browser tooltip cannot explain what a 5,000-character limit is for.
 *     The semantics (`required`, `aria-invalid`, `aria-describedby`) all stay.
 *   * Focus moves to the first invalid field on a failed submit, and to the
 *     status region when the failure is not the visitor's.
 *   * Nothing is cleared on failure. A drafted paragraph is the visitor's work,
 *     not ours to throw away.
 */
"use client";

import * as React from "react";

import { Button } from "@/components/ui/Button";
import { FormField, Input, Select, Textarea } from "@/components/ui/form";
import { INQUIRY_LIMITS, INQUIRY_TOPICS, MESSAGE_GUIDANCE, RESPONSE_EXPECTATION, type InquiryTopic } from "@/content/contact";
import { contactInquirySchema, HONEYPOT_FIELD, summariseFieldErrors, toFieldErrors } from "@/lib/inquiry/schema";
import { useInquirySubmit } from "@/lib/inquiry/useInquirySubmit";
import { trackEvent } from "@/lib/analytics";

import { CharCounter, FormStatus, HoneypotField } from "./inquiry-primitives";

export interface ContactFormProps {
  /** Pre-selected reason, used by "Contact us" links that know why you clicked. */
  defaultTopic?: InquiryTopic;
  /** The page the form is embedded on, sent as `source_path`. Path only. */
  sourcePath?: string;
  /** Rendered inside a page shell that owns the heading; `false` when embedded. */
  describedBy?: string;
  className?: string;
}

const EMAIL_PLACEHOLDER = "you@example.com";

export function ContactForm({
  defaultTopic = "general",
  sourcePath = "/contact",
  describedBy,
  className,
}: ContactFormProps) {
  const [values, setValues] = React.useState({
    name: "",
    email: "",
    phone: "",
    topic: defaultTopic as InquiryTopic,
    message: "",
    [HONEYPOT_FIELD]: "",
  });

  // Errors the *client* found, merged with errors the server found. Server wins
  // on a conflict because it is the layer that actually talks to the database.
  const [localErrors, setLocalErrors] = React.useState<Record<string, string>>({});
  const { status, fields: serverErrors, message, errorAt, submit, reset } = useInquirySubmit({
    endpoint: "/api/contact",
    submitEvent: "contact_form_submit",
    successEvent: "contact_form_success",
    errorEvent: "contact_form_error",
    placement: "contact-page",
  });

  const fields = { ...localErrors, ...serverErrors };

  const nameRef = React.useRef<HTMLInputElement>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const phoneRef = React.useRef<HTMLInputElement>(null);
  const topicRef = React.useRef<HTMLSelectElement>(null);
  const messageRef = React.useRef<HTMLTextAreaElement>(null);
  const statusRef = React.useRef<HTMLDivElement>(null);

  const FIELD_REFS: Record<string, React.RefObject<HTMLElement | null>> = {
    name: nameRef,
    email: emailRef,
    phone: phoneRef,
    topic: topicRef,
    message: messageRef,
  };

  const setField = (key: keyof typeof values) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const next = event.target.value;
    setValues((current) => ({ ...current, [key]: next }));
    // A field's error clears as soon as the visitor changes it: leaving a red
    // message under a corrected value is how forms argue with people.
    setLocalErrors((current) => {
      if (!(key in current)) return current;
      const rest = { ...current };
      delete rest[key];
      return rest;
    });
  };

  const handleTopicChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const topic = event.target.value as InquiryTopic;
    setValues((current) => ({ ...current, topic }));
    // `topic` is a value from a closed list, so reporting it cannot reveal
    // anything a visitor did not choose from our own menu (§49).
    trackEvent("contact_topic_select", { topic, placement: "contact-page" });
  };

  React.useEffect(() => {
    if (status !== "error") return;
    if (errorAt === "status") {
      statusRef.current?.focus();
      return;
    }
    const firstKey = Object.keys(fields)[0];
    if (firstKey) FIELD_REFS[firstKey]?.current?.focus();
    // `fields` is intentionally not a dependency: re-running on every keystroke
    // would yank focus back to the first error while the visitor is typing in the
    // second one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, errorAt]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = contactInquirySchema.safeParse(values);
    if (!parsed.success) {
      const found = toFieldErrors(parsed.error);
      setLocalErrors(found);
      const firstKey = Object.keys(found)[0];
      if (firstKey) FIELD_REFS[firstKey]?.current?.focus();
      return;
    }

    setLocalErrors({});
    await submit({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? "",
      message: parsed.data.message,
      topic: parsed.data.topic,
      sourcePath: parsed.data.sourcePath ?? sourcePath,
      [HONEYPOT_FIELD]: parsed.data[HONEYPOT_FIELD] ?? "",
    });
  }

  function handleReset() {
    setValues((current) => ({ ...current, message: "", phone: "" }));
    setLocalErrors({});
    reset();
    nameRef.current?.focus();
  }

  const submitting = status === "submitting";
  const selectedTopic = INQUIRY_TOPICS.find((topic) => topic.value === values.topic);

  if (status === "success") {
    return (
      <FormStatus
        status="success"
        message=""
        ref={statusRef}
        onReset={handleReset}
        successBody={
          <>
            <p>{RESPONSE_EXPECTATION.note}</p>
            <p className="mt-2">
              Keep what you wrote — this form does not show you a copy of your own
              message.
            </p>
          </>
        }
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`space-y-block ${className ?? ""}`}
      aria-describedby={describedBy}
    >
      <HoneypotField />

      <div className="grid gap-card sm:grid-cols-2">
        <FormField label="Your name" required error={fields.name}>
          <Input
            ref={nameRef}
            name="name"
            autoComplete="name"
            maxLength={INQUIRY_LIMITS.nameMax}
            value={values.name}
            onChange={setField("name")}
            placeholder="Ama Mensah"
          />
        </FormField>

        <FormField
          label="Email address"
          required
          error={fields.email}
          description="We only use this to reply to you."
        >
          <Input
            ref={emailRef}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            value={values.email}
            onChange={setField("email")}
            placeholder={EMAIL_PLACEHOLDER}
          />
        </FormField>
      </div>

      <FormField
        label="Phone number"
        error={fields.phone}
        description="Optional. Only if you would rather be called back than emailed."
      >
        <Input
          ref={phoneRef}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={32}
          value={values.phone}
          onChange={setField("phone")}
          placeholder="+233 24 123 4567"
        />
      </FormField>

      <FormField
        label="What is it about?"
        required
        error={fields.topic}
        description={selectedTopic?.hint}
      >
        <Select
          ref={topicRef}
          name="topic"
          value={values.topic}
          onChange={handleTopicChange}
        >
          {INQUIRY_TOPICS.map((topic) => (
            <option key={topic.value} value={topic.value}>
              {topic.label}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField
        label="Your message"
        required
        error={fields.message}
        description={
          <>
            <span>{MESSAGE_GUIDANCE.ask}</span>
            <span className="block font-semibold text-text-secondary">
              {MESSAGE_GUIDANCE.avoid}
            </span>
          </>
        }
      >
        <Textarea
          ref={messageRef}
          name="message"
          rows={6}
          maxLength={INQUIRY_LIMITS.messageMax}
          value={values.message}
          onChange={setField("message")}
          placeholder="Tell us what you need…"
        />
        <CharCounter
          value={values.message}
          max={INQUIRY_LIMITS.messageMax}
          for="your message"
        />
      </FormField>

      {/* One live region for the whole form, always mounted. Field-level messages
          stay polite (they are read when reached); this one carries the outcome of
          an action, which is what `role="status"`/`alert` is for. */}
      <FormStatus
        status={status}
        message={
          message ||
          (Object.keys(fields).length > 0 ? summariseFieldErrors(fields) : "")
        }
        ref={statusRef}
      />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? "Sending…" : "Send message"}
        </Button>
        <p className="max-w-sm text-caption text-text-muted">
          {RESPONSE_EXPECTATION.headline}. Nothing here is stored with your IP
          address or device details.
        </p>
      </div>
    </form>
  );
}
