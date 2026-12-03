"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { HiCheck, HiChevronDown } from "react-icons/hi2";

/**
 * Form primitives.
 *
 * Rules enforced here (see DESIGN_SYSTEM.md → Forms):
 *  - every control is labelled by a real `<label htmlFor>`; a placeholder is
 *    never the label,
 *  - errors are text, linked with `aria-describedby`, and paired with
 *    `aria-invalid` — colour alone never carries the meaning,
 *  - controls are at least 44px tall, have a visible border in every state and
 *    use the single site-wide focus treatment.
 *
 * Compose them with `FormField`, which wires ids and descriptions together:
 *
 *   <FormField label="Email address" type="email" description="We only use it to reply.">
 *     <Input name="email" autoComplete="email" />
 *   </FormField>
 */

type FieldContextValue = {
  controlId: string;
  describedById?: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
};

const FieldContext = React.createContext<FieldContextValue | null>(null);

function useField() {
  return React.useContext(FieldContext);
}

const CONTROL_BASE =
  "w-full min-h-11 rounded-md border bg-surface px-4 text-body text-text-primary " +
  "transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-text-muted " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus " +
  "disabled:cursor-not-allowed disabled:bg-background-muted disabled:text-text-muted";

const CONTROL_BORDER = "border-border-strong";
const CONTROL_ERROR = "border-error";

/* ------------------------------------------------------------------ Label */

export function FormLabel({
  className,
  htmlFor,
  required,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }) {
  const field = useField();
  return (
    <label
      htmlFor={htmlFor ?? field?.controlId}
      className={cn("block text-label font-semibold text-text-primary", className)}
      {...props}
    >
      {props.children}
      {required || field?.required ? (
        <span className="ml-1 font-normal text-error" aria-hidden>
          *
        </span>
      ) : null}
    </label>
  );
}

/* ------------------------------------------------------------- Description */

export function FormDescription({
  className,
  id: providedId,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const field = useField();
  return (
    <p
      id={providedId ?? field?.describedById}
      className={cn("text-body-sm text-text-secondary", className)}
      {...props}
    />
  );
}

export function FormError({
  className,
  id: providedId,
  children,
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const field = useField();
  if (!children) return null;
  return (
    <p
      id={providedId ?? field?.describedById}
      className={cn("flex items-start gap-1.5 text-body-sm font-semibold text-error", className)}
    >
      <span aria-hidden className="mt-1 size-1.5 shrink-0 rounded-full bg-error" />
      {children}
    </p>
  );
}

/* ---------------------------------------------------------------- Field */

export interface FormFieldProps {
  label: string;
  /** Hide the visible label but keep it for screen readers. */
  hideLabel?: boolean;
  required?: boolean;
  /** Validation message. Renders accessible error text when present. */
  error?: React.ReactNode;
  description?: React.ReactNode;
  /** Additional static hint always shown under the control. */
  hintId?: string;
  className?: string;
  children: React.ReactNode;
  as?: "div" | "fieldset";
}

export function FormField({
  label,
  hideLabel = false,
  required = false,
  error,
  description,
  className,
  children,
  as: Tag = "div",
}: FormFieldProps) {
  const controlId = React.useId();
  const describedById = React.useId();
  const disabled = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && (child.props as { disabled?: boolean }).disabled,
  );

  const value: FieldContextValue = {
    controlId,
    describedById,
    invalid: Boolean(error),
    required,
    disabled,
  };

  return (
    <FieldContext.Provider value={value}>
      <Tag className={cn("space-y-2", className)}>
        <FormLabel className={hideLabel ? "sr-only" : undefined} required={required}>
          {label}
        </FormLabel>
        {children}
        <div id={describedById} className="space-y-1">
          {error ? <FormError>{error}</FormError> : null}
          {!error && description ? <FormDescription>{description}</FormDescription> : null}
        </div>
      </Tag>
    </FieldContext.Provider>
  );
}

/* ---------------------------------------------------------------- Input */

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Leading icon slot (decorative; the label still names the field). */
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon, id, required, disabled, "aria-invalid": ariaInvalid, ...props }, ref) => {
    const field = useField();
    const control = (
      <input
        ref={ref}
        id={id ?? field?.controlId}
        required={required ?? field?.required}
        disabled={disabled ?? field?.disabled}
        aria-invalid={ariaInvalid ?? (field?.invalid ? true : undefined)}
        aria-required={required ?? field?.required ? true : undefined}
        aria-describedby={
          field?.invalid || field?.describedById ? field.describedById : undefined
        }
        className={cn(
          CONTROL_BASE,
          icon ? "pl-11" : undefined,
          field?.invalid ? CONTROL_ERROR : CONTROL_BORDER,
          className,
        )}
        {...props}
      />
    );

    if (!icon) return control;

    return (
      <div className="relative">
        <span
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted [&>svg]:size-5"
        >
          {icon}
        </span>
        {control}
      </div>
    );
  },
);
Input.displayName = "Input";

