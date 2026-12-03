/**
 * POST /api/partner-inquiry — the `/partners` enquiry form's destination.
 *
 * Same pipeline as `/api/contact`, different schema and a different `channel`,
 * which is what lets the team filter their inbox by "this came from a provider"
 * without a separate endpoint, a separate table or a second copy of the guards.
 *
 * A partnership enquiry is a business development lead. It is not an
 * application, it is not a contract, and it grants nothing: nobody is verified
 * by submitting this form, and the page the form sits on has to say so
 * (`src/components/forms/PartnerInquiryForm.tsx`).
 */
import { partnerInquirySchema } from "@/lib/inquiry/schema";
import { handleInquirySubmission, PARTNER_THROTTLE } from "@/lib/inquiry/server";

export async function POST(request: Request): Promise<Response> {
  return handleInquirySubmission(request, {
    channel: "website_partner",
    schema: partnerInquirySchema,
    throttle: PARTNER_THROTTLE,
  });
}
