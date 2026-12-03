/**
 * /resources/[slug]/not-found.tsx — branded "resource not available" state.
 *
 * Reached when a slug is unknown or its content is not published. The wording
 * says exactly that: it never confirms an article once existed, and it never
 * exposes whether something is unpublished versus mistyped (Phase 6 brief §51,
 * §54).
 */
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { HiArrowRight, HiMagnifyingGlass } from "react-icons/hi2";

export default function ResourceNotFound() {
  return (
    <section className="section surface-muted">
      <div className="container-page">
        <div className="mx-auto max-w-[var(--container-narrow)] space-y-stack text-center">
          <p className="eyebrow mb-2">404</p>
          <h1 className="font-display text-h1 font-bold text-balance text-text-primary">
            We couldn&apos;t find that resource
          </h1>
          <p className="text-body-lg text-text-secondary">
            The page may have moved, or the content may not be published yet. Bloom&apos;s health
            education library is small on purpose — every article is reviewed before it goes live.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-tight">
            <Button asChild>
              <Link href="/resources">
                <HiMagnifyingGlass aria-hidden className="size-4" />
                Browse all resources
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/services">
                Explore services
                <HiArrowRight aria-hidden className="size-4" />
              </Link>
            </Button>
          </div>

          <p className="text-body-sm text-text-muted">
            Looking for something specific?{" "}
            <Link
              href="/contact"
              className="font-semibold text-text-brand underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
            >
              Tell us what to write about
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
