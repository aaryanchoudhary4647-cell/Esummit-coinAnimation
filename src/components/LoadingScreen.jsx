import React from 'react';

/**
 * Minimal, cinematic preloader displayed until the 3D silver coin GLB is ready.
 */
export function LoadingScreen({ isVisible }) {
  return (
    <div
      aria-hidden={!isVisible}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050205] transition-opacity duration-700 ${
        isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full border border-pink-500/30" />
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-zinc-800 border-t-pink-500" />
      </div>
      <p className="mt-6 font-display text-xs uppercase tracking-[0.35em] text-zinc-400">
        Initializing Experience
      </p>
    </div>
  );
}
