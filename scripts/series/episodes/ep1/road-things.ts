/** What stands by that road whoever is on it. */
import { put } from "../../engine/paint";
import type { Thing } from "../../places/woods";
import { drawRainPuddle, type RainPuddle } from "../../props/rain-puddle";
import { paintRoot } from "../../props/root";
import { paintStump } from "../../props/stump";
import { SUN } from "../../places/brook-ground";
import { drawWaterGlints, type Glinting } from "../../props/water-glints";
import { ROAD_Y, ROOT_X, STUMP } from "./the-road";

/** The stump, behind everybody; `aside` so far to the right of its place, for a
 *  shot where bits of it would stick out from behind somebody. */
export async function stumpBy(
  c: CanvasRenderingContext2D,
  aside = 0,
): Promise<Thing> {
  const stump = await paintStump();
  return {
    y: 1,
    draw() {
      c.save();
      c.translate(STUMP.x + aside, STUMP.y);
      put(c, stump);
      c.restore();
    },
  };
}
/** The root across the road: under whoever passes, but over a toe in it. */
export async function rootOver(c: CanvasRenderingContext2D): Promise<Thing[]> {
  const root = await paintRoot();
  return [
    { y: 1, part: root.under },
    { y: ROAD_Y + 1.5, part: root.hoop },
  ].map(({ y, part }) => ({
    y,
    draw() {
      c.save();
      c.translate(ROOT_X, ROAD_Y);
      part(c);
      c.restore();
    },
  }));
}
/** The night's rain, along both edges: nobody's feet go there. */
const PUDDLES: readonly RainPuddle[] = [
  { x: 1236, y: 784, wide: 25, turned: 0.4 },
  { x: 1474, y: 698, wide: 19, turned: 2.6 },
  { x: 1452, y: 790, wide: 14, turned: 4.1 },
  { x: 1640, y: 782, wide: 22, turned: 1.5 },
  { x: 1812, y: 696, wide: 18, turned: 3.3 },
  { x: 1948, y: 786, wide: 24, turned: 5.2 },
  { x: 2098, y: 698, wide: 17, turned: 0.9 },
];
/** As full as they are just then: under everything else on the road. */
export const puddles = (c: CanvasRenderingContext2D, full: number): Thing => ({
  y: 0,
  draw() {
    for (const it of PUDDLES) drawRainPuddle(c, it, full);
  },
});
/** The brook by the bridge: the sun's path up in the meadow, and before the
 *  bridge what of its light comes past it. */
const GLINTS: readonly Glinting[] = [
  {
    at: { x: SUN.x - 12, y: 556, w: 26, h: 96 },
    long: { far: 7, near: 26 },
    ...{ many: 26, color: "255,250,222", strong: 0.85, seed: 5 },
  },
  {
    at: { x: 1300, y: 948, w: 480, h: 104 },
    long: { far: 26, near: 60 },
    ...{ many: 30, color: "255,226,170", strong: 0.5, seed: 8 },
  },
];
export const brookLight = (c: CanvasRenderingContext2D, t: number): Thing => ({
  y: 0,
  draw() {
    for (const it of GLINTS) drawWaterGlints(c, t, it);
  },
});
