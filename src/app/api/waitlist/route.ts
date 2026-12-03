/**
 * POST /api/waitlist — the `/waitlist` form's destination.
 *
 * One call into the shared pipeline, same as `/api/contact`: every guard
 * (cross-site refusal, content type, size, throttle, schema, honeypot) lives in
 * `@/lib/inquiry/server` so the three public endpoints cannot drift apart. The
 * only thing that changes for the waitlist is where the validated payload is
 * delivered — `bloom-backend`'s `/public/waitlist` instead of `/public/inquiries`.
 *
 * The `parsed` value handed to `buildPayload` has already passed
 * `waitlistSchema.safeParse` inside the pipeline; the cast restates that fact
 * for the type system. `toBackendWaitlistPayload` then picks fields by name, so
 * the honeypot — which is on the parsed shape — has exactly one way to be lost,
 * and this is not it: it is dropped before the network call.
 *
 * No GET, no HEAD: a form endpoint that answers a GET is an invitation to have
 * itself crawled, cached, or prefetched by a link scanner.
 *
 * Runs on the Node runtime — the in-process throttle and the outbound fetch to
 * `bloom-backend` are both server-only concerns. `BLOOM_API_BASE_URL` and
 * `BLOOM_INQUIRY_INGEST_TOKEN` are read from the server environment and never
 * reach the browser.
 */
import {
  toBackendWaitlistPayload,
  waitlistSchema,
  type WaitlistSignupInput,
} from "@/lib/waitlist/schema";
import { handleInquirySubmission, WAITLIST_THROTTLE } from "@/lib/inquiry/server";

export async function POST(request: Request): Promise<Response> {
  return handleInquirySubmission(request, {
    channel: "website_waitlist",
    schema: waitlistSchema,
    throttle: WAITLIST_THROTTLE,
    backend: {
      path: "/public/waitlist",
      buildPayload: (parsed) => toBackendWaitlistPayload(parsed as WaitlistSignupInput),
    },
  });
}
