/** What stands by that road whoever is on it. */
import { put } from "../../engine/paint";
import { drawOnWetFloor } from "../../engine/wet-floor";
import { asLayer } from "../../engine/watched-layers";
import type { Thing } from "../../places/woods";
import {
  drawRainPuddle,
  type ByPuddle,
  type RainPuddle,
} from "../../props/rain-puddle";
import { paintRoot } from "../../props/root";
import { paintStump } from "../../props/stump";
import { ROAD_Y, ROOT_X, STUMP } from "./the-road";

/** The stump, behind everybody. */
export async function stumpBy(c: CanvasRenderingContext2D): Promise<Thing> {
  const stump = await paintStump();
  return {
    y: 1,
    draw() {
      c.save();
      c.translate(STUMP.x, STUMP.y);
      asLayer(c, { name: "the stump" }, () => put(c, stump));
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
      asLayer(c, { name: "the root" }, () => part(c));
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
/** As full as they are just then, with what is `about` in them:
 *  under everything else on the road. */
export const puddles = (
  c: CanvasRenderingContext2D,
  full: number,
  about: readonly ByPuddle[],
): Thing => ({
  y: 0,
  draw() {
    drawOnWetFloor(c, "A puddle", () => {
      for (const it of PUDDLES) drawRainPuddle(c, it, full, about);
    });
  },
});
