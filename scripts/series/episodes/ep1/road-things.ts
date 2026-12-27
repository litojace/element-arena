/** What stands by that road whoever is on it. */
import { put } from "../../engine/paint";
import type { Thing } from "../../places/woods";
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
