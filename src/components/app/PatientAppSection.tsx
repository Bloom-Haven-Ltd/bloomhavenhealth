import { AppProductSection } from "@/components/app/AppProductSection";

/**
 * PatientAppSection — the Bloom Haven patient app, in its own band.
 *
 * A named wrapper (Phase 7 brief §49) over `AppProductSection`, so the patient
 * and partner products share one structure and can never drift apart.
 */
export function PatientAppSection({ origin }: { origin: string }) {
  return <AppProductSection app="patient" origin={origin} />;
}

export default PatientAppSection;
