/** A head turned or bowed further than the rig lets it, about its own neck:
 *  somebody flat on its belly still looks up. Its rig is drawn without `HEAD_PARTS`. */
import type { Part } from "../../../../../apps/client/src/animation/assets";
import { placeOf } from "../../../engine/arms";
import { EARS, lay } from "../../../engine/lay-parts";
import { CM } from "../../ep2/kitchen/surfaces";
import type { DrawsOn } from "../cast/roof-actors";

export const HEAD_PARTS: readonly Part[] = [...EARS, "head", "eyes", "flame"];

/** `by` degrees, clockwise; bowed toward us, it is so many cm lower, and
 *  stretched out before its body so many further to the picture's right. */
export const raisedHead =
  (by: number, bowed = 0, ahead = 0): DrawsOn =>
  ({ c, studio, p }) => {
    const neck = studio.figures.joint(p.id, "head"),
      at = placeOf(studio, p, neck);
    c.save();
    c.translate(
      at.x + (ahead * p.tall) / CM,
      at.y + (bowed * p.tall) / CM,
    );
    c.rotate(neck.turn + (p.turn ?? 0) + (by * Math.PI) / 180);
    lay(studio, p, HEAD_PARTS, "head");
    c.restore();
    studio.figures.drawAgain();
  };
