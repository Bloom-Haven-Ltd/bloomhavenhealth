/**
 * Section 03 — Trust / Value Proposition strip.
 *
 * Sits directly beneath the hero. Communicates Bloom's core promises
 * in a visually simple, scannable layout. No cards, no animations —
 * just text and a single divider.
 */
import { HiLockClosed, HiChatBubbleLeftRight, HiHeart, HiDevicePhoneMobile } from "react-icons/hi2";

const TRUST_POINTS = [
  { icon: HiLockClosed, label: "Private & Confidential" },
  { icon: HiDevicePhoneMobile, label: "Access Care Anywhere" },
  { icon: HiChatBubbleLeftRight, label: "Judgment-Free Support" },
  { icon: HiHeart, label: "Professional Healthcare" },
];

export function TrustStrip() {
  return (
    <section
      aria-label="Why people trust Bloom"
      className="border-y border-ink-100 bg-surface py-snug"
    >
      <div className="container-page">
        <ul
          role="list"
          className="flex flex-wrap items-center justify-center gap-x-block gap-y-2"
        >
          {TRUST_POINTS.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-3 text-body-sm font-medium text-text-secondary"
            >
              <Icon className="size-5 shrink-0 text-text-brand" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
