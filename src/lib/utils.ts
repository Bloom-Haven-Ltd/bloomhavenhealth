import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * The merger has to be told which of this project's `text-*` classes are font sizes.
 *
 * The type scale in `tokens.css` is semantic (`text-body-lg`, `text-h4`, `text-label`),
 * so a font size and a text colour both reach the merger as `text-*`. tailwind-merge
 * only recognises t-shirt sizes by default, files `text-body-sm` in the `font-size`
 * group and `text-primary-contrast` in the same bucket as a conflicting value — and
 * then deletes the earlier class from the string.
 *
 * That was not cosmetic. `cn(BASE, VARIANTS[variant], SIZES[size])` in Button dropped
 * every variant's label colour (white-on-teal became inherited ink, about 3.5:1 — a
 * WCAG AA failure on the site's primary CTA), and any `text-caption text-text-muted`
 * paragraph silently lost its size.
 *
 * Registering the scale keeps colour-versus-colour merging last-wins, so a caller's
 * `className` still overrides a variant's colour exactly as before. When a `--text-*`
 * token is added to `tokens.css`, add its class name here too.
 */
const TEXT_SCALE = [
  "body",
  "body-lg",
  "body-sm",
  "caption",
  "display",
  "h1",
  "h2",
  "h3",
  "h4",
  "label",
] as const;

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": TEXT_SCALE.map((step) => `text-${step}`),
    },
  },
});

/**
 * Utility to merge tailwind classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Dates are only ever rendered from a real `publishedAt` / `updatedAt` value in
 * the content model — never defaulted to "today" (Phase 6 brief §24).
 */
export function formatDate(iso: string, style: "long" | "month" = "long"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(
    "en-GB",
    style === "month"
      ? { month: "long", year: "numeric" }
      : { day: "numeric", month: "long", year: "numeric" },
  );
}

/** Stable heading ids for the article table of contents (deep links + TOC). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}
