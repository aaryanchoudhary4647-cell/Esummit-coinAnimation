export const TRAVEL = 44; // wave distance over the whole page
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Slab top height: a travelling wave plus the fixed far rise from the reference art. */
export const surfaceY = (z, p) =>
  0.75 * Math.cos(((2 * Math.PI) / 11) * (z + 2.6 - p * TRAVEL)) + Math.min(4, 0.5 * Math.max(0, -7 - z));
