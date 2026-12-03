import * as React from "react";
import { cn } from "@/lib/utils";
import {
  HiCheckCircle,
  HiExclamationTriangle,
  HiInformationCircle,
  HiXCircle,
} from "react-icons/hi2";

/**
 * Alert — inline messaging that is always paired with an icon and a text
 * label, never colour alone (WCAG 1.4.1).
 *
 * `critical` is reserved for crisis/safety messaging and renders the strongest
 * treatment; use it only where a visitor's immediate wellbeing is involved.
 */

export type AlertTone = "info" | "success" | "warning" | "error" | "brand" | "critical";

const TONES: Record<AlertTone, { wrapper: string; icon: string }> = {
  info: {
    wrapper: "border-info/25 bg-info-soft text-info",
    icon: "text-info",
  },
  success: {
    wrapper: "border-success/25 bg-success-soft text-success",
    icon: "text-success",
  },
  warning: {
    wrapper: "border-warning/25 bg-warning-soft text-warning",
    icon: "text-warning",
  },
  error: {
    wrapper: "border-error/25 bg-error-soft text-error",
    icon: "text-error",
  },
  brand: {
    wrapper: "border-primary/20 bg-primary-soft text-text-brand",
    icon: "text-text-brand",
  },
  critical: {
    wrapper: "border-error/40 bg-error-soft text-error",
    icon: "text-error",
  },
};

const ICONS: Record<AlertTone, React.ComponentType<{ className?: string }>> = {
  info: HiInformationCircle,
  success: HiCheckCircle,
  warning: HiExclamationTriangle,
  error: HiXCircle,
  brand: HiInformationCircle,
  critical: HiExclamationTriangle,
};

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: AlertTone;
  title?: string;
  /** Hides the leading icon (the title must then carry the meaning). */
  hideIcon?: boolean;
  /** Emits `role="alert"` for errors that appear as a result of an action. */
  assertive?: boolean;
}

export function Alert({
  className,
  tone = "info",
  title,
  hideIcon = false,
  assertive = false,
  children,
  ...props
}: AlertProps) {
  const Icon = ICONS[tone];
  return (
    <div
      role={assertive ? "alert" : "note"}
      className={cn(
        "flex gap-3 rounded-md border p-4 text-body-sm leading-relaxed",
        TONES[tone].wrapper,
        className,
      )}
      {...props}
    >
      {!hideIcon && <Icon className={cn("mt-0.5 size-5 shrink-0", TONES[tone].icon)} />}
      <div className="min-w-0 space-y-1">
        {title && <p className="font-bold">{title}</p>}
        <div className="text-text-secondary [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-2">
          {children}
        </div>
      </div>
    </div>
  );
}
