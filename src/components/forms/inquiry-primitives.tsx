/**
 * Shared primitives for the public inquiry forms.
 *
 * Three small pieces both forms need, kept together so the accessible behaviour
 * is written once. Each one exists because the obvious implementation is subtly
 * hostile to a real visitor.
 */
"use client";

import * as React from "react";

import { Alert } from "@/components/ui/Alert";
import { HONEYPOT_FIELD } from "@/lib/inquiry/schema";
import { cn } from "@/lib/utils";

/* ───────────────────────────────────────────────────────── Honeypot ── */

/**
 * A bot trap that is invisible to a human and harmless to a screen reader.
 *
 * The three ways to hide a field, and why only one of them works:
 *
 *   `display: none` on a `<input>`     — legitimate, but some spam filters now
 *         detect a hidden input with a tempting name like "company" and treat the
 *         whole form as a trap; `display:none` is also the version most likely to
 *         be auto-filled by a browser's profile data.
 *   `opacity: 0`                      — still focusable, so a keyboard user tabs
 *         into an invisible field and their caret disappears. Unacceptable.
 *   `position: absolute` off-screen   — the version we use: it is out of the
 *         visual flow, cannot be tabbed into (`tabIndex={-1}`), and is `hidden`
 *         from the accessibility tree so a screen reader never announces a field
 *         nobody can see.
 *
 * The `aria-hidden` wrapper plus `tabIndex={-1}` means a human has no way to fill
 * it by accident, which is the whole point: a false positive here is a message
 * that gets thrown away while the sender is told it arrived.
 */
export function HoneypotField() {
  return (
    <div aria-hidden className="pointer-events-none absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
      <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
      <input
        id={HONEYPOT_FIELD}
        name={HONEYPOT_FIELD}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
      />
    </div>
  );
}

/* ─────────────────────────────────────────────────── Character counter ── */

export interface CharCounterProps {
  value: string;
  max: number;
  /** Label of the field, so the announcement is not just a number. */
  for: string;
  className?: string;
}

/**
 * A counter that reports remaining room only when it matters.
 *
 * Announcing every keystroke through a live region is the fastest way to make a
 * screen reader user abandon a textarea, so the live region is only used for the
 * last stretch of the limit. Everyone else sees a quiet, static number.
 */
export function CharCounter({ value, max, for: label, className }: CharCounterProps) {
  const length = value.length;
  const remaining = max - length;
  const nearLimit = remaining <= Math.max(40, max * 0.1);

  return (
    <p
      className={cn(
        "text-caption text-text-muted",
        nearLimit && "text-text-secondary font-semibold",
        length > max && "text-error",
        className,
      )}
    >
      {length.toLocaleString()} / {max.toLocaleString()} characters
      {/* The announcement repeats the field name: "1,204 of 5,000 for your
          message" is usable; "1,204" alone is not. */}
      <span aria-live={nearLimit ? "polite" : "off"} className="sr-only">
        {nearLimit
          ? `${remaining > 0 ? `${remaining.toLocaleString()} characters left` : "character limit reached"} for ${label}.`
          : ""}
      </span>
    </p>
  );
}

/* ───────────────────────────────────────────────────── Status region ── */

export interface FormStatusProps {
  status: "idle" | "submitting" | "success" | "error";
  message: string;
  /** Sentence shown once a message has demonstrably been received. */
  successTitle?: string;
  successBody?: React.ReactNode;
  /** What a "send another" control does. */
  onReset?: () => void;
  resetLabel?: string;
  ref?: React.Ref<HTMLDivElement>;
}

/**
 * The one place a submission outcome is announced.
 *
 * `role="status"` is polite and `role="alert"` is assertive, and which one the
 * region uses changes with the outcome — a success should not interrupt, an error
 * should. The region is always mounted and empty-when-idle, because a live region
 * that appears at the same moment as its content is frequently not announced at
 * all (assistive tech has to be watching the node before the text arrives).
 */
export function FormStatus({
  status,
  message,
  successTitle = "Your message is with us",
  successBody,
  onReset,
  resetLabel = "Send another message",
  ref,
}: FormStatusProps) {
  if (status === "idle" || status === "submitting") {
    // Kept in the DOM, deliberately empty: see the note above.
    return (
      <div ref={ref} role="status" aria-live="polite" className="empty:hidden" />
    );
  }

  if (status === "success") {
    return (
      <div ref={ref} tabIndex={-1}>
        <Alert tone="success" title={successTitle}>
          {successBody}
          {onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="mt-3 font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {resetLabel}
            </button>
          ) : null}
        </Alert>
      </div>
    );
  }

  return (
    <div ref={ref} tabIndex={-1}>
      <Alert tone="error" assertive title="We could not send that">
        {message}
      </Alert>
    </div>
  );
}
