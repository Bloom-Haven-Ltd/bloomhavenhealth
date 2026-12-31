/**
 * Canonical URL helpers.
 *
 * Rules:
 *  - HTTPS only, apex domain only (`https://bloomhavenhealth.com`).
 *  - No trailing slash, except for the root (`/`).
 *  - No query string or fragment: filters and search state are not indexable
 *    pages, and the root layout does not use query parameters for content.
 *  - Absolute URLs only, built from a fixed string; never from user input.
 */
import { SITE_URL } from "@/lib/site";

/**
 * Normalise a site-relative path: leading slash, no trailing slash, no query
 * string or hash. Rejects protocol-relative and absolute external URLs.
 */
export function canonicalPath(input: string): string {
  let path = input.trim();

  // Strip query string and fragment.
  path = path.split("#")[0].split("?")[0];

  // Reject anything that tries to leave this site.
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith("//")) {
    return "/";
  }

  if (!path.startsWith("/")) path = `/${path}`;

  // Collapse duplicate slashes and remove a trailing slash (except root).
  path = path.replace(/\/{2,}/g, "/");
  if (path.length > 1) path = path.replace(/\/+$/, "");

  return path || "/";
}

/** Absolute canonical URL for a site-relative path. */
export function canonicalUrl(path: string): string {
  const normalised = canonicalPath(path);
  return normalised === "/" ? SITE_URL : `${SITE_URL}${normalised}`;
}

/** Absolute URL for any path or already-absolute URL. */
export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return canonicalUrl(pathOrUrl);
}
