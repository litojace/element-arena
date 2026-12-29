/** A head turned further than the rig lets it, about its own neck: somebody
 *  flat on its belly still looks up. Its rig is drawn without `HEAD_PARTS`. */
import type { Part } from "../../../../../apps/client/src/animation/assets";
import { placeOf } from "../../../engine/arms";
import { EARS, lay } from "../../../engine/lay-parts";
import type { DrawsOn } from "../cast/roof-actors";

export const HEAD_PARTS: readonly Part[] = [...EARS, "head", "eyes", "flame"];

/** `by` degrees, clockwise. */
export const raisedHead =
  (by: number): DrawsOn =>
  ({ c, studio, p }) => {
    const neck = studio.figures.joint(p.id, "head"),
      at = placeOf(studio, p, neck);
    c.save();
    c.translate(at.x, at.y);
    c.rotate(neck.turn + (p.turn ?? 0) + (by * Math.PI) / 180);
    lay(studio, p, HEAD_PARTS, "head");
    c.restore();
    studio.figures.drawAgain();
  };
