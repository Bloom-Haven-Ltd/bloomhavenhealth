import type { ComponentType } from "react";
import {
  HiAcademicCap,
  HiBeaker,
  HiBuildingStorefront,
  HiChatBubbleLeftRight,
  HiHeart,
  HiShieldCheck,
  HiVideoCamera,
} from "react-icons/hi2";

/**
 * Healthcare category theming.
 *
 * Tailwind cannot see dynamically built class names (`bg-${color}/10` silently
 * produces nothing), so every category tint is written out in full here and
 * nowhere else. Three sanctioned tints — brand teal, warm amber accent, neutral
 * ink — alternate deliberately; the palette stays locked (see DESIGN_SYSTEM.md
 * → Colour: one accent).
 *
 * Contrast, verified against tokens.css on its own soft surface:
 *   brand  → text #006b6b on #eaf5f4 → 5.2:1
 *   accent → text #9c5a0c on #fff7e9 → 5.1:1
 *   neutral→ text #3c5254 on #f4f8f8 → 7.8:1
 */

export type ServiceCategory =
  | "sexual"
  | "reproductive"
  | "mental"
  | "telehealth"
  | "pharmacy"
  | "laboratory"
  | "education";

export type CategoryTint = "brand" | "accent" | "neutral";

export interface CategoryTheme {
  tint: CategoryTint;
  /** Icon plate behind the category glyph. */
  plate: string;
  /** Glyph colour. */
  glyph: string;
  /** Soft chip (badge) treatment. */
  chip: string;
  /** Emphasis border. */
  border: string;
}

export const SERVICE_THEME: Record<CategoryTint, CategoryTheme> = {
  brand: {
    tint: "brand",
    plate: "bg-primary-soft",
    glyph: "text-text-brand",
    chip: "bg-primary-soft text-text-brand border border-primary/20",
    border: "border-primary/25",
  },
  accent: {
    tint: "accent",
    plate: "bg-secondary-soft",
    glyph: "text-highlight",
    chip: "bg-secondary-soft text-highlight border border-secondary/30",
    border: "border-secondary/35",
  },
  neutral: {
    tint: "neutral",
    plate: "bg-background-muted",
    glyph: "text-text-secondary",
    chip: "bg-background-muted text-text-secondary border border-border",
    border: "border-border",
  },
};

/** One fixed tint per category — change it here, never at the call site. */
export const CATEGORY_TINT: Record<ServiceCategory, CategoryTint> = {
  sexual: "brand",
  reproductive: "brand",
  mental: "accent",
  telehealth: "brand",
  pharmacy: "accent",
  laboratory: "neutral",
  education: "neutral",
};

export const CATEGORY_ICON: Record<ServiceCategory, ComponentType<{ className?: string }>> = {
  sexual: HiHeart,
  reproductive: HiShieldCheck,
  mental: HiChatBubbleLeftRight,
  telehealth: HiVideoCamera,
  pharmacy: HiBuildingStorefront,
  laboratory: HiBeaker,
  education: HiAcademicCap,
};

export const CATEGORY_LABEL: Record<ServiceCategory, string> = {
  sexual: "Sexual Health",
  reproductive: "Reproductive Health",
  mental: "Mental Health",
  telehealth: "Telehealth",
  pharmacy: "Pharmacy",
  laboratory: "Laboratory",
  education: "Health Education",
};

export function categoryTheme(category: ServiceCategory): CategoryTheme {
  return SERVICE_THEME[CATEGORY_TINT[category]];
}
