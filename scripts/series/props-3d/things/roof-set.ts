/** What episode 3's fixed things share: sizes in cm from the film's map
 *  (episodes/ep3/roof-map.ts), its brown line, its zinc and iron; and shapes
 *  told by where they are. The middle of their foot is their middle. */
import { at, block, moved, type Mesh } from "../engine/mesh";
import type { Look, Thing } from "../engine/thing";

export const SET = {
  /** Its doors face us: as wide as the map's cab is from back to front. */
  cab: { wide: 180, deep: 125, tall: 210 },
  houseDoor: { wide: 110, tall: 175 },
  stairs: { wide: 180, deep: 140, tall: 235, door: { wide: 90, tall: 160 } },
  tank: { radius: 85, legs: 50, drum: 175, top: 215 },
  pipe: { radius: 19, tall: 114 },
} as const;
export const setInk = {
  ...{ unit: 1, ink: { color: "#4a2e1c", wide: 1.1, inner: 0.7 } },
} satisfies Partial<Thing>;

export const ZINC: Look = {
    ...{ flat: "#a4aac6", shade: "#747a98", light: "#d3d8ea" },
    ...{ shadeAt: 0.1, lightAt: 0.6, soft: 0.1 },
  },
  IRON: Look = {
    ...{ flat: "#5c5a74", shade: "#403e56", light: "#7d7b96" },
    ...{ shadeAt: 0.1, lightAt: 0.7, soft: 0.12 },
  },
  BRASS: Look = {
    ...{ flat: "#c9a24d", shade: "#80602a", light: "#f0cd78" },
    ...{ shadeAt: 0.1, lightAt: 0.7, soft: 0.15 },
  };
type Span = readonly [from: number, to: number];
/** A block from one place to another: to the right, up, toward us. */
export const span = (x: Span, y: Span, z: Span): Mesh =>
  moved(
    block(x[1] - x[0], y[1] - y[0], z[1] - z[0]),
    at((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2),
  );
/** Always the same between 0 and 1 for the same whole number. */
export function chance(n: number) {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
}
/** The same for places near each other: a slope of chance, from 0 to 1. */
export function drift(v: number, seed: number) {
  const from = Math.floor(v),
    k = v - from,
    [a, b] = [chance(from + seed), chance(from + 1 + seed)];
  return a + (b - a) * k * k * (3 - 2 * k);
}
