import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Badge — status and category labels.
 *
 * A badge never carries meaning by colour alone: the text is the signal and
 * the colour only groups related items (see DESIGN_SYSTEM.md → Colour).
 * `pill` is the default shape; `tile` is for square metadata chips in cards.
 */

export type BadgeVariant =
  | "neutral"
  | "brand"
  | "brandSoft"
  | "accent"
  | "accentSoft"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "outline";

export type BadgeSize = "sm" | "md";

const VARIANTS: Record<BadgeVariant, string> = {
  neutral: "bg-background-muted text-text-secondary border border-border",
  brand: "bg-primary text-primary-contrast border border-transparent",
  brandSoft: "bg-primary-soft text-text-brand border border-primary/20",
  accent: "bg-secondary text-secondary-contrast border border-transparent",
  accentSoft: "bg-secondary-soft text-highlight border border-secondary/30",
  success: "bg-success-soft text-success border border-success/25",
  warning: "bg-warning-soft text-warning border border-warning/25",
  error: "bg-error-soft text-error border border-error/25",
  info: "bg-info-soft text-info border border-info/25",
  outline: "bg-transparent text-text-secondary border border-border-strong",
};

const SIZES: Record<BadgeSize, string> = {
  sm: "px-2.5 py-0.5 text-label",
  md: "px-3 py-1 text-body-sm",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Renders as `<small>`-style uppercase metadata. Use sparingly. */
  uppercase?: boolean;
  icon?: React.ReactNode;
}

export const Badge = ({
  className,
  variant = "neutral",
  size = "sm",
  uppercase = false,
  icon,
  children,
  ...props
}: BadgeProps) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full font-semibold leading-none",
      uppercase && "uppercase tracking-[0.08em]",
      VARIANTS[variant],
      SIZES[size],
      className,
    )}
    {...props}
  >
    {icon ? (
      <span aria-hidden className="inline-flex [&>svg]:size-3.5">
        {icon}
      </span>
    ) : null}
    {children}
  </span>
);
