import { AppProductSection } from "@/components/app/AppProductSection";

/**
 * PartnerAppSection — the Bloom Partner professional app, on a muted band so
 * the two products read as siblings rather than one being an afterthought.
 */
export function PartnerAppSection({ origin }: { origin: string }) {
  return <AppProductSection app="partner" origin={origin} surface="muted" />;
}

export default PartnerAppSection;
