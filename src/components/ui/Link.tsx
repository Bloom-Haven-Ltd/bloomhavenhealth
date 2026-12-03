import * as React from "react";
import NextLink from "next/link";
import { cn } from "@/lib/utils";
import { HiArrowUpRight } from "react-icons/hi2";

/**
 * Link system.
 *
 * Navigation is always a real `<a>`/next/link — never a button with a click
 * handler. Four visual roles plus an external variant:
 *   navigation  top-bar items (active state via aria-current)
 *   inline      links inside prose copy — underlined, never colour-only
 *   cta         "read more" style action with a trailing arrow
 *   footer      footer/column lists
 *   external    always https + rel="noopener noreferrer" + outward icon
 */

export type LinkVariant = "navigation" | "inline" | "cta" | "footer";

const VARIANTS: Record<LinkVariant, string> = {
  navigation:
    "text-label font-semibold text-text-primary transition-colors duration-200 hover:text-text-brand aria-[current=page]:text-text-brand",
  inline:
    "font-semibold text-text-brand underline decoration-primary/40 underline-offset-4 transition-colors duration-200 hover:decoration-primary hover:text-primary-hover",
  cta: "inline-flex items-center gap-1.5 text-body-sm font-semibold text-text-brand transition-colors duration-200 hover:text-primary-hover",
  footer:
    "inline-block text-body-sm text-text-secondary transition-colors duration-200 hover:text-text-brand",
};

export interface AppLinkProps extends React.ComponentProps<typeof NextLink> {
  variant?: LinkVariant;
  /** Marks the item as the current page (`aria-current="page"`). */
  active?: boolean;
  withArrow?: boolean;
}

export function AppLink({
  variant = "inline",
  active = false,
  withArrow = false,
  className,
  children,
  ...props
}: AppLinkProps) {
  return (
    <NextLink
      aria-current={active ? "page" : undefined}
      className={cn(VARIANTS[variant], className)}
      {...props}
    >
      {children}
      {withArrow || variant === "cta" ? (
        <HiArrowUpRight aria-hidden className="size-4 shrink-0" />
      ) : null}
    </NextLink>
  );
}

export interface ExternalLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Exclude<LinkVariant, "navigation">;
  /** Text added for screen readers, e.g. "opens in a new tab". Pass "" to omit. */
  notice?: string;
}

export function ExternalLink({
  variant = "inline",
  notice = "opens in a new tab",
  className,
  children,
  rel,
  target,
  ...props
}: ExternalLinkProps) {
  return (
    <a
      target={target ?? "_blank"}
      rel={rel ?? "noopener noreferrer external"}
      className={cn(VARIANTS[variant], "inline-flex items-center gap-1.5", className)}
      {...props}
    >
      {children}
      <HiArrowUpRight aria-hidden className="size-4 shrink-0" />
      {notice ? <span className="sr-only">({notice})</span> : null}
    </a>
  );
}
