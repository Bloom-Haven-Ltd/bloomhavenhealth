/**
 * Section 06 — Why Bloom.
 *
 * A large brand-differentiation section with an asymmetric layout:
 * a statement on the left, benefits and a human image on the right.
 * Visual rhythm: this is the "Large" section between two grids.
 */
import Image from "next/image";

const BENEFITS = [
  {
    title: "Designed around you",
    body: "Every feature responds to what young adults actually need — anonymity, speed, and zero judgment.",
  },
  {
    title: "Private by design",
    body: "Your identity and health history are never shared without your explicit consent.",
  },
  {
    title: "Professional support",
    body: "Connect with qualified doctors, therapists and pharmacists who understand your context.",
  },
  {
    title: "Health education that empowers",
    // Phase 6 §3: published articles are educational and state their limits; none
    // carries a named clinician review yet, so "verified / evidence-based" is not
    // a claim the content can support.
    body: "Plain-language health information that states what it knows, what it cites and what it cannot tell you.",
  },
];

export function WhyBloom() {
  return (
    <section className="bg-background-muted py-section" aria-labelledby="why-bloom-heading">
      <div className="container-page">
        <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
          {/* Left — statement */}
          <div>
            <p className="eyebrow mb-4">Why Bloom</p>
            <h2
              id="why-bloom-heading"
              className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              Healthcare should meet you where you are.
            </h2>
            <p className="mt-snug text-body-lg text-text-secondary max-w-prose">
              Bloom was built for the generation that grew up with a phone in
              hand but was never taught how to navigate the health system. We
              remove the barriers — cost, stigma, distance, discomfort — so you
              can focus on what matters: getting well.
            </p>
          </div>

          {/* Right — benefits + image */}
          <div className="space-y-stack">
            <div className="overflow-hidden rounded-2xl shadow-card">
              <Image
                src="/assets/images/pexels-mizunokozuki-12912159.jpg"
                alt="A young adult smiling while using a smartphone, cared for privately"
                width={800}
                height={400}
                className="h-48 w-full object-cover sm:h-56"
              />
            </div>
            <ul role="list" className="space-y-4">
              {BENEFITS.map((b) => (
                <li key={b.title} className="flex gap-3">
                  <span
                    className="mt-1.5 size-2 shrink-0 rounded-full bg-teal-700"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-semibold text-ink-900">{b.title}</h3>
                    <p className="mt-1 text-body-sm leading-relaxed text-text-secondary">
                      {b.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
