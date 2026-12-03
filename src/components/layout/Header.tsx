"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { AppLink } from "@/components/ui/Link";
import { HiBars3, HiXMark } from "react-icons/hi2";

/**
 * Site header.
 *
 * Desktop (lg and up): logo · primary navigation · waitlist CTA · app CTA.
 * Below lg: logo · menu button that opens a disclosure panel with dialog
 * behaviour — Escape closes it, focus moves into the panel and returns to the
 * trigger, and the page behind stops scrolling.
 *
 * The desktop row switched from `md` to `lg` when the waitlist button joined
 * the CTA pair: five links and two buttons measure past 900px, which a 768px
 * tablet cannot hold without clipping the logo. The hamburger panel is the
 * honest presentation for that width, not a downgrade — it carries the same
 * links and both CTAs.
 *
 * The panel keeps its links in the DOM as real `<a>` elements, so navigation
 * still works with JS disabled and the active route is exposed via
 * `aria-current="page"`.
 */

const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Resources", href: "/resources" },
  { label: "Partners", href: "/partners" },
  { label: "Contact", href: "/contact" },
];

const CTA = { label: "Get the App", href: "/get-the-app" };

/**
 * The waitlist gets a button, not a nav link: it would otherwise appear twice
 * in the same bar, and a text link among About/Services/Contact reads as a
 * page to browse rather than the one commitment a visitor can complete today
 * (neither app is on the stores yet). Outline treatment keeps "Get the App"
 * the single filled CTA instead of competing with it.
 */
const WAITLIST_CTA = { label: "Join the Waitlist", href: "/waitlist" };

export function Header() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const pathname = usePathname();
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 20;
      setIsScrolled((current) => (current === next ? current : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu whenever the route changes.
  React.useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  // Escape to close + body scroll lock while the panel is open.
  React.useEffect(() => {
    if (!isMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        toggleRef.current?.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    const firstFocusable = panelRef.current?.querySelector<HTMLElement>("a, button");
    firstFocusable?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isMenuOpen]);

  const isActive = (href: string) => pathname === href;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding] duration-300",
        isScrolled || isMenuOpen
          ? "border-b border-border bg-surface/95 py-1 shadow-subtle backdrop-blur-md"
          : "border-b border-transparent bg-transparent py-3",
      )}
    >
      <nav
        aria-label="Main"
        className="container-page flex items-center justify-between gap-4"
      >
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2 rounded-md"
          aria-label="Bloom Haven Health — home"
        >
          {/* `/web-trans.png` is a 1670×420 horizontal lockup (4:1). It used to be
              drawn inside a square 56px / 72px box with `object-contain`, which
              letterboxed the whole thing to roughly 56×14px — the wordmark rendered
              at a few CSS pixels tall on every screen. Sized by aspect ratio now,
              so the box is the artwork: 40px tall on mobile, 48px from `md` up. */}
          <Image
            src="/web-trans.png"
            alt="Bloom Haven Health"
            width={1670}
            height={420}
            sizes="(max-width: 767px) 159px, 191px"
            className="h-10 w-auto md:h-12"
            priority
          />
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <AppLink
              key={link.href}
              href={link.href}
              variant="navigation"
              active={isActive(link.href)}
              className="relative after:absolute after:-bottom-1.5 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:rounded-full after:bg-primary after:transition-[width] after:duration-300 hover:after:w-full aria-[current=page]:after:w-5"
            >
              {link.label}
            </AppLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Button asChild variant="outline" size="sm">
            <Link
              href={WAITLIST_CTA.href}
              onClick={() => trackEvent("waitlist_cta_click", { placement: "header" })}
            >
              {WAITLIST_CTA.label}
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href={CTA.href}>{CTA.label}</Link>
          </Button>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-md border border-border bg-surface text-text-primary lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span className="sr-only">{isMenuOpen ? "Close menu" : "Open menu"}</span>
          {isMenuOpen ? <HiXMark aria-hidden className="size-6" /> : <HiBars3 aria-hidden className="size-6" />}
        </button>
      </nav>

      <AnimatePresence>
        {isMenuOpen ? (
          <motion.div
            ref={panelRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="absolute left-4 right-4 top-full mt-2 rounded-xl border border-border bg-surface p-4 shadow-floating lg:hidden"
          >
            <ul className="space-y-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-md px-3 text-body font-semibold transition-colors",
                      isActive(link.href)
                        ? "bg-primary-soft text-text-brand"
                        : "text-text-primary hover:bg-background-muted",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-2 border-t border-border pt-3">
              <Button asChild fullWidth variant="outline">
                <Link
                  href={WAITLIST_CTA.href}
                  onClick={() => trackEvent("waitlist_cta_click", { placement: "mobile_menu" })}
                >
                  {WAITLIST_CTA.label}
                </Link>
              </Button>
              <Button asChild fullWidth>
                <Link href={CTA.href}>{CTA.label}</Link>
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

export default Header;
