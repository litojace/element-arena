// What the lagoon's pieces are painted with.
import type { Ctx } from "../raid-map-atlas";

const TAU = Math.PI * 2;
type Stops = [number, string][];

/** A seeded run of chances, the same on every phone. */
export function rng(s: number) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** An uneven edge: a wave round an angle, between -1 and 1. */
export const wob = (a: number, s: number) =>
  Math.sin(a * 3 + s) * 0.5 +
  Math.sin(a * 7 + s * 2.1) * 0.3 +
  Math.sin(a * 13 + s * 3.7) * 0.2;
export const circ = (c: Ctx, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
};
export const rad = (
  c: Ctx,
  x: number,
  y: number,
  r0: number,
  r1: number,
  stops: Stops,
) => {
  const g = c.createRadialGradient(x, y, r0, x, y, r1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
};
