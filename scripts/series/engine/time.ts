/** Small curves of time that every part of a film shares. */
export { bump, ease } from "../../../apps/client/src/animation/champion-moves";

export const clamp = (v: number, from = 0, to = 1) =>
  Math.min(to, Math.max(from, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** From `a` to `b` in one smooth way, `k` of the time gone: how fast it leaves
 *  and how fast it still goes as it gets there, for that whole time. */
export function glide(a: number, b: number, k: number, off = 0, on = 0) {
  const at = clamp(k),
    left = 1 - at;
  return (
    mix(a, b, at * at * (3 - 2 * at)) +
    off * at * left * left -
    on * at * at * left
  );
}
/** A push at `at` that shakes itself out: 1 at once, then smaller swings. */
export const jolt = (t: number, at: number, speed = 38, dies = 9) =>
  t < at ? 0 : Math.exp(-(t - at) * dies) * Math.cos((t - at) * speed);
/** The same from rest: it is off a moment later, and swings itself out. */
export const swings = (t: number, at: number, speed = 24, dies = 9) =>
  t < at ? 0 : Math.exp(-(t - at) * dies) * Math.sin((t - at) * speed);
/** A body's start at a sound: up within three frames, to 1, and down again with
 *  one small give. (Never `jolt` for a body: up and down six times a second, its
 *  outline trembles.) */
export const startle = (t: number, at: number) =>
  STARTS.up * swings(t, at, STARTS.speed, STARTS.dies);
const STARTS = { up: 2.39, speed: 10, dies: 7 } as const;
/** Steps a second in which a pace that changes is added up. */
const PACED = 60;
/** How far something that beats has come by `t`, in radians. Of a pace that
 *  changes all there was is added up: `t` times the pace of the moment would
 *  run through all the past again, and what beats by it would tremble. */
export function beats(t: number, pace: number | ((t: number) => number)) {
  if (typeof pace === "number") return t * pace;
  const whole = Math.floor(t * PACED);
  let sum = (t - whole / PACED) * pace((t + whole / PACED) / 2);
  for (let i = 0; i < whole; i++) sum += pace((i + 0.5) / PACED) / PACED;
  return sum;
}
/** How a paw that does not dare hangs about, within 1: slow enough to be a
 *  motion. (Fear is in a face. An outline that shivers reads as a fault of the
 *  drawing: asked by the owner on 29 December.) */
export const unsure = (t: number, seed = 0) =>
  (Math.sin(t * 2.7 + seed) + 0.5 * Math.sin(t * 4.3 + seed * 1.7)) / 1.5;
/** A slow wander, never the same twice, about 0 and within 1. */
export const wander = (t: number, seed: number) =>
  (Math.sin(t * 0.61 + seed * 1.7) +
    Math.sin(t * 0.97 + seed * 4.1) * 0.6 +
    Math.sin(t * 1.73 + seed * 2.3) * 0.3) /
  1.9;
