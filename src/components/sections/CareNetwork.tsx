/**
 * Section 07 — Healthcare Professionals / Care Network.
 *
 * Builds credibility by showing the human professionals behind Bloom.
 * No fabricated profiles — uses general role categories until
 * real provider data is available (Phase 6 / CMS).
 */
import { HiUserCircle, HiSparkles, HiBuildingStorefront, HiBeaker } from "react-icons/hi2";

const PROFESSIONALS = [
  { icon: HiUserCircle, role: "Doctors", desc: "Licensed physicians for consultations and prescriptions." },
  { icon: HiSparkles, role: "Therapists", desc: "Trained mental-health professionals for one-on-one support." },
  { icon: HiBuildingStorefront, role: "Pharmacists", desc: "Verified pharmacies for discreet medication access." },
  { icon: HiBeaker, role: "Laboratory Professionals", desc: "Accredited labs for confidential testing and results." },
];

export function CareNetwork() {
  return (
    <section className="bg-background py-section" aria-labelledby="care-network-heading">
      <div className="container-page">
        <div className="mx-auto max-w-prose text-center">
          <p className="eyebrow mb-4">Who is behind Bloom</p>
          <h2
            id="care-network-heading"
            className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
          >
            Technology connects you to care. People deliver it.
          </h2>
          <p className="mt-snug text-text-secondary">
            Bloom is not a replacement for qualified healthcare professionals.
            Our platform makes it easier to reach the right doctor, therapist,
            pharmacist, or lab technician — quickly, privately, and without judgment.
          </p>
        </div>
        <ul
          role="list"
          className="mx-auto mt-block grid max-w-4xl gap-card sm:grid-cols-2 lg:grid-cols-4"
        >
          {PROFESSIONALS.map(({ icon: Icon, role, desc }) => (
            <li
              key={role}
              className="flex flex-col items-center gap-3 rounded-xl bg-background-muted p-card text-center"
            >
              <span className="grid size-12 place-items-center rounded-full bg-teal-50 text-teal-700">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="font-semibold text-ink-900">{role}</h3>
              <p className="text-body-sm text-text-secondary">{desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
