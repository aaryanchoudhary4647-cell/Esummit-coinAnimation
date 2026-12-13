import React from 'react';

const band = (stops) => `linear-gradient(135deg, transparent ${stops})`;

/** Static CSS backdrop with diagonal light streaks (costs nothing per frame). */
export function CoinBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: 'radial-gradient(ellipse 42% 30% at 60% 66%, rgba(200,0,64,.5), transparent 75%), radial-gradient(ellipse 90% 60% at 60% 85%, #3a0016 0%, #110006 50%, #030001 100%)' }}>
      <div className="absolute left-0 top-0 h-[70vh] w-[40vw]"
        style={{
          background: band('18%, rgba(120,0,42,.45) 22%, transparent 23%, rgba(90,0,32,.3) 27%, rgba(255,16,96,.85) 33%, transparent 33.3%, transparent 44%, rgba(225,0,80,.65) 51%, transparent 51.3%'),
          maskImage: 'radial-gradient(ellipse at top left, #000 45%, transparent 75%)',
        }} />
      <div className="absolute right-0 top-0 h-[55vh] w-[28vw]"
        style={{
          background: band('38%, rgba(150,0,55,.35) 46%, transparent 46.3%, transparent 58%, rgba(120,0,45,.28) 63%, transparent 63.3%'),
          maskImage: 'radial-gradient(ellipse at top right, #000 40%, transparent 75%)',
        }} />
    </div>
  );
}
