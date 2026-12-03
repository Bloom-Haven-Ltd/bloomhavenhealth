import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

/**
 * Card — grouping with hierarchy, nothing more.
 *
 * `elevated`/`interactive` are reserved for cards that genuinely sit above the
 * page or respond to the user; most content should use `default` (hairline
 * border, no shadow) or `quiet` (no border at all, surface colour only).
 * Shadows come from the elevation scale in tokens.css, never inline values.
 *
 * No animation library: the interactive lift is a CSS transform, so Card works
 * in Server Components and in reduced-motion environments.
 */

export type CardVariant =
  | "default"
  | "elevated"
  | "outlined"
  | "interactive"
  | "quiet"
  | "brand";

const BASE =
  "rounded-xl border border-border bg-surface p-card text-text-primary shadow-none " +
  "transition-[transform,box-shadow,border-color,background-color] duration-200 " +
  "ease-[cubic-bezier(0.2,0,0,1)]";

const VARIANTS: Record<CardVariant, string> = {
  default: "shadow-subtle",
  elevated: "shadow-card",
  outlined: "border-border-strong bg-surface shadow-none",
  interactive:
    "shadow-subtle hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-floating focus-within:border-primary",
  quiet: "border-transparent bg-background-muted",
  brand: "border-transparent bg-primary text-text-on-brand",
};

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  /** Let the card render its child element (e.g. a `<Link>` wrapper). */
  asChild?: boolean;
  /** Remove the built-in padding when a component owns the spacing. */
  unpadded?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", asChild = false, unpadded = false, children, ...props }, ref) => {
    const classes = cn(BASE, VARIANTS[variant], unpadded && "p-0", className);

    if (asChild) {
      return (
        <Slot ref={ref} className={classes}>
          {children}
        </Slot>
      );
    }

    return (
      <div ref={ref} className={classes} {...props}>
        {children}
      </div>
    );
  },
);

Card.displayName = "Card";

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-2", className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("font-display text-h3 font-bold text-balance", className)} {...props} />
  );
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-body text-text-secondary", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-stack", className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-stack flex items-center gap-3", className)} {...props} />;
}
