/**
 * How the Storm Twins' ribbon is stroked in a comic, whole or fraying: a band
 * that is as thick as asked along its line and runs thin into the curl that
 * holds each end. In rig units.
 */
import type Phaser from "phaser";
import { RIBBON_COLORS } from "../../keepers/storm-twins-fx";

export interface RibbonPoint {
  x: number;
  y: number;
}

/**
 * A stroke along `path`, `half(s)` thick each side at `s` (0 to 1): short
 * lines with a round joint between them and round ends, so no seam shows.
 */
export function taper(
  g: Phaser.GameObjects.Graphics,
  path: readonly RibbonPoint[],
  half: (s: number) => number,
  color: number,
) {
  const last = path.length - 1;
  g.fillStyle(color, 1);
  for (let i = 0; i < last; i++) {
    const a = path[i],
      b = path[i + 1];
    g.lineStyle(2 * half((i + 0.5) / last), color, 1);
    g.lineBetween(a.x, a.y, b.x, b.y);
    g.fillCircle(a.x, a.y, half(i / last));
  }
  g.fillCircle(path[last].x, path[last].y, half(1));
}

/** `color` turned toward white by `k`: opaque, so its joints don't show. */
const whitened = (color: number, k: number) =>
  [16, 8, 0].reduce((sum, shift) => {
    const part = (color >> shift) & 255;
    return sum + (Math.round(part + (255 - part) * k) << shift);
  }, 0);

/** How far in from its end the ribbon is still thinner, and how thin there. */
const GATHERS = 14;
const GATHERED = 0.3;
/**
 * How much of its thickness the ribbon has at `u` (0 to 1) of `long`: a twin
 * gathers its end in a curl no thicker than the ribbon itself, and a flat end
 * stuck out past it as a square corner.
 */
export function gatheredAt(u: number, long: number): number {
  const k = Math.min(1, (Math.min(u, 1 - u) * long) / GATHERS);
  return GATHERED + (1 - GATHERED) * k * k * (3 - 2 * k);
}

/** The ribbon itself: its dark edge, its two halves, its light. */
export function paintBand(
  g: Phaser.GameObjects.Graphics,
  line: readonly RibbonPoint[],
  band: {
    /** Half its thickness at `u` (0 to 1 along it), and its dark edge's. */
    half: (u: number) => number;
    edge: number;
    light: number;
  },
) {
  const middle = (line.length - 1) / 2,
    long = line[line.length - 1].x - line[0].x;
  const thick = (u: number, extra = 0) =>
    (band.half(u) + extra) * gatheredAt(u, long);
  const halves = [
    { part: line.slice(0, middle + 1), from: 0, color: RIBBON_COLORS.fizz },
    { part: line.slice(middle), from: 0.5, color: RIBBON_COLORS.crackle },
  ];
  taper(g, line, (u) => thick(u, band.edge), RIBBON_COLORS.ink);
  for (const { part, from, color } of halves)
    taper(g, part, (s) => thick(from + s / 2), color);
  // White-hot along its middle.
  for (const { part, from, color } of halves)
    taper(
      g,
      part,
      (s) => thick(from + s / 2) * 0.36,
      whitened(color, 0.35 + 0.65 * band.light),
    );
}
