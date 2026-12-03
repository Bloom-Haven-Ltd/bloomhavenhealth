/**
 * Public waitlist form — "join when the apps land".
 *
 * Built on the same rails as `ContactForm`, because the things that are easy to
 * get wrong are already solved there: one `zod` schema shared by the browser and
 * the server, focus management on failure, typed input preserved when a send
 * fails, and a success state that only appears when the server says the signup
 * actually reached the database.
 *
 * What is different, on purpose:
 *
 *   * There is no message box. A waitlist row must not be able to hold a health
 *     story, so the form cannot offer a place to write one. The only choice is
 *     `interest` — which *app* the visitor is waiting for — from a closed list.
 *   * Re-joining is safe. The backend treats a known address as "already on the
 *     list" and answers identically, so the success copy never has to warn
 *     against pressing the button twice.
 */
"use client";

import * as React from "react";

import { Button } from "@/components/ui/Button";
import { FormField, Input, Select } from "@/components/ui/form";
import { INQUIRY_LIMITS } from "@/content/contact";
import { WAITLIST_COPY, WAITLIST_INTERESTS, type WaitlistInterest } from "@/content/waitlist";
import { HONEYPOT_FIELD, summariseFieldErrors, toFieldErrors } from "@/lib/inquiry/schema";
import { useInquirySubmit } from "@/lib/inquiry/useInquirySubmit";
import { waitlistSchema } from "@/lib/waitlist/schema";

import { FormStatus, HoneypotField } from "./inquiry-primitives";

export interface WaitlistFormProps {
  /** The page the form is embedded on, sent as `source_path`. Path only. */
  sourcePath?: string;
  /** Rendered inside a page shell that owns the heading; `false` when embedded. */
  describedBy?: string;
  className?: string;
}

const EMAIL_PLACEHOLDER = "you@example.com";

export function WaitlistForm({
  sourcePath = "/waitlist",
  describedBy,
  className,
}: WaitlistFormProps) {
  const [values, setValues] = React.useState({
    name: "",
    email: "",
    phone: "",
    interest: "" as WaitlistInterest | "",
    [HONEYPOT_FIELD]: "",
  });

  // Errors the *client* found, merged with errors the server found. Server wins
  // on a conflict because it is the layer that actually talks to the database.
  const [localErrors, setLocalErrors] = React.useState<Record<string, string>>({});
  const { status, fields: serverErrors, message, errorAt, submit, reset } = useInquirySubmit({
    endpoint: "/api/waitlist",
    submitEvent: "waitlist_form_submit",
    successEvent: "waitlist_form_success",
    errorEvent: "waitlist_form_error",
    placement: "waitlist-page",
    // The waitlist has no topic — the product choice is the whole intent.
    submitMetadata: (submitted) => ({
      placement: "waitlist-page",
      interest: submitted.interest || "unspecified",
    }),
  });

  const fields = { ...localErrors, ...serverErrors };

  const nameRef = React.useRef<HTMLInputElement>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const phoneRef = React.useRef<HTMLInputElement>(null);
  const interestRef = React.useRef<HTMLSelectElement>(null);
  const statusRef = React.useRef<HTMLDivElement>(null);

  const FIELD_REFS: Record<string, React.RefObject<HTMLElement | null>> = {
    name: nameRef,
    email: emailRef,
    phone: phoneRef,
    interest: interestRef,
  };

  const setField = (key: "name" | "email" | "phone") => (
    event: React.ChangeEvent<HTMLInputElement>,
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

  const handleInterestChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const interest = event.target.value as WaitlistInterest | "";
    setValues((current) => ({ ...current, interest }));
    setLocalErrors((current) => {
      if (!("interest" in current)) return current;
      const rest = { ...current };
      delete rest.interest;
      return rest;
    });
    // No analytics here: the choice is already carried by the submit event, and
    // a launch list is not worth tracking someone thinking about it.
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

    const parsed = waitlistSchema.safeParse(values);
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
      interest: parsed.data.interest ?? "",
      sourcePath: parsed.data.sourcePath ?? sourcePath,
      [HONEYPOT_FIELD]: parsed.data[HONEYPOT_FIELD] ?? "",
    });
  }

  function handleReset() {
    setValues((current) => ({ ...current, name: "", email: "", phone: "", interest: "" }));
    setLocalErrors({});
    reset();
    nameRef.current?.focus();
  }

  const submitting = status === "submitting";

  if (status === "success") {
    return (
      <FormStatus
        status="success"
        message=""
        ref={statusRef}
        successTitle={WAITLIST_COPY.successTitle}
        successBody={<p>{WAITLIST_COPY.successBody}</p>}
        onReset={handleReset}
        resetLabel="Join with a different address"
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
          description="We only use this to tell you when the apps go live."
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
        label="Which app are you waiting for?"
        error={fields.interest}
        description="Optional — it just helps us say the right thing first."
      >
        <Select
          ref={interestRef}
          name="interest"
          value={values.interest}
          onChange={handleInterestChange}
        >
          <option value="">No preference yet</option>
          {WAITLIST_INTERESTS.map((interest) => (
            <option key={interest.value} value={interest.value}>
              {interest.label}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField
        label="Phone number"
        error={fields.phone}
        description="Optional. Only if you would rather be messaged than emailed."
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

      {/* One live region for the whole form, always mounted — same contract as
          the contact form: field messages stay polite, the outcome is announced
          here. */}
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
          {submitting ? WAITLIST_COPY.submitting : WAITLIST_COPY.submit}
        </Button>
        <p className="max-w-sm text-caption text-text-muted">
          {WAITLIST_COPY.purpose} Nothing here is stored with your IP address or
          device details.
        </p>
      </div>
    </form>
  );
}
