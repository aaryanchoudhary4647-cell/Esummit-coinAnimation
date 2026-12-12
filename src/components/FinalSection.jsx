import React from 'react';

export function FinalSection() {
  return (
    <section
      id="final-cta"
      className="relative flex min-h-screen w-full flex-col justify-between px-6 pt-28 pb-10 sm:px-10"
    >
      <div className="mx-auto my-auto w-full max-w-6xl">
        <div className="max-w-2xl rounded-3xl border border-white/12 bg-[#090309]/68 p-8 backdrop-blur-md sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-pink-400">
            04 &mdash; Summit Destination
          </p>

          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Step onto the next horizon.
          </h2>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-200/95 sm:text-lg">
            The pathway converges here&mdash;now the real work begins. Join builders,
            researchers, and founders defining what arrives next.
          </p>

          <div className="mt-8">
            <a
              href="#hero"
              className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 px-8 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-white shadow-[0_0_36px_rgba(255,46,122,0.4)] transition-all hover:scale-[1.02] hover:shadow-[0_0_48px_rgba(255,46,122,0.55)]"
            >
              <span>Claim Your Place</span>
              <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
        </div>
      </div>

      <footer className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-400 sm:flex-row sm:items-center">
        <span className="tracking-wider uppercase">
          E-Summit &rsquo;27 &middot; Standalone 3D Scroll Concept
        </span>
        <span className="text-zinc-500">
          Built with React, Three.js, React Three Fiber &amp; GSAP ScrollTrigger
        </span>
      </footer>
    </section>
  );
}
