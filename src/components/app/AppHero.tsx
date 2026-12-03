import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
// import { AppAvailability } from "@/components/app/AppAvailability"; // used by the release-status aside below
// import { APPS } from "@/content/apps"; // used by the release-status aside below
import { HiArrowRight } from "react-icons/hi2";

/**
 * AppHero — the opening of the acquisition page (brief §7).
 *
 * Design read: trust-first regulated healthcare, so the composition orients
 * instead of selling. Asymmetric 12-column split — the message takes six
 * columns on the left, one real photograph sits five columns deep on the right,
 * and the seventh column is left as deliberate air. No motion, no gradient, no
 * device frame.
 *
 * The right column is a photograph on purpose. We have no real screenshots of a
 * shipped app, and a grey skeleton pretending to be product UI is exactly the
 * kind of claim this phase exists to remove (§25). A stacked white plate behind
 * the image gives it depth without inventing anything.
 *
 * Copy keeps the strict hero budget — eyebrow, one two-line headline, one
 * sixteen-word sentence, two CTAs — so release status stays where it belongs:
 * inside each product section, next to the buttons it describes.
 */
export function AppHero() {
  return (
    <section className="section surface-muted" aria-labelledby="app-hero-heading">
      <div className="container-page grid gap-block lg:grid-cols-12 lg:items-center">
        {/* Message — six columns, anchored left, one accent phrase */}
        <div className="space-y-snug lg:col-span-6">
          <p className="eyebrow">Get the Bloom apps</p>
          <h1
            id="app-hero-heading"
            className="font-display text-h1 font-bold text-balance text-text-primary"
          >
            Two apps, built for{" "}
            <span className="text-text-brand">two different people</span>.
          </h1>
          <p className="max-w-[var(--container-prose)] text-body-lg text-text-secondary">
            Bloom Haven is the app for your own care. Bloom Partner is the app
            for your practice.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg">
              <a href="#choose">
                Choose your app
                <HiArrowRight aria-hidden className="size-4" />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/services">Explore services</Link>
            </Button>
            {/* Neither app is on the stores yet, so the waitlist is the one
                action on this page that a visitor can actually complete today. */}
            <Button asChild variant="outline" size="lg">
              <Link href="/waitlist">Join the waitlist</Link>
            </Button>
          </div>
        </div>

        {/* Real photography, set off-grid. Stacked plate + image panel. */}
        <div className="relative lg:col-span-5 lg:col-start-8">
          <div
            aria-hidden
            className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-3xl border border-border-subtle bg-surface shadow-card sm:translate-x-3.5 sm:translate-y-3.5"
          />
          <div className="relative h-64 overflow-hidden rounded-2xl shadow-floating ring-1 ring-border-subtle sm:h-80 lg:h-[26rem] xl:h-[28rem]">
            <Image
              src="/assets/images/pexels-mizunokozuki-12912159.jpg"
              alt="A young adult using a smartphone"
              fill
              sizes="(max-width: 640px) 92vw, (max-width: 1023px) 70vw, (max-width: 1279px) 40vw, 33vw"
              priority
              className="object-cover object-top"
            />
          </div>
        </div>

        {/* Release status card — commented out on request.
        <aside
          aria-labelledby="app-status-heading"
          className="rounded-2xl border border-border bg-surface p-card shadow-card"
        >
          <h2
            id="app-status-heading"
            className="font-display text-h4 font-bold text-text-primary"
          >
            Release status
          </h2>
          <p className="mt-1 text-body-sm text-text-secondary">
            Live from the same configuration the buttons below use.
          </p>

          <dl className="mt-5 space-y-5">
            {APPS.map((app) => (
              <div key={app.id}>
                <dt className="font-display text-body font-bold text-text-primary">
                  {app.name}
                  <span className="ml-2 font-normal text-text-muted">
                    {app.id === "patient" ? "patient app" : "partner app"}
                  </span>
                </dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  <AppAvailability
                    availability={app.platforms.ios.availability}
                    storeName={app.platforms.ios.storeName}
                  />
                  <AppAvailability
                    availability={app.platforms.android.availability}
                    storeName={app.platforms.android.storeName}
                  />
                </dd>
              </div>
            ))}
          </dl>
        </aside>
        */}
      </div>
    </section>
  );
}

export default AppHero;
