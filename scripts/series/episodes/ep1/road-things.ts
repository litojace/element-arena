/** What stands by that road whoever is on it. */
import { put } from "../../engine/paint";
import type { Thing } from "../../places/woods";
import { paintStump } from "../../props/stump";
import { STUMP } from "./the-road";

/** The stump and its root, behind everybody. */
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
