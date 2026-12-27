/**
 * The curves the Look effects time themselves with (entrances, victories,
 * auras): each takes a moment and gives back 0 to 1. Pure, so an effect
 * drawn at the same moment is the same picture in a match, on a stage, in a
 * thumbnail and in the Plaza.
 */
export const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
/** 0 → 1 as `t` goes from `a` to `b`. */
export const span = (t: number, a: number, b: number) =>
  clamp01((t - a) / (b - a));
/** From `a` to `b`, `k` of the way (0 to 1). */
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** The color from `a` to `b`, `k` of the way (0 to 1). */
export const lerpColor = (a: number, b: number, k: number) => {
  const part = (shift: number) =>
    Math.round(mix((a >> shift) & 255, (b >> shift) & 255, k)) << shift;
  return part(16) | part(8) | part(0);
};
export const easeOut = (k: number) => 1 - (1 - k) ** 3;
export const easeIn = (k: number) => k * k;
/** The way out: 1 until `a`, then faster and faster down to 0 at `b`. */
export const leave = (t: number, a: number, b: number) =>
  1 - easeIn(span(t, a, b));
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