/* ------------------------------------------------------------- Textarea */

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, id, required, disabled, "aria-invalid": ariaInvalid, ...props }, ref) => {
  const field = useField();
  return (
    <textarea
      ref={ref}
      id={id ?? field?.controlId}
      required={required ?? field?.required}
      disabled={disabled ?? field?.disabled}
      aria-invalid={ariaInvalid ?? (field?.invalid ? true : undefined)}
      aria-describedby={field?.invalid || field?.describedById ? field.describedById : undefined}
      className={cn(
        CONTROL_BASE,
        "min-h-28 resize-y py-3 leading-relaxed",
        field?.invalid ? CONTROL_ERROR : CONTROL_BORDER,
        className,
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

/* --------------------------------------------------------------- Select */

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, id, required, disabled, "aria-invalid": ariaInvalid, children, ...props }, ref) => {
  const field = useField();
  return (
    <div className="relative">
      <select
        ref={ref}
        id={id ?? field?.controlId}
        required={required ?? field?.required}
        disabled={disabled ?? field?.disabled}
        aria-invalid={ariaInvalid ?? (field?.invalid ? true : undefined)}
        aria-describedby={field?.invalid || field?.describedById ? field.describedById : undefined}
        className={cn(
          CONTROL_BASE,
          "cursor-pointer appearance-none pr-11",
          field?.invalid ? CONTROL_ERROR : CONTROL_BORDER,
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <HiChevronDown
        aria-hidden
        className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-text-muted"
      />
    </div>
  );
});
Select.displayName = "Select";

/* ------------------------------------------------------------- Checkbox */

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: React.ReactNode;
  description?: React.ReactNode;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, id, required, disabled, ...props }, ref) => {
    const autoId = React.useId();
    const controlId = id ?? autoId;
    return (
      <div className="flex items-start gap-3">
        <span className="relative inline-flex size-5 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={controlId}
            type="checkbox"
            required={required}
            disabled={disabled}
            className={cn(
              "peer size-5 cursor-pointer appearance-none rounded-xs border-2 border-border-strong bg-surface",
              "checked:border-primary checked:bg-primary",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              "disabled:cursor-not-allowed disabled:bg-background-muted",
              className,
            )}
            {...props}
          />
          <HiCheck
            aria-hidden
            className="pointer-events-none size-4 text-primary-contrast opacity-0 peer-checked:opacity-100"
          />
        </span>
        <label htmlFor={controlId} className="cursor-pointer text-body-sm text-text-primary">
          <span className="font-semibold">{label}</span>
          {description ? (
            <span className="mt-0.5 block text-body-sm text-text-secondary">{description}</span>
          ) : null}
        </label>
      </div>
    );
  },
);
Checkbox.displayName = "Checkbox";

/* ------------------------------------------------------------------ Radio */

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  layout?: "stacked" | "inline";
  disabled?: boolean;
  className?: string;
}

export function RadioGroup({
  name,
  options,
  value,
  defaultValue,
  onChange,
  layout = "stacked",
  disabled,
  className,
}: RadioGroupProps) {
  const field = useField();
  return (
    <div
      role="radiogroup"
      aria-describedby={field?.describedById}
      aria-invalid={field?.invalid ? true : undefined}
      className={cn(layout === "inline" ? "flex flex-wrap gap-3" : "space-y-3", className)}
    >
      {options.map((option) => {
        const id = `${name}-${option.value}`;
        return (
          <div key={option.value} className="flex items-start gap-3">
            <input
              id={id}
              name={name}
              type="radio"
              value={option.value}
              defaultChecked={defaultValue === option.value}
              checked={value === option.value ? true : undefined}
              disabled={disabled || option.disabled}
              onChange={(event) => onChange?.(event.target.value)}
              className={cn(
                "mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-border-strong bg-surface",
                "checked:border-[5px] checked:border-primary",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                "disabled:cursor-not-allowed disabled:bg-background-muted",
              )}
            />
            <label htmlFor={id} className="cursor-pointer text-body-sm">
              <span className="font-semibold text-text-primary">{option.label}</span>
              {option.description ? (
                <span className="mt-0.5 block text-text-secondary">{option.description}</span>
              ) : null}
            </label>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------- Fieldset (grouped radio) */

export function Fieldset({
  legend,
  description,
  className,
  ...props
}: React.FieldsetHTMLAttributes<HTMLFieldSetElement> & {
  legend: string;
  description?: React.ReactNode;
}) {
  return (
    <fieldset className={cn("space-y-3", className)} {...props}>
      <legend className="text-label font-semibold text-text-primary">{legend}</legend>
      {description ? (
        <p className="text-body-sm text-text-secondary">{description}</p>
      ) : null}
      <div className="space-y-3">{props.children}</div>
    </fieldset>
  );
}
