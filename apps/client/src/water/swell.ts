/**
 * The pond's swell: a few low waves crossing at different angles and
 * speeds, so a crest gathers, travels a little and sinks where they part.
 * Everything that floats or lies on the water, in the Plaza and in the
 * fishing close-up, asks this one swell how it moves.
 */

/** Low waves: direction (x, y), length (px), seconds a cycle, share. */
const WAVES = [
  { dx: 0.94, dy: 0.34, long: 170, every: 5.2, a: 0.42 },
  { dx: -0.8, dy: 0.6, long: 118, every: 4.1, a: 0.33 },
  { dx: 0.2, dy: -0.98, long: 82, every: 3.3, a: 0.25 },
] as const;

const TAU = Math.PI * 2;

/** The water's height at a place and a moment: -1 (trough) .. 1 (crest). */
export function swell(x: number, y: number, time: number): number {
  let h = 0;
  for (const w of WAVES)
    h +=
      w.a * Math.sin(TAU * ((x * w.dx + y * w.dy) / w.long - time / w.every));
  return h;
}

/** A steady number in 0..1 for a pair of whole numbers. */
export function hash(a: number, b: number): number {
  let n = Math.imul(a + 1, 374761393) + Math.imul(b + 1, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
