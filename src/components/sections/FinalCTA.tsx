/**
 * Section 12 — Final CTA + App Download.
 *
 * Combines the app-acquisition call and the closing brand statement into one
 * section. Server component; the store buttons are real anchors and degrade to
 * a plainly-labelled "Coming soon" state when no listing exists, so this band
 * can never promise a download that is not there.
 */
import { AppStoreButtons } from "@/components/app/AppStoreButtons";
import { HiArrowRight } from "react-icons/hi2";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function FinalCTA() {
  return (
    <section className="bg-background py-section" aria-labelledby="final-cta-heading">
      <div className="container-page">
        <div className="rounded-2xl bg-gradient-to-br from-teal-800 to-teal-950 p-8 sm:p-12 lg:p-16 text-center shadow-floating">
          <p className="eyebrow text-teal-200">
            Ready when you are
          </p>
          <h2
            id="final-cta-heading"
            className="mx-auto mt-4 max-w-prose text-h2 text-balance font-display font-semibold tracking-tight text-white"
          >
            Your health matters. Take the next step with Bloom.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-body-lg leading-relaxed text-teal-100">
            Bloom Haven, our patient app, keeps private consultations, appointments
            and prescriptions in one place. Here is what it does — and where it is
            available today.
          </p>

          {/* Store buttons — real anchors when a listing exists, an honest
              "Coming soon" state when it does not */}
          <div className="mt-8 flex justify-center">
            <AppStoreButtons app="patient" placement="final-cta" showNotes={false} />
          </div>

          {/* Secondary: the full acquisition page */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button
              asChild
              variant="ghost"
              className="text-teal-200 hover:bg-white/10 hover:text-white"
            >
              <Link href="/get-the-app">
                See app features and availability
                <HiArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="text-teal-200 hover:bg-white/10 hover:text-white"
            >
              <Link href="/services">Or explore services first</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
