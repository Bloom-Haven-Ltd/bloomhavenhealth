"use client";

import * as React from "react";
import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { HiMagnifyingGlass, HiXMark } from "react-icons/hi2";
import { ResourceCard } from "./ResourceCard";
import type { SearchableResource } from "./resource-data";
import { trackEvent } from "@/lib/analytics";

/**
 * ResourceLibrary — search, topic filter and results grid in one client leaf.
 *
 * Why it works this way:
 *  - It deliberately does NOT call `useSearchParams()`. On a statically
 *    prerendered page that hook makes Next bail the entire subtree out to
 *    client-side rendering, so the library would exist only in JavaScript: no
 *    cards in the HTML for crawlers, nothing left for a reader without JS.
 *    Keeping the grid server-rendered is worth more than the hook's convenience
 *    (brief §41, §52).
 *  - The URL is the state. `window.location.search` is read through
 *    `useSyncExternalStore` (the URL is exactly the kind of external system it
 *    is for) and written with `history.replaceState`, so `?search=…&topic=…`
 *    stays shareable, refresh-safe and back/forward predictable (brief §9)
 *    without a router round trip and without a cascading setState-in-effect.
 *  - `getServerSnapshot` returns the empty query, so the prerendered document
 *    always contains the complete published library; a shared, filtered URL
 *    narrows it right after hydration.
 *  - Filtering happens in the browser over content we already ship. No search
 *    API, no third-party provider: a reader's health query never leaves the
 *    page (brief §33). Analytics record that a search happened and how many
 *    results it returned — never the query itself.
 *  - Search covers title, excerpt, topic and tags. Body text is deliberately
 *    not duplicated into the client payload; with a library this small it would
 *    cost more than it returns.
 */

interface Filters {
  query: string;
  topic: string;
}

const NEUTRAL_SEARCH = "";

/** A search is counted once typing settles, not per keystroke. */
const SEARCH_REPORT_DELAY_MS = 1200;

/* --- the URL as an external store ------------------------------------ */

type Listener = () => void;
const listeners = new Set<Listener>();

function subscribe(listener: Listener) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

/** Called after we write the URL ourselves — `replaceState` fires no event. */
function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function readSearch() {
  return window.location.search;
}

function readServerSearch() {
  return NEUTRAL_SEARCH;
}

function writeFilters(query: string, topic: string) {
  const params = new URLSearchParams();
  // The raw value, not the trimmed one: the URL is the input's source of truth,
  // so trimming here would erase a space the reader just typed while entering a
  // two-word query ("mental health") and yank the caret backwards.
  if (query) params.set("search", query);
  if (topic !== "all") params.set("topic", topic);
  const qs = params.toString();
  const next = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  if (next !== `${window.location.pathname}${window.location.search}`) {
    window.history.replaceState(null, "", next);
    notifyListeners();
  }
}

function parseFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  return { query: params.get("search") ?? "", topic: params.get("topic") ?? "all" };
}

/* --- component -------------------------------------------------------- */

interface ResourceLibraryProps {
  resources: SearchableResource[];
  categories: { key: string; label: string }[];
  className?: string;
}

export function ResourceLibrary({ resources, categories, className }: ResourceLibraryProps) {
  const search = useSyncExternalStore(subscribe, readSearch, readServerSearch);
  const { query, topic } = useMemo(() => parseFilters(search), [search]);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const terms = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [query],
  );

  const results = useMemo(
    () =>
      resources.filter((item) => {
        if (topic !== "all" && item.categoryKey !== topic) return false;
        if (terms.length === 0) return true;
        return terms.every((term) => item.keywords.includes(term));
      }),
    [resources, terms, topic],
  );

  const hasFilters = terms.length > 0 || topic !== "all";

  const reset = useCallback(() => {
    writeFilters("", "all");
    trackEvent("resource_filter", {
      category: "all",
      result_count: resources.length,
      action: "reset",
    });
  }, [resources.length]);

  const handleQueryChange = useCallback((value: string) => {
    writeFilters(value, currentTopic());
    /* Report a search once, after the reader stops typing — not on every
       keystroke, and never with what they typed (brief §33, §34). */
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      if (value.trim()) {
        trackEvent("resource_search", { page_path: window.location.pathname });
      }
    }, SEARCH_REPORT_DELAY_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, []);

  const handleTopicChange = useCallback(
    (key: string) => {
      const next = key === currentTopic() ? "all" : key;
      writeFilters(currentQuery(), next);
      trackEvent("resource_filter", { category: next });
    },
    [],
  );

  const showAllTopics = useCallback(() => {
    writeFilters(currentQuery(), "all");
    trackEvent("resource_filter", { category: "all" });
  }, []);

  return (
    <div className={cn("space-y-stack", className)}>
      {/* Search */}
      <div role="search" className="space-y-2">
        <label htmlFor="resource-search" className="text-body-sm font-semibold text-text-primary">
          Search health resources
        </label>
        <div className="relative">
          <HiMagnifyingGlass
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-text-muted"
          />
          <input
            id="resource-search"
            type="search"
            name="search"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="e.g. communication, anxiety, testing"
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
        <noscript>
          <p className="text-body-sm text-text-secondary">
            Every published resource is listed below and reads normally without JavaScript — only
            the search box and topic filters need it.
          </p>
        </noscript>
      </div>

      {/* Topic filters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-body-sm font-semibold text-text-secondary" id="topic-filter-label">
          Filter by topic
        </span>
        <FilterChip label="All" active={topic === "all"} onClick={showAllTopics} />
        {categories.map((category) => (
          <FilterChip
            key={category.key}
            label={category.label}
            active={topic === category.key}
            onClick={() => handleTopicChange(category.key)}
          />
        ))}
      </div>

      {/* Live status */}
      <p aria-live="polite" className="text-body-sm text-text-secondary">
        {results.length === 0
          ? "No resources match these filters yet."
          : `Showing ${results.length} ${results.length === 1 ? "resource" : "resources"}`}
        {hasFilters ? (
          <button
            type="button"
            onClick={reset}
            className="ml-2 font-semibold text-text-brand underline underline-offset-4 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Reset
          </button>
        ) : null}
      </p>

      {/* Results */}
      {results.length === 0 ? (
        <div className="rounded-xl border border-border bg-background-muted p-card text-center">
          <p className="font-display text-h4 font-bold text-text-primary">
            Nothing matched that search
          </p>
          <p className="mx-auto mt-2 max-w-[var(--container-narrow)] text-body-sm text-text-secondary">
            Try a different topic, or browse everything Bloom has published. New health education
            resources are added after clinical review.
          </p>
          <Button variant="outline" className="mt-stack" onClick={reset}>
            Show all resources
          </Button>
        </div>
      ) : (
        <ul role="list" className="grid gap-card sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <li key={item.article.id}>
              <ResourceCard
                article={item.article}
                context={hasFilters ? "hub_filtered" : "hub_library"}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* Readers of the live URL, used inside callbacks so the handlers stay stable. */
function currentQuery() {
  return parseFilters(window.location.search).query;
}
function currentTopic() {
  return parseFilters(window.location.search).topic;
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
