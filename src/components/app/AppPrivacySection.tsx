import Link from "next/link";
import { APPS, type AppPlatform } from "@/content/apps";
import { HiLockClosed } from "react-icons/hi2";

/** How each platform is spelled for readers, not for code. */
const PLATFORM_LABEL: Record<AppPlatform, string> = {
  ios: "iOS",
  android: "Android",
};

/**
 * AppPrivacySection — what the apps ask your phone for, and why (§13 §29).
 *
 * The permission lists are transcribed from the apps' own manifests and iOS
 * `Info.plist` usage strings, which is the only honest source for this: an app
 * that requests the camera will ask for the camera, whatever the marketing page
 * says. Each entry names the platform it applies to, because the two stores
 * grant different sets.
 *
 * This section deliberately makes no security promises of its own. Words like
 * "encrypted" and "HIPAA-compliant" describe infrastructure claims that belong
 * to the privacy policy and to whoever operates it — a download page is not
 * where they get quietly strengthened.
 */
export function AppPrivacySection() {
  return (
    <section
      id="app-permissions"
      aria-labelledby="app-permissions-heading"
      className="section"
    >
      <div className="container-page space-y-stack">
        <div className="max-w-[var(--container-prose)] space-y-snug">
          <p className="eyebrow flex items-center gap-2">
            <HiLockClosed aria-hidden className="size-4" />
            Privacy and permissions
          </p>
          <h2 id="app-permissions-heading" className="font-display text-h2 font-bold text-text-primary">
            What the apps ask your phone for
          </h2>
          <p className="text-body-lg text-text-secondary">
            A health app should be transparent before it is convenient. These are
            the permissions each app requests, taken from the apps themselves,
            with the reason we give your phone for each one.
          </p>
        </div>

        <div className="grid gap-block lg:grid-cols-2">
          {APPS.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl border border-border bg-surface p-card shadow-card"
            >
              <h3 className="font-display text-h4 font-bold text-text-primary">
                {app.name}
              </h3>
              <dl className="mt-4 divide-y divide-border">
                {app.permissions.map((permission) => (
                  <div key={permission.name} className="py-3">
                    <dt className="font-display text-body font-bold text-text-primary">
                      {permission.name}
                      <span className="ml-2 font-normal text-text-muted">
                        {permission.platforms.map((p) => PLATFORM_LABEL[p]).join(" and ")}
                      </span>
                    </dt>
                    <dd className="mt-1 text-body-sm text-text-secondary">
                      {permission.reason}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        <div className="max-w-[var(--container-prose)] space-y-snug">
          <ul className="list-none space-y-2 p-0 text-body text-text-secondary">
            <li>
              Only you and the professional you are speaking with can see your
              conversation.
            </li>
            <li>
              We do not share your identity with third parties without your
              explicit consent.
            </li>
            <li>
              You can use a name you are comfortable with when you create an
              account.
            </li>
          </ul>
          <p className="text-body-sm text-text-muted">
            The full picture — what we collect, where it is held and how to ask
            for it — is in our{" "}
            <Link
              href="/privacy"
              className="font-semibold text-text-brand underline underline-offset-4"
            >
              privacy policy
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

export default AppPrivacySection;
