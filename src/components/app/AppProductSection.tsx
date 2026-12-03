import Link from "next/link";
import { cn } from "@/lib/utils";
import { APP_ANCHORS, getAppById, type AppId } from "@/content/apps";
import { AppFeatureGrid } from "@/components/app/AppFeatureGrid";
import { AppStoreButtons } from "@/components/app/AppStoreButtons";
import { PlatformSelector } from "@/components/app/PlatformSelector";
import { QRCodeCard } from "@/components/app/QRCodeCard";
import { availabilityCopy } from "@/components/app/AppAvailability";
import { SUPPORT_EMAIL } from "@/content/contact";
import { HiArrowRight } from "react-icons/hi2";

/**
 * AppProductSection — one app, end to end: who it is for, what it does, how
 * you get it, and what to do when you cannot (§7 §9 §10 §12 §16 §17 §41 §45).
 *
 * `PatientAppSection` and `PartnerAppSection` are thin wrappers over this, so
 * the two products are always presented the same way and a change to one
 * structure cannot silently skip the other.
 */
export function AppProductSection({
  app,
  origin,
  surface = "default",
}: {
  app: AppId;
  origin: string;
  surface?: "default" | "muted";
}) {
  const product = getAppById(app);
  const isPatient = app === "patient";
  const headingId = `${app}-app-heading`;

  return (
    <section
      id={APP_ANCHORS[app]}
      aria-labelledby={headingId}
      className={cn("section", surface === "muted" && "surface-muted")}
    >
      <div className="container-page space-y-stack">
        {/* ── Who this app is for */}
        <div className="max-w-[var(--container-prose)] space-y-snug">
          <p className="eyebrow">{isPatient ? "The patient app" : "The professional app"}</p>
          <h2 id={headingId} className="font-display text-h2 font-bold text-text-primary">
            {product.name}
            <span className="ml-2 font-normal text-text-muted">
              {isPatient ? "— for you" : "— for your practice"}
            </span>
          </h2>
          <p className="text-body-lg text-text-secondary">{product.tagline}</p>
          <p className="rounded-xl border-l-4 border-primary bg-surface p-4 text-body text-text-secondary">
            <span className="font-semibold text-text-primary">Who it is for: </span>
            {product.audience}
          </p>
          <p className="text-body text-text-secondary">{product.description}</p>
        </div>

        {/* ── What you can actually do */}
        <div className="space-y-snug">
          <h3 className="font-display text-h3 font-bold text-text-primary">
            What you can do with {product.name}
          </h3>
          <AppFeatureGrid app={app} />
        </div>

        {/* ── How it works */}
        <div className="space-y-snug">
          <h3 className="font-display text-h3 font-bold text-text-primary">How it works</h3>
          <ol className="grid list-none gap-card p-0 sm:grid-cols-2 lg:grid-cols-4">
            {product.howItWorks.map((item, index) => (
              <li
                key={item.step}
                className="rounded-2xl border border-border bg-surface p-card shadow-card"
              >
                <span
                  aria-hidden
                  className="font-display text-h3 font-bold text-text-brand"
                >
                  {index + 1}
                </span>
                <h4 className="mt-2 font-display text-body font-bold text-text-primary">
                  {item.step}
                </h4>
                <p className="mt-1 text-body-sm text-text-secondary">{item.description}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* ── Platform options */}
        <div className="space-y-snug">
          <h3 className="font-display text-h3 font-bold text-text-primary">
            Where to get {product.name}
          </h3>
          <PlatformSelector app={app} className="max-w-[var(--container-prose)]" />

          <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
            <div className="space-y-snug">
              <AppStoreButtons app={app} placement={`${app}-section`} />

              <ul className="mt-2 list-none space-y-1 p-0 text-body-sm text-text-secondary">
                {(["ios", "android"] as const).map((platform) => {
                  const listing = product.platforms[platform];
                  return (
                    <li key={platform}>
                      {availabilityCopy(listing.storeName)[listing.availability].sentence()}
                    </li>
                  );
                })}
              </ul>

              <p className="max-w-[var(--container-prose)] text-body-sm text-text-muted">
                {isPatient ? (
                  <>
                    Need help before the app is on your phone?{" "}
                    <Link
                      href="/contact"
                      className="font-semibold text-text-brand underline underline-offset-4"
                    >
                      Contact Bloom Haven
                    </Link>{" "}
                    {/* The address renders only when an operator has verified a
                        mailbox by setting NEXT_PUBLIC_SUPPORT_EMAIL. There is no
                        fallback: the domain this site used to print is proven
                        unable to receive mail (see `src/content/contact.ts`). */}
                    {SUPPORT_EMAIL ? (
                      <>
                        or write to{" "}
                        <a
                          href={`mailto:${SUPPORT_EMAIL}`}
                          className="font-semibold text-text-brand underline underline-offset-4"
                        >
                          {SUPPORT_EMAIL}
                        </a>
                      </>
                    ) : null}
                    .
                  </>
                ) : (
                  <>
                    Health professionals and facilities are onboarded directly by our team —{" "}
                    <Link
                      href="/partners"
                      className="font-semibold text-text-brand underline underline-offset-4"
                    >
                      see how to partner with Bloom Haven
                    </Link>
                    .
                  </>
                )}
              </p>
            </div>

            {/* QR is a desktop convenience. On a phone the store button above
                already opens the right place, so the code is replaced by one
                line telling the visitor to ignore it (§41). */}
            <div className="hidden gap-card md:grid md:grid-cols-2">
              <QRCodeCard app={app} platform="ios" origin={origin} />
              <QRCodeCard app={app} platform="android" origin={origin} />
            </div>
            <p className="text-body-sm text-text-muted md:hidden">
              On a phone? Skip the QR codes — the buttons above open the right store
              directly.
            </p>
          </div>

          <p className="text-body-sm text-text-muted">
            {product.name} asks your phone for a few permissions, and we list every
            one of them with the reason:{" "}
            <a
              href="#app-permissions"
              className="font-semibold text-text-brand underline underline-offset-4"
            >
              see what it requests
            </a>
            .
          </p>
        </div>

        {/* ── Next step for this audience */}
        <div>
          <Link
            href={isPatient ? "/services" : "/partners"}
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {isPatient ? "Explore the care behind the app" : "Partner with Bloom Haven"}
            <HiArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default AppProductSection;
