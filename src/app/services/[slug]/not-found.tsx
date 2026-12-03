/**
 * /services/[slug] — graceful "not found" for unknown or retired services.
 *
 * Rendered when the detail page calls notFound(). No raw errors, no internal
 * identifiers — just a calm message and a way back to the services hub.
 */
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { HiArrowRight } from "react-icons/hi2";

export default function ServiceNotFound() {
  return (
    <section className="bg-background-muted py-section">
      <div className="container-page text-center">
        <p className="eyebrow mb-4">404</p>
        <h1 className="text-h1 font-display font-semibold tracking-tight text-ink-900">
          Service not found
        </h1>
        <p className="mx-auto mt-3 max-w-prose text-body-lg text-text-secondary">
          The service you&apos;re looking for may have moved or may no longer be available.
        </p>
        <div className="mt-block flex flex-wrap items-center justify-center gap-4">
          <Button asChild variant="primary">
            <Link href="/services">
              Explore all services
              <HiArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
