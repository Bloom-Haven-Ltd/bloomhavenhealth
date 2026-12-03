"use client";

import { ExternalLink } from "@/components/ui/Link";
import { HiUser } from "react-icons/hi2";
import { trackEvent } from "@/lib/analytics";
import type { Founder } from "@/content/about";

/**
 * TeamCard — a real founder profile (no AI faces, no placeholder people).
 *
 * A tiny client leaf so the About page stays a Server Component while the
 * LinkedIn click is still tracked. Uses an initials avatar because a verified
 * photo is a flagged content gap — never a fabricated portrait.
 */
function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function TeamCard({ founder }: { founder: Founder }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-ink-100 bg-surface p-card text-center shadow-subtle">
      <span
        className="mb-5 grid size-24 place-items-center rounded-full bg-teal-50 font-display text-h3 font-bold text-teal-800"
        aria-hidden="true"
      >
        {initials(founder.name)}
      </span>
      <span className="sr-only">
        <HiUser aria-hidden="true" /> Photo pending — showing initials.
      </span>
      <h3 className="font-display text-h4 font-semibold text-ink-900">{founder.name}</h3>
      <p className="mt-1 text-body-sm font-medium text-text-brand">{founder.role}</p>
      <ExternalLink
        href={founder.linkedin}
        variant="cta"
        className="mt-5"
        onClick={() =>
          trackEvent("about_team_profile_click", {
            section: "team",
            destination: founder.linkedin,
            person_role: founder.role,
          })
        }
      >
        <span className="sr-only">{`View ${founder.name} on LinkedIn`}</span>
        <span aria-hidden="true">LinkedIn</span>
      </ExternalLink>
    </div>
  );
}
