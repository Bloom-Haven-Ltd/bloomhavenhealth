/**
 * POST /api/contact — the `/contact` form's destination.
 *
 * The handler itself is one call, and that is deliberate: every guard worth
 * having lives in `@/lib/inquiry/server` so the two public endpoints cannot drift
 * apart, and so the whole pipeline is testable as a plain function rather than
 * as a Next-specific artefact.
 *
 * No GET, no HEAD: a form endpoint that answers a GET is an invitation to have
 * itself crawled, cached, or prefetched by a link scanner.
 *
 * Runs on the Node runtime — the in-process throttle and the outbound fetch to
 * `bloom-backend` are both server-only concerns. `BLOOM_API_BASE_URL` and
 * `BLOOM_INQUIRY_INGEST_TOKEN` are read from the server environment and never
 * reach the browser.
 */
import { contactInquirySchema } from "@/lib/inquiry/schema";
import { CONTACT_THROTTLE, handleInquirySubmission } from "@/lib/inquiry/server";

export async function POST(request: Request): Promise<Response> {
  return handleInquirySubmission(request, {
    channel: "website_contact",
    schema: contactInquirySchema,
    throttle: CONTACT_THROTTLE,
  });
}
