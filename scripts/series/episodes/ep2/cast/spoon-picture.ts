/**
 * Cindrake's wooden spoon as every shot shows it, held, flying, stuck or lying:
 * drawn anew for each way it is turned, because its light stays above. In cm
 * (100 a champion's height), its grip at (0, 0).
 */
import { newCanvas, type Picture } from "../../../engine/paint";
import type { InTheBowl } from "../../../props/spoon-cream";
import { drawSpoon } from "../../../props/spoon-in-view";
import type { SpoonView } from "../../../props/spoon-view";

/** From its grip to its bowl's tip and past its line, whichever way it turns,
 *  with the thread that hangs from it. */
const REACH = 50,
  DENSE = 10;
/** As many as are looked at again within one picture. */
const KEPT = 6;
const kept = new Map<string, Picture>();

export function spoonPicture(view: SpoonView, holds?: InTheBowl): Picture {
  const { turn = 0, roll = 0, tip = 0 } = view,
    name = [turn, roll, tip, holds].join(" "),
    known = kept.get(name);
  if (known) return known;
  const { canvas, c } = newCanvas(2 * REACH * DENSE, 2 * REACH * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(REACH, REACH);
  drawSpoon(c, view, holds);
  const picture = {
    ...{ canvas, x: -REACH, y: -REACH, w: 2 * REACH, h: 2 * REACH },
  };
  if (kept.size >= KEPT) kept.delete(kept.keys().next().value!);
  kept.set(name, picture);
  return picture;
}
