import React from 'react';

export function VisionSection() {
  return (
    <section
      id="vision"
      className="relative flex min-h-screen w-full flex-col justify-center px-6 py-24 sm:px-10"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-pink-400">
            01 &mdash; The Vision
          </p>

          <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.06] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)] sm:text-5xl lg:text-6xl">
            Every breakthrough begins with a continuous step forward.
          </h2>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#090309]/68 p-7 backdrop-blur-md lg:col-span-5 sm:p-8">
          <p className="text-base leading-relaxed text-zinc-200">
            Before momentum becomes visible, it starts as quiet conviction. As value
            compounds across disciplines, raw curiosity takes shape into resilient
            ventures built to outlast the moment.
          </p>

          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Follow the trajectory from initial spark to lasting impact&mdash;crafted for
            founders, builders, and thinkers shaping what comes after now.
          </p>

          <div className="mt-7 flex items-center gap-4 border-t border-white/10 pt-5">
            <span className="h-[1px] w-10 bg-pink-500/80" />
            <span className="text-xs uppercase tracking-[0.24em] text-zinc-300">
              Momentum &middot; Craft &middot; Conviction
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
