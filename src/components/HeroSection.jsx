import React from 'react';

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen w-full items-center justify-center px-6 pt-16 py-50 sm:px-10"
    >
      <img
        src="/assets/esummit-logo.png"
        alt="BIT Mesra's E-Summit '27 — The Economy of Ideas"
        decoding="async"
        fetchPriority="high"
        draggable={false}
        className="h-auto w-full max-w-[300px] select-none drop-shadow-[0_10px_36px_rgba(0,0,0,0.75)] sm:max-w-[440px] lg:max-w-[560px]"
      />
    </section>
  );
}
