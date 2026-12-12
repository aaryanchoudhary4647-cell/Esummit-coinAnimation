import React from 'react';

const NAV_ITEMS = [
  { label: 'Vision', href: '#vision' },
  { label: 'Innovation', href: '#innovation' },
  { label: 'Impact', href: '#impact' },
  { label: 'Summit', href: '#final-cta' },
];

export function Navigation() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-white/[0.06] bg-[#050205]/45 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-10">
        <a
          href="#hero"
          className="flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.26em] text-white transition-opacity hover:opacity-80"
        >
          <span className="h-2 w-2 rounded-full bg-pink-500 shadow-[0_0_12px_#ff2e7a]" />
          <span>E-Summit &rsquo;27</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400 transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href="#final-cta"
          className="rounded-full border border-pink-500/40 bg-pink-500/10 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-pink-200 transition-all hover:border-pink-400 hover:bg-pink-500/20"
        >
          Reserve Pass
        </a>
      </div>
    </header>
  );
}
