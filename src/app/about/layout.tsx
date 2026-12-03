/**
 * /about layout. Metadata lives in ./page.tsx (single source). This layout is a
 * passthrough so the page-level `title` is not reformatted by a segment template.
 */
export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
