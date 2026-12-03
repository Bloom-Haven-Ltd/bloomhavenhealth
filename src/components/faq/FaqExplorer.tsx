"use client";

import * as React from "react";
import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { AppLink } from "@/components/ui/Link";
import { Accordion, AccordionItem } from "@/components/ui/Accordion";
import { HiMagnifyingGlass, HiXMark } from "react-icons/hi2";
import { trackEvent } from "@/lib/analytics";
import type { FaqCategory, FaqCategoryId, SearchableFaqItem } from "@/content/faq";
import { normalizeFaqText } from "@/content/faq";

/**
 * FaqExplorer — search, category filter and the accordion itself.
 *
 * Why the shape is what it is (Phase 8 brief §27–§31, and the same invariants
 * Phase 6 established for `ResourceLibrary`):
 *
 *  - **The whole published FAQ is in the first HTML.** The server renders every
 *    question; this component only decides which of them are visible. `useSearchParams()`
 *    is deliberately *not* used: on a statically prerendered route it forces the
 *    subtree to client-only rendering, and a help page whose answers exist only
 *    after hydration is a help page that fails the moment JS is blocked or slow.
 *  - **The URL is the store.** `?q=` and `?cat=` are read through
 *    `useSyncExternalStore` and written with `history.replaceState`, so a filtered
 *    view is shareable, survives refresh, and behaves sensibly on back/forward —
 *    without a router round trip and without a `setState` inside an effect.
 *  - **Filtering is local.** ~20 items already on the page need no index, no
 *    network call and no third-party search provider, which is also why a
 *    visitor's question never leaves the browser (§33).
 *  - **Analytics counts, it does not read.** A search reports how many answers
 *    came back, never what was typed: "am I pregnant", "HIV test", "withdraw"
 *    are health inferences, and a FAQ query is the single most sensitive string
 *    this site ever accepts (§49, §50).
 *  - **Groups re-key on filter change.** An accordion whose open item has been
 *    filtered out would keep stale state, so each group remounts when the query
 *    changes. A new search is a new intent; losing one open panel is cheap.
 */

interface Filters {
  query: string;
  category: FaqCategoryId | "all";
  /** A `/faq#question-id` link opens the answer it points at. */
  hash: string;
}

/** A search is reported once typing settles, not per keystroke. */
const SEARCH_REPORT_DELAY_MS = 1200;

/* --- the URL as an external store ------------------------------------ */

type Listener = () => void;
const listeners = new Set<Listener>();

function subscribe(listener: Listener) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  window.addEventListener("hashchange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
    window.removeEventListener("hashchange", listener);
  };
}

/** `replaceState` fires no event, so subscribers are notified by hand. */
function notifyListeners() {
  listeners.forEach((listener) => listener());
}

/* One string is the snapshot, because `useSyncExternalStore` compares snapshots
   with `Object.is`: returning a freshly built object every time would re-render
   the tree on every unrelated event. `?search#hash` is stable for a given URL. */
function readUrl() {
  return `${window.location.search}${window.location.hash}`;
}

/** The prerendered document is always the complete, unfiltered library. */
function readServerUrl() {
  return "";
}

function writeFilters(query: string, category: FaqCategoryId | "all") {
  const params = new URLSearchParams();
  // The raw value, not the trimmed one: the URL is the input's source of truth,
  // so trimming here would delete the space a visitor just typed in a two-word
  // question ("lab results") and drag the caret backwards.
  if (query) params.set("q", query);
  if (category !== "all") params.set("cat", category);
  const qs = params.toString();
  // Keep any `#question-id` anchor: it is the reader's position on the page, and
  // dropping it mid-filter would jump them back to the top.
  const hash = window.location.hash;
  const base = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  const next = `${base}${hash}`;
  if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState(null, "", next);
    notifyListeners();
  }
}

