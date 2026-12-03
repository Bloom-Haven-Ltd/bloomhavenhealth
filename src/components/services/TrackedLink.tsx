"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Button, type ButtonVariant, type ButtonSize } from "@/components/ui/Button";
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics";

/**
 * TrackedLink — a Button-styled navigation link that emits a privacy-conscious
 * analytics event on click. Kept as a tiny client leaf so the surrounding page
 * can stay a Server Component. Never carries health data — only route context.
 */
interface TrackedLinkProps {
  event: AnalyticsEvent;
  href: string;
  children: ReactNode;
  params?: Record<string, string | number | boolean>;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function TrackedLink({
  event,
  href,
  children,
  params,
  variant = "primary",
  size,
  className,
}: TrackedLinkProps) {
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <Link href={href} onClick={() => trackEvent(event, { destination: href, ...params })}>
        {children}
      </Link>
    </Button>
  );
}
