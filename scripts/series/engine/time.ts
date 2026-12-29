/** Small curves of time that every part of a film shares. */
export { bump, ease } from "../../../apps/client/src/animation/champion-moves";

export const clamp = (v: number, from = 0, to = 1) =>
  Math.min(to, Math.max(from, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** A push at `at` that shakes itself out: 1 at once, then smaller swings. */
export const jolt = (t: number, at: number, speed = 38, dies = 9) =>
  t < at ? 0 : Math.exp(-(t - at) * dies) * Math.cos((t - at) * speed);
/** The same from rest: it is off a moment later, and swings itself out. */
export const swings = (t: number, at: number, speed = 24, dies = 9) =>
  t < at ? 0 : Math.exp(-(t - at) * dies) * Math.sin((t - at) * speed);
/** A slow wander, never the same twice, about 0 and within 1. */
export const wander = (t: number, seed: number) =>
  (Math.sin(t * 0.61 + seed * 1.7) +
    Math.sin(t * 0.97 + seed * 4.1) * 0.6 +
    Math.sin(t * 1.73 + seed * 2.3) * 0.3) /
  1.9;
