/**
 * Partnership enquiry form — the pathway on `/partners` (Phase 8 §62/§63).
 *
 * A provider reading this page is deciding whether to spend their time on us.
 * The form's job is to make that decision cheap, which shapes three choices:
 *
 *   1. **Six fields, none of them a CV.** Organisation name and kind, the shape
 *      of partnership they want, who they are, how to reply, and a message. No
 *      licence numbers, no registration uploads, no patient volumes — those are
 *      what a verifier asks for later, and asking for them here would put
 *      professional credentials into a lead inbox (`NOT_AN_APPLICATION_NOTICE`
 *      says exactly that, next to the button).
 *   2. **The dropdowns carry the honesty.** Each partnership interest states what
 *      we would actually do next, including the two answers that are not a
 *      sales pitch: we do not bill insurance today, and we do not open patient
 *      records to researchers. A visitor who reads the option text before
 *      choosing has already been told the constraint.
 *   3. **Same pipeline, different channel.** The guards, the validation, the
 *      throttle and the honeypot are the contact form's, because a form that
 *      invites organisations is a form that gets scraped by them.
 *
 * It shares `useInquirySubmit` and the field primitives with `ContactForm` rather
 * than wrapping a common `<FormRenderer>`: two forms with different fields are
 * more legible as two files than as one file with a configuration object inside it.
 */
"use client";

import * as React from "react";

import { Button } from "@/components/ui/Button";
import { FormField, Input, Select, Textarea } from "@/components/ui/form";
import { INQUIRY_LIMITS, MESSAGE_GUIDANCE } from "@/content/contact";
import {
  NOT_AN_APPLICATION_NOTICE,
  ORGANIZATION_TYPES,
  PARTNERSHIP_INTERESTS,
  PARTNER_EXPECTATION,
} from "@/content/partnership";
import { HONEYPOT_FIELD, partnerInquirySchema, summariseFieldErrors, toFieldErrors } from "@/lib/inquiry/schema";
import { useInquirySubmit } from "@/lib/inquiry/useInquirySubmit";

import { CharCounter, FormStatus, HoneypotField } from "./inquiry-primitives";

export interface PartnerInquiryFormProps {
  /** Path of the page hosting the form; sent as `source_path`. */
  sourcePath?: string;
  /** Anchor to scroll back to after a failure, so a long page keeps context. */
  anchorId?: string;
  className?: string;
}

