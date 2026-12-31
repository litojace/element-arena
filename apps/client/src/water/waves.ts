/**
 * The shape of the game's swell: how high the water stands and how its face
 * takes the light. For painters only (this water's, and the Beach Hut den's
 * sea): slow to work out for every pixel, so the game shows pictures of it.
 */
import { smoothstep } from "../animation/fade-curves";

/** A soft hump: 1 in the middle, 0 from `r` away. */
export const hump = (d: number, r: number) => 1 - smoothstep(0, r, Math.abs(d));

/** Waves that close on themselves across a tile and round the loop:
 * whole cycles across, down and in time. */
const CROSSING = [
  [2, 3, 1, 1],
  [-1, 4, 1, 0.9],
  [3, 2, -1, 0.7],
  [1, -5, 2, 0.75],
  [-3, 5, 2, 0.6],
  [4, 5, 1, 0.5],
  [-2, 7, -2, 0.5],
  [5, -4, 2, 0.35],
] as const;
const SUM = CROSSING.reduce((s, w) => s + w[3], 0);
const STEPS = 4096;
const SINE = Float32Array.from({ length: STEPS }, (_, i) =>
  Math.sin((i / STEPS) * Math.PI * 2),
);
/** The tile's height at (u, v) and the loop's moment, each 0..1. */
export function height(u: number, v: number, t: number) {
  let h = 0;
  for (let i = 0; i < CROSSING.length; i++) {
    const [kx, ky, w, a] = CROSSING[i];
    const c = kx * u + ky * v - w * t + i * 0.37;
    h += a * SINE[((c - Math.floor(c)) * STEPS) & (STEPS - 1)];
  }
  return h / SUM;
}

/** The light on a tile's water at (u, v) and the loop's moment: crests lit
 * (> 0), their backs dark (< 0), flat water clear (0). */
export function faceLight(u: number, v: number, t: number) {
  const up = height(u, v, t),
    // Up the wave's face, toward the far side: what it shows the sky.
    slope = height(u, v + 0.012, t) - height(u, v - 0.012, t),
    s = slope * 3.6,
    // The thin bright line where the lit face turns over.
    crest = hump(s - 0.62, 0.2) * smoothstep(0, 0.35, up);
  return s > 0
    ? smoothstep(0.42, 0.95, s) * 0.5 +
        smoothstep(0.1, 0.6, s) * 0.1 +
        crest * 0.22
    : -smoothstep(0.16, 0.9, -s) * 0.6;
}
