/**
 * The frozen lake, in champion's heights: x to the right, from the shore into
 * the dark middle; y toward us; up over the ice. All go from left to right:
 * shore, reeds with the fishing hole, frozen boat, lone door, dark middle.
 */
import type { Spot } from "../../ep2/kitchen-map";

/** The snow ends here, at each depth: a bay that opens to the right. */
export function shoreAt(y: number) {
  const away = Math.max(0, -3.2 - y);
  return -0.28 + 0.13 * Math.sin(y * 1.15 + 0.4) - away * 0.42;
}
/** Everything behind the lake, by its depth; the ice goes on to the horizon. */
export const FAR = { ice: -420, pines: -46, hills: -70, peaks: -95 } as const;

/** Beside the way down to the ice, the last one nearest to it. */
export const LAMPS: readonly Spot[] = [
  { x: -2.75, y: -7.4 },
  { x: -2.12, y: -4.4 },
  { x: -1.48, y: -1.75 },
];
export const LAMP = { tall: 2.35, light: 2.02 } as const;
export const SNOWMAN: Spot = { x: -2.65, y: -1.7 };
/** On the shore, each with its height. */
export const PINES: readonly (Spot & { tall: number; seed: number })[] = [
  { x: -6.9, y: -9.5, tall: 7.2, seed: 5 },
  { x: -5, y: -8.6, tall: 6, seed: 11 },
  { x: -7.6, y: -6.4, tall: 6.4, seed: 23 },
  { x: -4.3, y: -4.4, tall: 5.2, seed: 37 },
  { x: -5.6, y: -3.1, tall: 5.8, seed: 41 },
];
export const REEDS: readonly (Spot & { seed: number; size: number })[] = [
  { x: 3.8, y: -2.2, seed: 3, size: 1 },
  { x: 4.4, y: -2.9, seed: 8, size: 1.15 },
  { x: 5.05, y: -2.3, seed: 15, size: 0.85 },
];
/** As wide as a cup, and its red flag beside it. */
export const HOLE = { x: 5.3, y: -0.9, radius: 0.11 } as const;
export const FLAG: Spot = { x: 5.56, y: -1.06 };
export const BOAT: Spot = { x: 11.65, y: -4 };
export const DOOR = { x: 14, y: -1.6, wide: 0.92, tall: 1.72 } as const;

/** Clear black ice: middle, half sizes, and how clear. The rest is white with
 *  frost, but in the dark middle, from `DARK_FROM` on, all of it is clear. */
export const BLACK_ICE = [
  { x: 8.6, y: 0.6, rx: 2.7, ry: 5.4, clear: 1 },
  { x: 14.6, y: 1.2, rx: 1.6, ry: 1.6, clear: 0.75 },
] as const;
/** No crack runs here: a face is mirrored in it (shots 1 and 10). */
export const CALM = [{ across: [7.3, 8.9], deep: [-1.2, 4.2] }] as const;
export const DARK_FROM = 16.5;
/** And there it ends: a sheet of rough snow (snow-sheet.ts), the exact middle
 *  of the lake, where the box comes to rest (shot 35 on). */
export const ROUGH_FROM = 25;
/** That edge is a cape that points at the shore, the box just behind its tip:
 *  so many units to the right for each one further back, and for each one
 *  nearer. Seen from the front two slanting lines, never one that climbs
 *  straight up. */
const CAPE = { y: -1.35, back: 0.38, front: 0.5 } as const;
export const roughFrom = (y: number) =>
  ROUGH_FROM + Math.max((CAPE.y - y) * CAPE.back, (y - CAPE.y) * CAPE.front);
