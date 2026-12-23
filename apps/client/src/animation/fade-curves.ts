/**
 * Fade curves: how a light, ring or mark comes and goes without popping
 * (owner, 16 Dec: effects that blink on and off fade in and out instead).
 * Every function is pure, maps a phase to a strength in 0..1, and reaches
 * 0 at the edges where something appears or vanishes, so nothing jumps
 * from nothing to full in one frame. tests/unit/fade-curves.test.ts.
 */

/** 0 below `e0`, 1 above `e1`, an S-curve between (GLSL smoothstep). */
export function smoothstep(e0: number, e1: number, x: number): number {
  if (e1 === e0) return x < e0 ? 0 : 1;
  const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return k * k * (3 - 2 * k);
}

/**
 * An expanding ring's strength over its life `k` (0..1), looping: it rises
 * out of nothing over the first `rise` of its life, then thins to nothing
 * as it spreads. Multiply the ring's own top alpha by it.
 */
export function riseThenThin(k: number, rise = 0.15): number {
  return smoothstep(0, rise, k) * (1 - Math.min(1, Math.max(0, k)));
}

/**
 * Something shown for a stretch of `k` (0..1): it fades in over the first
 * `rise` and out over the last `fall`, full between.
 */
export function fadeInOut(k: number, rise: number, fall: number): number {
  return Math.min(smoothstep(0, rise, k), 1 - smoothstep(1 - fall, 1, k));
}

/**
 * A light passed round `n` lamps, one lamp a step of `run`: lamp `i`'s
 * strength. Each holds full through the middle of its turn and crossfades
 * with its neighbours at the hand-over (both at half), so the light never
 * jumps and never leaves a dark gap.
 */
export function passingLight(run: number, i: number, n: number): number {
  let d = (((run - i - 0.5) % n) + n) % n;
  if (d > n / 2) d -= n;
  return 1 - smoothstep(0.35, 0.65, Math.abs(d));
}