export function PartnerInquiryForm({
  sourcePath = "/partners",
  anchorId,
  className,
}: PartnerInquiryFormProps) {
  const [values, setValues] = React.useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    organizationType: ORGANIZATION_TYPES[0].value,
    partnershipInterest: PARTNERSHIP_INTERESTS[0].value,
    message: "",
    [HONEYPOT_FIELD]: "",
  });

  const [localErrors, setLocalErrors] = React.useState<Record<string, string>>({});
  const { status, fields: serverErrors, message, errorAt, submit, reset } = useInquirySubmit({
    endpoint: "/api/partner-inquiry",
    submitEvent: "partner_inquiry_submit",
    successEvent: "partner_inquiry_success",
    errorEvent: "partner_inquiry_error",
    placement: "partners-page",
  });

  const fields = { ...localErrors, ...serverErrors };

  const nameRef = React.useRef<HTMLInputElement>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const phoneRef = React.useRef<HTMLInputElement>(null);
  const organizationRef = React.useRef<HTMLInputElement>(null);
  const organizationTypeRef = React.useRef<HTMLSelectElement>(null);
  const interestRef = React.useRef<HTMLSelectElement>(null);
  const messageRef = React.useRef<HTMLTextAreaElement>(null);
  const statusRef = React.useRef<HTMLDivElement>(null);

  const FIELD_REFS: Record<string, React.RefObject<HTMLElement | null>> = {
    name: nameRef,
    email: emailRef,
    phone: phoneRef,
    organization: organizationRef,
    organizationType: organizationTypeRef,
    partnershipInterest: interestRef,
    message: messageRef,
  };

  const setField = (key: keyof typeof values) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const next = event.target.value;
    setValues((current) => ({ ...current, [key]: next }));
    setLocalErrors((current) => {
      if (!(key in current)) return current;
      const rest = { ...current };
      delete rest[key];
      return rest;
    });
  };

  React.useEffect(() => {
    if (status !== "error") return;
    if (errorAt === "status") {
      statusRef.current?.focus();
      return;
    }
    const firstKey = Object.keys(fields)[0];
    if (firstKey) FIELD_REFS[firstKey]?.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, errorAt]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = partnerInquirySchema.safeParse(values);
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
      organization: parsed.data.organization,
      organizationType: parsed.data.organizationType,
      partnershipInterest: parsed.data.partnershipInterest,
      message: parsed.data.message,
      // `topic` is not a visible field here — the endpoint maps this channel to
      // the `partnership` inquiry type, so the visitor never has to pick it twice.
      sourcePath: parsed.data.sourcePath ?? sourcePath,
      [HONEYPOT_FIELD]: parsed.data[HONEYPOT_FIELD] ?? "",
    });
  }

  function handleReset() {
    setValues((current) => ({ ...current, message: "", phone: "" }));
    setLocalErrors({});
    reset();
    if (anchorId) document.getElementById(anchorId)?.scrollIntoView({ block: "start" });
    nameRef.current?.focus();
  }

  const submitting = status === "submitting";
  const selectedInterest = PARTNERSHIP_INTERESTS.find(
    (option) => option.value === values.partnershipInterest,
  );

  if (status === "success") {
    return (
      <div className={className}>
        <FormStatus
          status="success"
          message=""
          ref={statusRef}
          resetLabel="Send another enquiry"
          onReset={handleReset}
          successTitle="Your enquiry is with the partnerships team"
          successBody={
            <>
              <p className="font-semibold">{PARTNER_EXPECTATION.title}</p>
              <ol className="mt-2 space-y-1">
                {PARTNER_EXPECTATION.steps.map((step) => (
                  <li key={step.step}>
                    {step.step} — {step.description}
                  </li>
                ))}
              </ol>
            </>
          }
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={`space-y-block ${className ?? ""}`}>
      <HoneypotField />

      <div className="grid gap-card sm:grid-cols-2">
        <FormField
          label="Organisation"
          required
          error={fields.organization}
          description="Practice, pharmacy, laboratory, institution or company name."
        >
          <Input
            ref={organizationRef}
            name="organization"
            autoComplete="organization"
            maxLength={INQUIRY_LIMITS.organizationMax}
            value={values.organization}
            onChange={setField("organization")}
            placeholder="Kumasi Care Clinic"
          />
        </FormField>

        <FormField label="What kind of organisation?" required error={fields.organizationType}>
          <Select
            ref={organizationTypeRef}
            name="organizationType"
            value={values.organizationType}
            onChange={setField("organizationType")}
          >
            {ORGANIZATION_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <FormField
        label="What kind of partnership are you thinking about?"
        required
        error={fields.partnershipInterest}
        description={selectedInterest?.detail}
      >
        <Select
          ref={interestRef}
          name="partnershipInterest"
          value={values.partnershipInterest}
          onChange={setField("partnershipInterest")}
        >
          {PARTNERSHIP_INTERESTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </FormField>

      <div className="grid gap-card sm:grid-cols-2">
        <FormField label="Your name" required error={fields.name}>
          <Input
            ref={nameRef}
            name="name"
            autoComplete="name"
            maxLength={INQUIRY_LIMITS.nameMax}
            value={values.name}
            onChange={setField("name")}
            placeholder="Kwame Boateng"
          />
        </FormField>

        <FormField label="Email address" required error={fields.email}>
          <Input
            ref={emailRef}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            value={values.email}
            onChange={setField("email")}
            placeholder="you@practice.example"
          />
        </FormField>
      </div>

      <FormField
        label="Phone number"
        error={fields.phone}
        description="Optional. Useful if the conversation will move faster by call."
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
        label="Tell us about it"
        required
        error={fields.message}
        description={MESSAGE_GUIDANCE.avoid}
      >
        <Textarea
          ref={messageRef}
          name="message"
          rows={6}
          maxLength={INQUIRY_LIMITS.messageMax}
          value={values.message}
          onChange={setField("message")}
          placeholder="Where you are, what you offer, and what you would like to change by working together…"
        />
        <CharCounter
          value={values.message}
          max={INQUIRY_LIMITS.messageMax}
          for="your enquiry"
        />
      </FormField>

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
          {submitting ? "Sending…" : "Send enquiry"}
        </Button>
        <p className="max-w-md text-caption text-text-muted">{NOT_AN_APPLICATION_NOTICE}</p>
      </div>
    </form>
  );
}
