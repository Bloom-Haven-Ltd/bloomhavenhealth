import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

/**
 * Button — the only action primitive on the public site.
 *
 * Rendered as a plain element (no client-side animation library): hover,
 * focus, press and disabled states are CSS, so the component is usable
 * inside Server Components. Motion timings come from the token file.
 *
 * `asChild` merges the styles onto the child element — always use it when the
 * "button" is really a link (`<Button asChild><Link …></Button>`). Never put a
 * Button inside a `<Link>`, and never navigate from an `onClick` handler.
 *
 * Contrast is verified against tokens.css:
 *   primary   #008080 + white text          → 4.8:1  AA
 *   secondary #FDA521 + #5C360D text        → 5.3:1  AA (white on amber fails)
 */

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "link";

export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold " +
  "min-h-11 cursor-pointer select-none transition-[background-color,color,border-color,box-shadow,transform] " +
  "duration-200 ease-[cubic-bezier(0.2,0,0,1)] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus " +
  "active:translate-y-px disabled:pointer-events-none disabled:opacity-50 " +
  "[&_svg]:pointer-events-none [&_svg]:shrink-0";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-contrast shadow-subtle hover:bg-primary-hover hover:shadow-card active:bg-primary-active",
  secondary:
    "bg-secondary text-secondary-contrast shadow-subtle hover:bg-secondary-hover active:bg-secondary-active",
  outline:
    "border border-border-strong bg-surface text-text-primary hover:border-primary hover:bg-primary-soft hover:text-text-brand active:bg-primary-soft",
  ghost: "bg-transparent text-text-brand hover:bg-primary-soft active:bg-primary-soft",
  destructive: "bg-error text-text-inverse hover:brightness-95 active:brightness-90",
  link: "h-auto min-h-0 rounded-none px-0 py-0 text-text-brand underline underline-offset-4 hover:text-primary-hover",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "px-4 text-label",
  md: "px-6 text-body-sm",
  lg: "px-8 py-4 text-body-lg",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Renders the child element (Link, `<a>`, …) with button styling. */
  asChild?: boolean;
  /** Shows a spinner, disables the control and announces busy state. */
  isLoading?: boolean;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      asChild = false,
      isLoading = false,
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    if (asChild) {
      return (
        <Slot
          ref={ref}
          aria-disabled={isDisabled || undefined}
          data-loading={isLoading || undefined}
          className={cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && "w-full", className)}
        >
          {children}
        </Slot>
      );
    }

    return (
      <button
        ref={ref}
        type={props.type ?? "button"}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        data-loading={isLoading || undefined}
        className={cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && "w-full", className)}
        {...props}
      >
        {isLoading && (
          <span
            aria-hidden
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
