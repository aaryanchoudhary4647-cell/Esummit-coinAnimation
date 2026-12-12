import React from 'react';

const PILLARS = [
  {
    index: '01',
    title: 'Precision Engineering',
    body: 'Turning ambitious prototypes into durable systems designed for real-world scale and reliability.',
  },
  {
    index: '02',
    title: 'Design-Led Ventures',
    body: 'Where craft, clarity, and human interaction elevate complex technology into intuitive products.',
  },
  {
    index: '03',
    title: 'Capital & Conviction',
    body: 'Connecting early-stage builders with mentors and operators who back bold trajectories.',
  },
];

export function InnovationSection() {
  return (
    <section
      id="innovation"
      className="relative flex min-h-screen w-full flex-col justify-center px-6 py-24 sm:px-10"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-pink-400">
            02 &mdash; Innovation
          </p>

          <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.06] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)] sm:text-5xl">
            At the crest where discipline meets imagination.
          </h2>

          <p className="mt-5 text-base leading-relaxed text-zinc-200/95 sm:text-lg">
            Across the central ridge of the summit, ideas are tested in the open&mdash;refined
            through dialogue, iteration, and live experimentation.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="rounded-2xl border border-white/12 bg-[#090309]/70 p-6 backdrop-blur-md transition-colors hover:border-pink-500/40"
            >
              <span className="font-display text-xs font-semibold tracking-[0.24em] text-pink-400">
                {pillar.index}
              </span>
              <h3 className="mt-3 font-display text-lg font-medium text-white">
                {pillar.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300/90">
                {pillar.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
