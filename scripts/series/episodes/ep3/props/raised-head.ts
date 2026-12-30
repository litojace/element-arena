/** A head turned or bowed further than the rig lets it, about its own neck:
 *  somebody flat on its belly still looks up. Its rig is drawn without `HEAD_PARTS`. */
import type { Part } from "../../../../../apps/client/src/animation/assets";
import { placeOf } from "../../../engine/arms";
import { EARS, lay } from "../../../engine/lay-parts";
import { CM } from "../../ep2/kitchen/surfaces";
import type { DrawsOn } from "../cast/roof-actors";

export const HEAD_PARTS: readonly Part[] = [...EARS, "head", "eyes", "flame"];

/** What `draw` draws, turned `by` degrees clockwise about the neck: what sits on
 *  a raised head goes with it. */
export const withRaisedHead =
  (by: number, draw: DrawsOn): DrawsOn =>
  (on) => {
    const { c, studio, p } = on,
      at = placeOf(studio, p, studio.figures.joint(p.id, "head"));
    c.save();
    c.translate(at.x, at.y);
    c.rotate((by * Math.PI) / 180);
    c.translate(-at.x, -at.y);
    draw(on);
    c.restore();
  };
/** `by` degrees, clockwise; bowed toward us, it is so many cm lower. */
export const raisedHead =
  (by: number, bowed = 0): DrawsOn =>
  ({ c, studio, p }) => {
    const neck = studio.figures.joint(p.id, "head"),
      at = placeOf(studio, p, neck);
    c.save();
    c.translate(at.x, at.y + (bowed * p.tall) / CM);
    c.rotate(neck.turn + (p.turn ?? 0) + (by * Math.PI) / 180);
    lay(studio, p, HEAD_PARTS, "head");
    c.restore();
    studio.figures.drawAgain();
  };