function parseFilters(url: string): Filters {
  // `search` and `hash` arrive as one snapshot string. Rewriting a leading `#`
  // as `?__hash=` lets a single URLSearchParams parse both halves, so there is
  // only one matching rule to keep in sync with the render.
  const params = new URLSearchParams(url.replace(/^#/, "?"));
  const category = params.get("cat");
  return {
    query: params.get("q") ?? "",
    category: category && category !== "all" ? (category as FaqCategoryId) : "all",
    hash: (params.get("__hash") ?? "").replace(/^#/, ""),
  };
}

/* --- component -------------------------------------------------------- */

interface FaqExplorerProps {
  /** Every item, in editorial order, with `category` already assigned. */
  items: SearchableFaqItem[];
  categories: FaqCategory[];
  counts: Record<FaqCategoryId, number>;
  total: number;
}

export function FaqExplorer({ items, categories, counts, total }: FaqExplorerProps) {
  const url = useSyncExternalStore(subscribe, readUrl, readServerUrl);
  const { query, category, hash } = useMemo(() => parseFilters(url), [url]);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const terms = useMemo(
    () => normalizeFaqText(query).split(" ").filter(Boolean),
    [query],
  );

  const results = useMemo(
    () =>
      items.filter((item) => {
        if (category !== "all" && item.category !== category) return false;
        if (terms.length === 0) return true;
        return terms.every((term) => item.haystack.includes(term));
      }),
    [items, category, terms],
  );

  const hasFilters = terms.length > 0 || category !== "all";

  /* Counts the list the reader is about to see, so a reported `result_count`
     is never the one from the previous keystroke. */
  const countMatches = useCallback(
    (value: string, picked: FaqCategoryId | "all") => {
      const words = normalizeFaqText(value).split(" ").filter(Boolean);
      return items.filter((item) => {
        if (picked !== "all" && item.category !== picked) return false;
        if (words.length === 0) return true;
        return words.every((term) => item.haystack.includes(term));
      }).length;
    },
    [items],
  );

  useEffect(() => {
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, []);

  const handleQueryChange = useCallback(
    (value: string) => {
      const picked = currentCategory();
      writeFilters(value, picked);
      /* Report a search once, after the reader stops typing — not per keystroke,
         and never with what they typed (§33, §49). */
      if (searchTimer.current) clearTimeout(searchTimer.current);
      if (!value.trim()) return;
      const resultCount = countMatches(value, picked);
      searchTimer.current = setTimeout(
        () => trackEvent("faq_search", { result_count: resultCount }),
        SEARCH_REPORT_DELAY_MS,
      );
    },
    [countMatches],
  );

  const handleCategoryChange = useCallback(
    (next: FaqCategoryId | "all") => {
      const value = currentQuery();
      const resolved: FaqCategoryId | "all" = next === currentCategory() ? "all" : next;
      writeFilters(value, resolved);
      trackEvent("faq_category_filter", {
        topic: resolved,
        result_count: countMatches(value, resolved),
      });
    },
    [countMatches],
  );

  const reset = useCallback(() => {
    writeFilters("", "all");
    trackEvent("faq_clear_search", { result_count: total });
  }, [total]);

  /* Groups follow the editorial order of `categories`, not of the results, so a
     filtered view never rearranges the page underneath the reader. */
  const groups = useMemo(
    () =>
      categories
        .map((meta) => ({ meta, items: results.filter((item) => item.category === meta.id) }))
        .filter((group) => group.items.length > 0),
    [categories, results],
  );

  return (
    <div className="space-y-stack">
      <div role="search" className="space-y-2">
        <label htmlFor="faq-search" className="text-body-sm font-semibold text-text-primary">
          Search the answers
        </label>
        <div className="relative">
          <HiMagnifyingGlass
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-text-muted"
          />
          <input
            id="faq-search"
            type="search"
            name="q"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Search questions…"
            autoComplete="off"
            className="min-h-11 w-full rounded-full border border-border-strong bg-surface py-3 pl-12 pr-12 text-body text-text-primary placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
          {query ? (
            <button
              type="button"
              onClick={() => handleQueryChange("")}
              className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-text-secondary transition-colors hover:bg-background-muted hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <HiXMark aria-hidden className="size-4" />
              <span className="sr-only">Clear search</span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-body-sm font-semibold text-text-secondary" id="faq-topic-label">
          Browse by topic
        </span>
        <FilterChip
          label={`All (${total})`}
          active={category === "all"}
          onClick={() => handleCategoryChange("all")}
        />
        {categories.map((meta) => (
          <FilterChip
            key={meta.id}
            label={`${meta.label} (${counts[meta.id] ?? 0})`}
            active={category === meta.id}
            onClick={() => handleCategoryChange(meta.id)}
          />
        ))}
      </div>

      <p aria-live="polite" className="text-body-sm text-text-secondary">
        {results.length === 0
          ? "No answer on this page matches those words yet."
          : `Showing ${results.length} of ${total} answers`}
        {hasFilters ? (
          <button
            type="button"
            onClick={reset}
            className="ml-2 font-semibold text-text-brand underline underline-offset-4 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Clear filters
          </button>
        ) : null}
      </p>

      {results.length === 0 ? (
        <NoMatches onReset={reset} />
      ) : (
        <div className="space-y-block">
          {groups.map((group) => (
            <FaqGroup
              /* Re-key on the active query: see the header note on stale open state. */
              key={`${group.meta.id}-${terms.join(" ")}`}
              meta={group.meta}
              items={group.items}
              defaultOpen={group.items.some((item) => item.id === hash) ? hash : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* --- one category's accordion ----------------------------------------- */

function FaqGroup({
  meta,
  items,
  defaultOpen,
}: {
  meta: FaqCategory;
  items: SearchableFaqItem[];
  /** The item a `/faq#question-id` link points at, when this group holds it. */
  defaultOpen?: string;
}) {
  /* A deep link opening a panel is a fact the funnel wants to know once; it is
     analytics, not state, so it belongs in an effect — and it stays one because
     `defaultOpen` is already the URL-derived value above. */
  const deepLinkReported = useRef(false);

  useEffect(() => {
    if (!defaultOpen || deepLinkReported.current) return;
    deepLinkReported.current = true;
    trackEvent("faq_question_open", {
      topic: meta.id,
      question_id: defaultOpen,
      source: "deeplink",
    });
  }, [defaultOpen, meta.id]);

  return (
    <section aria-labelledby={`faq-group-${meta.id}`}>
      <div className="max-w-[var(--container-prose)]">
        <h2
          id={`faq-group-${meta.id}`}
          className="font-display text-h4 font-bold text-text-primary"
        >
          {meta.label}
        </h2>
        <p className="mt-1 text-body-sm text-text-secondary">{meta.blurb}</p>
      </div>

      <Accordion
        className="mt-4"
        defaultValue={defaultOpen}
        onItemToggle={(value, isOpen) => {
          trackEvent(isOpen ? "faq_question_open" : "faq_question_close", {
            topic: meta.id,
            question_id: value,
          });
        }}
      >
        {items.map((item) => (
          <AccordionItem key={item.id} value={item.id} label={item.question}>
            {/* `id` is the anchor a `FAQPage` structured-data entry and any
                `/faq#<id>` share link resolve to. */}
            <div id={item.id} className="scroll-mt-24">
              <p className="leading-relaxed">{item.answer}</p>
            </div>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

/* --- empty state (§64) ------------------------------------------------ */

function NoMatches({ onReset }: { onReset: () => void }) {
  return (
    <div className="rounded-xl border border-border bg-background-muted p-card text-center">
      <p className="font-display text-h4 font-bold text-text-primary">
        That question is not answered here yet
      </p>
      <p className="mx-auto mt-2 max-w-[var(--container-narrow)] text-body-sm leading-relaxed text-text-secondary">
        Try a shorter or different word — &ldquo;refund&rdquo; rather than &ldquo;how do I get my
        money back&rdquo; — or clear the filters to see every answer. If it is still missing, that
        is worth telling us: an unanswered question is how this page learns what to write next.
      </p>
      <div className="mt-stack flex flex-wrap items-center justify-center gap-3">
        <Button variant="outline" onClick={onReset}>
          Clear search
        </Button>
        <AppLink
          variant="cta"
          href="/contact"
          onClick={() => trackEvent("faq_contact_cta_click", { placement: "no-results" })}
        >
          Ask us directly
        </AppLink>
      </div>
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-11 rounded-full border px-4 text-body-sm font-semibold transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        active
          ? "border-primary bg-primary text-primary-contrast"
          : "border-border-strong bg-surface text-text-secondary hover:border-primary hover:text-text-brand",
      )}
    >
      {label}
    </button>
  );
}

/* --- helpers that read the live URL ---------------------------------- */

/* Handlers stay stable by reading the URL at call time instead of closing over
   render-time state, which would go stale between keystrokes. The hash is
   included because `writeFilters` must not silently drop a deep-link anchor. */
function currentUrl() {
  return `${window.location.search}${window.location.hash}`;
}
function currentQuery() {
  return parseFilters(currentUrl()).query;
}
function currentCategory(): FaqCategoryId | "all" {
  return parseFilters(currentUrl()).category;
}
