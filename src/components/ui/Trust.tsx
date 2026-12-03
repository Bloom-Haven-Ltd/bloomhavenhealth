import * as React from "react";
import { cn } from "@/lib/utils";
import {
  HiCheckBadge,
  HiHandRaised,
  HiInformationCircle,
  HiLockClosed,
  HiShieldCheck,
} from "react-icons/hi2";

/**
 * Trust components.
 *
 * These render claims — they do not create them. Every piece of copy is passed
 * in by the page, which means the claim has to exist in writing somewhere
 * before it can appear on screen. The components deliberately provide no
 * default marketing text, no counts, no percentages and no certification
 * names (see Phase 2 brief §49 / DESIGN_SYSTEM.md → Trust).
 *
 * Never use these for: patient numbers, success rates, awards, partnerships,
 * regulator approvals, security certifications or testimonials that Bloom has
 * not documented.
 */

export interface TrustBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The claim, in the visitor's words. Short. */
  label: string;
  /** Optional supporting detail that makes the claim checkable. */
  detail?: string;
  icon?: React.ReactNode;
  tone?: "brand" | "neutral" | "warning";
  size?: "sm" | "md";
}

const TONES = {
  brand: "border-primary/20 bg-primary-soft text-text-brand",
  neutral: "border-border bg-background-muted text-text-secondary",
  warning: "border-secondary/30 bg-secondary-soft text-highlight",
} as const;

export function TrustBadge({
  className,
  label,
  detail,
  icon,
  tone = "brand",
  size = "md",
  ...props
}: TrustBadgeProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-md border p-4",
        TONES[tone],
        size === "sm" && "gap-2 p-3",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span aria-hidden className={cn("shrink-0 [&>svg]:size-6", size === "sm" && "[&>svg]:size-5")}>
          {icon}
        </span>
      ) : null}
      <div className="min-w-0">
        <p
          className={cn(
            "font-display font-bold leading-snug text-text-primary",
            size === "sm" ? "text-body-sm" : "text-body",
          )}
        >
          {label}
        </p>
        {detail ? (
          <p className="mt-1 text-body-sm text-text-secondary">{detail}</p>
        ) : null}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- Named presets */

export function PrivacyHighlight({
  claim,
  detail,
  className,
}: {
  claim: string;
  detail?: string;
  className?: string;
}) {
  return (
    <TrustBadge
      className={className}
      icon={<HiLockClosed />}
      label={claim}
      detail={detail}
    />
  );
}

export function SecurityHighlight({
  claim,
  detail,
  className,
}: {
  claim: string;
  detail?: string;
  className?: string;
}) {
  return (
    <TrustBadge className={className} icon={<HiShieldCheck />} label={claim} detail={detail} />
  );
}

/**
 * Shows which professionals a visitor can reach. `credential` is rendered
 * exactly as supplied — the component adds no verification language of its own.
 */
export function ProfessionalVerification({
  role,
  credential,
  detail,
  className,
}: {
  role: string;
  credential: string;
  detail?: string;
  className?: string;
}) {
  return (
    <TrustBadge
      className={className}
      icon={<HiCheckBadge />}
      label={role}
      detail={credential ? `${credential}${detail ? ` — ${detail}` : ""}` : detail}
    />
  );
}

/**
 * Availability must describe reality. Pass the opening pattern you can support
 * ("Mon–Sat, 9am–9pm WAT", "In-app messages, replies within one working day").
 * `status` only controls the visual weight; it never adds a claim.
 */
export function ServiceAvailability({
  availability,
  detail,
  status = "open",
  className,
}: {
  availability: string;
  detail?: string;
  status?: "open" | "closed" | "neutral";
  className?: string;
}) {
  const dot =
    status === "open"
      ? "bg-success"
      : status === "closed"
        ? "bg-error"
        : "bg-border-strong";
  return (
    <TrustBadge
      className={className}
      tone={status === "neutral" ? "neutral" : "brand"}
      icon={<span aria-hidden className={cn("size-2.5 rounded-full", dot)} />}
      label={availability}
      detail={detail}
    />
  );
}

/** Small inline status pill: the coloured dot is always accompanied by text. */
export function StatusPill({
  label,
  status = "open",
  className,
}: {
  label: string;
  status?: "open" | "closed" | "neutral";
  className?: string;
}) {
  const dot =
    status === "open" ? "bg-success" : status === "closed" ? "bg-error" : "bg-border-strong";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-label font-semibold text-text-secondary",
        className,
      )}
    >
      <span aria-hidden className={cn("size-2 rounded-full", dot)} />
      {label}
    </span>
  );
}

/* ------------------------------------------------------------- Disclaimer */

/**
 * HealthcareDisclaimer — the safety net that belongs wherever health advice is
 * read: articles, service pages, FAQ and the footer.
 *
 * The wording below is the generic, non-regulatory standing text used until
 * Bloom Haven's approved legal copy is supplied. Do not strengthen it into
 * claims about compliance, licensing or data protection law.
 */
export function HealthcareDisclaimer({
  className,
  variant = "card",
  children,
}: {
  className?: string;
  variant?: "card" | "inline";
  children?: React.ReactNode;
}) {
  const text =
    children ??
    "Bloom Haven shares health information and connects you with clinicians. It does not replace emergency care, a diagnosis or treatment from a doctor. In an emergency, contact your local emergency services.";

  if (variant === "inline") {
    return (
      <p
        className={cn(
          "flex items-start gap-2 text-body-sm text-text-muted",
          className,
        )}
      >
        <HiHandRaised aria-hidden className="mt-0.5 size-4 shrink-0" />
        <span>{text}</span>
      </p>
    );
  }

  return (
    <aside
      className={cn(
        "rounded-md border border-border-subtle bg-background-muted p-4",
        className,
      )}
    >
      <p className="flex items-start gap-2 text-body-sm text-text-secondary">
        <HiInformationCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
        <span>{text}</span>
      </p>
    </aside>
  );
}
