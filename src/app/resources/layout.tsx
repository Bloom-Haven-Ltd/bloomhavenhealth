/**
 * Segment layout for /resources.
 *
 * Deliberately a passthrough. Metadata for the hub lives in `page.tsx` and for
 * each article in `[slug]/page.tsx` (via `generateMetadata`) — putting a title
 * template here would double-brand article titles, and the previous layout
 * claimed "Verified Health Truths" and "verified articles", which is a
 * verification claim the site cannot support. See docs/RESOURCES.md.
 */
export default function ResourcesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
