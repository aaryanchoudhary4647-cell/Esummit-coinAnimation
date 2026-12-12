import React from 'react';

/**
 * Editable placeholder metrics — replace with verified program figures when integrating.
 */
const IMPACT_METRICS = [
  { value: '48H', label: 'Continuous Build & Showcase Window' },
  { value: '04', label: 'Curated Frontier Innovation Tracks' },
  { value: '100+', label: 'Builder Teams & Prototypes (Placeholder)' },
  { value: '1:1', label: 'Direct Founder & Mentor Reviews' },
];

export function ImpactSection() {
  return (
    <section
      id="impact"
      className="relative flex min-h-screen w-full flex-col justify-center px-6 py-24 sm:px-10"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-pink-400">
            03 &mdash; Measurable Impact
          </p>

          <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.06] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)] sm:text-5xl">
            Built to leave a lasting signal beyond the stage.
          </h2>

          <p className="mt-5 text-base leading-relaxed text-zinc-200/95 sm:text-lg">
            Progress is measured in teams launched, prototypes shipped, and alliances
            forged along the climb.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {IMPACT_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="rounded-2xl border border-white/12 bg-[#090309]/70 p-6 backdrop-blur-md"
            >
              <div className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {metric.value}
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300/90">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
