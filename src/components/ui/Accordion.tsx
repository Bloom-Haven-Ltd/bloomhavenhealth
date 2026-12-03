"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { HiChevronDown } from "react-icons/hi2";

/**
 * Accordion — the FAQ pattern.
 *
 * Built on the WAI-ARIA disclosure pattern: a real `<button>` inside the
 * heading carries `aria-expanded`/`aria-controls` and points at a labelled
 * region. Panels are always in the DOM (searchable and screen-reader
 * accessible), hidden with a CSS grid-rows collapse, so no measuring JS is
 * needed and `prefers-reduced-motion` degrades to an instant switch.
 *
 *   <Accordion defaultValue="q1">
 *     <AccordionItem value="q1" label="Is Bloom free?">
 *       <p>…</p>
 *     </AccordionItem>
 *   </Accordion>
 */

interface AccordionContextValue {
  openItems: Set<string>;
  toggle: (value: string) => void;
  multiple: boolean;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Opened item for uncontrolled single-mode accordions. */
  defaultValue?: string;
  /** Opened items for uncontrolled multiple-mode accordions. */
  defaultValues?: string[];
  /** Allow several panels open at once. */
  multiple?: boolean;
  /** Optional callback fired when an item toggles. `isOpen` is the post-toggle state. */
  onItemToggle?: (value: string, isOpen: boolean) => void;
}

export function Accordion({
  defaultValue,
  defaultValues,
  multiple = false,
  onItemToggle,
  className,
  children,
  ...props
}: AccordionProps) {
  const [openItems, setOpenItems] = React.useState<Set<string>>(
    () => new Set(multiple ? (defaultValues ?? []) : defaultValue ? [defaultValue] : []),
  );

  const toggle = React.useCallback(
    (value: string) => {
      setOpenItems((current) => {
        const willOpen = !current.has(value);
        onItemToggle?.(value, willOpen);
        const next = new Set(multiple ? current : []);
        if (current.has(value)) {
          if (!multiple) return new Set();
          next.delete(value);
        } else {
          next.add(value);
        }
        return next;
      });
    },
    [multiple, onItemToggle],
  );

  return (
    <AccordionContext.Provider value={{ openItems, toggle, multiple }}>
      <div className={cn("divide-y divide-border border-y border-border", className)} {...props}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

export interface AccordionItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  value: string;
  /** Trigger text. Rendered inside a heading, so keep it a short question. */
  label: React.ReactNode;
  /** Optional leading visual (an icon or number). The label still carries meaning. */
  icon?: React.ReactNode;
}

export function AccordionItem({
  value,
  label,
  icon,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const context = React.useContext(AccordionContext);
  const panelId = `accordion-panel-${value}`;
  const triggerId = `accordion-trigger-${value}`;

  if (!context) {
    throw new Error("AccordionItem must be rendered inside <Accordion>.");
  }

  const open = context.openItems.has(value);

  return (
    <div className={cn("py-1", className)} {...props}>
      <h3 className="m-0">
        <button
          type="button"
          id={triggerId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => context.toggle(value)}
          className={cn(
            "group flex w-full items-center justify-between gap-4 rounded-md px-2 py-5 text-left",
            "min-h-11 transition-colors duration-200 hover:bg-background-muted",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          )}
        >
          <span className="flex items-center gap-3 font-display text-h4 font-bold text-text-primary">
            {icon}
            {label}
          </span>
          <HiChevronDown
            aria-hidden
            className={cn(
              "size-5 shrink-0 text-text-muted transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)]",
              open && "rotate-180 text-text-brand",
            )}
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        hidden={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-200 ease-[cubic-bezier(0.2,0,0,1)]",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="px-2 pb-6 pr-10 text-body text-text-secondary">{children}</div>
        </div>
      </div>
    </div>
  );
}
