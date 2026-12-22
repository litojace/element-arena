/**
 * The timing curves the drawn cosmetic effects share (entrances, victories,
 * knockout finishes): pure functions of a moment, so a thumbnail, the
 * Wardrobe's stage and a match all draw the same frame at the same time.
 */
export const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
/** How far `t` is through [a, b], 0..1. */
export const span = (t: number, a: number, b: number) =>
  clamp01((t - a) / (b - a));
export const easeOut = (k: number) => 1 - (1 - k) ** 3;
export const easeIn = (k: number) => k * k;
/** Level at both ends. */
export const smooth = (k: number) => k * k * (3 - 2 * k);
/** A pop with a little overshoot (0 → 1). */
export const pop = (k: number) =>
  k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
/** In, held, then out: 0 → 1 → 0 over [a, b] … [c, d]. */
export const life = (t: number, a: number, b: number, c: number, d: number) =>
  Math.min(span(t, a, b), 1 - span(t, c, d));
/** The same "random" number every frame for the same n, in [0, 1). */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
