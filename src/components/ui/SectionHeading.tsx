import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * SectionHeading — one heading contract for every marketing section.
 *
 * Eyebrows ("WHAT WE DO") are a scarce instrument: the design rule is at most
 * one per three sections on a page, so `eyebrow` is opt-in and the component
 * renders no kicker by default.
 *
 * `as` keeps the document outline correct: a page has one `<h1>`; top-level
 * sections use `h2`, sub-blocks `h3`.
 */
export interface SectionHeadingProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  eyebrow?: string;
  as?: "h1" | "h2" | "h3";
  /**
   * `id` placed on the heading element itself, so a `<section aria-labelledby>`
   * can point at the heading rather than at a wrapper. Omitted by default.
   */
  titleId?: string;
  align?: "left" | "center";
  /** `prose` caps the measure at the reading width, `page` uses the shell. */
  width?: "prose" | "page";
  className?: string;
  titleClassName?: string;
}

const TYPE: Record<"h1" | "h2" | "h3", string> = {
  h1: "text-h1",
  h2: "text-h2",
  h3: "text-h3",
};

export function SectionHeading({
  title,
  description,
  eyebrow,
  as: Tag = "h2",
  titleId,
  align = "left",
  width = "prose",
  className,
  titleClassName,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "space-y-snug",
        align === "center" && "mx-auto text-center",
        width === "prose" ? "max-w-[var(--container-prose)]" : "max-w-none",
        className,
      )}
    >
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Tag
        id={titleId}
        className={cn("font-display font-bold text-text-primary", TYPE[Tag], titleClassName)}
      >
        {title}
      </Tag>
      {description ? (
        <p
          className={cn(
            "text-body-lg text-text-secondary",
            align === "center" ? "mx-auto" : undefined,
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
