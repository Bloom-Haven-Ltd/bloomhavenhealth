/**
 * The client half of an inquiry submission.
 *
 * Both public forms use this, so the three things that are easy to get wrong are
 * each done once, in one place, and shared:
 *
 *   1. **Never claim success on a non-success.** The old contact form had a
 *      transport stub that returned `{ ok: false }` and a success branch that
 *      told the visitor the message had been read. This hook only switches to the
 *      success state when the server's own response says `ok`, and it renders the
 *      server's sentence when it does not — so "we got it" can only ever appear
 *      when somebody actually got it (§64).
 *   2. **Preserve what was typed.** A failed submission must not empty the
 *      message box. Losing a drafted paragraph is the single most reliable way to
 *      make someone give up on a contact form, and it is entirely our problem
 *      when the failure is ours.
 *   3. **Keep PII out of analytics.** The events fired here carry a placement, a
 *      topic and a failure *code*. Never a field value (§49, §50).
 *
 * ── Why `import type` from `./server` ──────────────────────────────────────
 * `server.ts` reads `process.env` at module scope and must never be bundled into
 * the browser. Importing only its *type* is erased at compile time, so nothing at
 * runtime is pulled in. If that ever stops being true the build will fail loudly,
 * which is the intended safety net.
 */
"use client";

import * as React from "react";

import { trackEvent, type AnalyticsEvent } from "@/lib/analytics";
import type { FieldErrors } from "./schema";
import type { InquiryResponse } from "./server";

export type InquiryStatus = "idle" | "submitting" | "success" | "error";

export interface UseInquirySubmitOptions {
  /** Our own route handler, e.g. `/api/contact`. */
  endpoint: string;
  /** Event fired when the submit button is pressed. */
  submitEvent: AnalyticsEvent;
  successEvent: AnalyticsEvent;
  errorEvent: AnalyticsEvent;
  /** Attached to every event so a funnel can be read per placement. */
  placement: string;
  /**
   * Properties carried by the submit event besides `placement`. Defaults to the
   * inquiry behaviour (`topic`), which is correct for the two forms whose whole
   * point is a topic. The waitlist overrides it with `interest` so a launch
   * signup never reports `topic: partnership` because a fallback fired.
   */
  submitMetadata?: (values: Record<string, string>) => Record<string, string>;
}

export interface UseInquirySubmitResult {
  status: InquiryStatus;
  /** Field name → message, straight from the server's validation. */
  fields: FieldErrors;
  /** One flat sentence for the live region. */
  message: string;
  /** Which element to move focus to after a failed submit. */
  errorAt: "fields" | "status" | null;
  submit: (values: Record<string, string>) => Promise<void>;
  reset: () => void;
}

const GENERIC_FAILURE =
  "We could not send that. Please check the highlighted fields and try again.";

export function useInquirySubmit({
  endpoint,
  submitEvent,
  successEvent,
  errorEvent,
  placement,
  submitMetadata,
}: UseInquirySubmitOptions): UseInquirySubmitResult {
  const [status, setStatus] = React.useState<InquiryStatus>("idle");
  const [fields, setFields] = React.useState<FieldErrors>({});
  const [message, setMessage] = React.useState("");
  const [errorAt, setErrorAt] = React.useState<"fields" | "status" | null>(null);

  // A component that unmounts mid-flight (navigation, a collapsed section) must
  // not try to set state on something that no longer exists.
  const mounted = React.useRef(true);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const submit = React.useCallback(
    async (values: Record<string, string>) => {
      setStatus("submitting");
      setFields({});
      setMessage("");
      setErrorAt(null);

      // Only the intent and the placement are reported — the two properties that
      // describe what the visitor came for without describing the person.
      trackEvent(submitEvent, submitMetadata
        ? submitMetadata(values)
        : { placement, topic: values.topic ?? "partnership" });

      let outcome: InquiryResponse | null = null;

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          // Deliberately no `credentials`: the public site has no session, and a
          // same-origin cookie riding along with a lead form would be a CSRF
          // surface we do not need.
          credentials: "omit",
          body: JSON.stringify(values),
        });
        outcome = (await response.json().catch(() => null)) as InquiryResponse | null;

        if (!mounted.current) return;

        if (outcome?.ok) {
          setStatus("success");
          setFields({});
          setMessage("");
          trackEvent(successEvent, { placement });
          return;
        }

        setStatus("error");
        // A code is a category, not content: safe to send, useful to count.
        trackEvent(errorEvent, { placement, code: outcome?.code ?? "unknown" });

        if (outcome?.fields && Object.keys(outcome.fields).length > 0) {
          setFields(outcome.fields);
          setErrorAt("fields");
          setMessage(outcome.message ?? GENERIC_FAILURE);
          return;
        }

        setErrorAt("status");
        setMessage(
          outcome?.message ??
            "We could not reach the Bloom Haven team just now. Nothing you wrote has been lost — please try again in a moment.",
        );
      } catch {
        // A network failure means we have no idea whether the request landed.
        // The honest wording is "we do not know", not "it failed" and emphatically
        // not "it worked".
        if (!mounted.current) return;
        setStatus("error");
        setErrorAt("status");
        setMessage(
          "Your connection dropped before we could confirm the message was received. It may or may not have reached us — please try again.",
        );
        trackEvent(errorEvent, { placement, code: "network" });
      }
    },
    [endpoint, errorEvent, placement, submitEvent, submitMetadata, successEvent],
  );

  const reset = React.useCallback(() => {
    setStatus("idle");
    setFields({});
    setMessage("");
    setErrorAt(null);
  }, []);

  return { status, fields, message, errorAt, submit, reset };
}
