"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Single motion boundary for the whole site.
 * `reducedMotion="user"` makes every framer-motion component in the tree
 * honour the visitor's `prefers-reduced-motion` setting, which is the
 * accessibility contract documented in DESIGN_SYSTEM.md → Motion.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
