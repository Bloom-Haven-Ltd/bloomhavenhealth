"use client";

import * as React from "react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { HiArrowUturnUp, HiCheck, HiLink, HiSpeakerXMark } from "react-icons/hi2";
import { trackEvent } from "@/lib/analytics";

/**
 * ShareControls — link copy plus two plain hyperlink shares.
 *
 * No share widgets, no third-party scripts, no tracking pixels: WhatsApp and X
 * are reached through their public share URLs, which is a normal link the reader
 * chooses to open. The outbound share links carry the canonical URL from the
 * server (so a shared article always points at its permanent address, and the
 * markup is identical on server and client); "copy link" gives the reader the
 * address they are actually looking at.
 */

interface ShareControlsProps {
  /** Article title — used as the share text, never the reader's query. */
  title: string;
  resourceSlug: string;
  /**
   * Canonical URL, supplied by the Server Component from `SITE_URL`.
   * Reading `window.location` here would mean an effect writing state on every
   * mount; the server already knows the permanent address of the article.
   */
  url: string;
  className?: string;
}

export function ShareControls({ title, resourceSlug, url, className }: ShareControlsProps) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!copied && !failed) return;
    const timer = setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 4000);
    return () => clearTimeout(timer);
  }, [copied, failed]);

  const copyLink = useCallback(async () => {
    try {
      // The reader copies what they are looking at — on a staging preview that
      // is the preview URL, not the canonical one. Read inside the handler, so
      // nothing is derived from `window` during render.
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      trackEvent("resource_share", { resource_slug: resourceSlug, method: "copy_link" });
    } catch {
      // Clipboard can be blocked by permissions or insecure contexts. The
      // reader gets a plain explanation, never a raw security error.
      setFailed(true);
    }
  }, [resourceSlug]);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <p className="text-body-sm font-semibold text-text-secondary">Share this resource</p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong bg-surface px-4 text-body-sm font-semibold text-text-primary transition-colors hover:border-primary hover:text-text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {copied ? (
            <HiCheck aria-hidden className="size-4 text-success" />
          ) : (
            <HiLink aria-hidden className="size-4" />
          )}
          {copied ? "Link copied" : "Copy link"}
        </button>

        <a
          href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("resource_share", { resource_slug: resourceSlug, method: "whatsapp" })}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong bg-surface px-4 text-body-sm font-semibold text-text-primary transition-colors hover:border-primary hover:text-text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <HiArrowUturnUp aria-hidden className="size-4" />
          WhatsApp
          <span className="sr-only">(opens in a new tab)</span>
        </a>

        <a
          href={`https://x.com/intent/post?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("resource_share", { resource_slug: resourceSlug, method: "x" })}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-strong bg-surface px-4 text-body-sm font-semibold text-text-primary transition-colors hover:border-primary hover:text-text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <HiArrowUturnUp aria-hidden className="size-4" />
          X
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      {/* Status is announced, not shown by colour alone (WCAG 4.1.3 / 1.4.1). */}
      <p aria-live="polite" className="text-body-sm">
        {copied ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-success">
            <HiCheck aria-hidden className="size-4" /> Link copied to your clipboard
          </span>
        ) : failed ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-warning">
            <HiSpeakerXMark aria-hidden className="size-4" /> Your browser blocked copying. Select
            the address bar and copy the link manually.
          </span>
        ) : null}
      </p>
    </div>
  );
}
