/**
 * Section 09 — Privacy & Safety.
 *
 * A calm, credible trust section. No security jargon, no unverifiable
 * certification badges. Focuses on what privacy means for the visitor.
 *
 * TODO(verify): Align claims with the legal/security review output.
 */
import { HiLockClosed, HiShieldCheck, HiEyeSlash } from "react-icons/hi2";

const POINTS = [
  {
    icon: HiEyeSlash,
    title: "No one sees your health data unless you share it",
    body: "Your consultations, records and questions are visible only to you and the clinician you choose to see.",
  },
  {
    icon: HiLockClosed,
    title: "Encrypted in transit and at rest",
    body: "Information sent between your device and our servers is protected with industry-standard TLS encryption.",
  },
  {
    icon: HiShieldCheck,
    title: "We do not sell your data",
    body: "Bloom does not share personal health information with advertisers, data brokers, or third parties.",
  },
];

export function PrivacySection() {
  return (
    <section className="bg-background py-section" aria-labelledby="privacy-heading">
      <div className="container-page">
        <div className="grid gap-block lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center">
          {/* Left — statement */}
          <div>
            <p className="eyebrow mb-4">Privacy & Safety</p>
            <h2
              id="privacy-heading"
              className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              Your health is personal. Your care should be private.
            </h2>
            <p className="mt-snug text-text-secondary max-w-prose">
              Bloom is built on the principle that healthcare works best when
              you feel safe. We take concrete steps to protect your
              information and give you control over who sees what.
            </p>
          </div>

          {/* Right — trust points */}
          <ul role="list" className="space-y-stack">
            {POINTS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-ink-50 text-ink-700"
                  aria-hidden="true"
                >
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-ink-900">{title}</h3>
                  <p className="mt-1 text-body-sm leading-relaxed text-text-secondary">
                    {body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
