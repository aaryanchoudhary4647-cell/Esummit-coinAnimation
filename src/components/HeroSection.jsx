import React from 'react';

export function HeroSection() {
  return (
    <section id="hero" className="relative flex h-screen w-full items-center justify-center px-6 pb-[14vh] sm:px-10">
      <img
        src="/assets/esummit-logo.png"
        alt="BIT Mesra's E-Summit '27: The Economy of Ideas"
        draggable={false}
        className="h-auto w-full max-w-75 select-none sm:max-w-100 lg:max-w-140"
      />
    </section>
  );
}
