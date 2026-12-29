/** Somebody from the front with one eye open and the other still asleep. Its
 *  rig is drawn without its `eyes`. */
import { placeOf } from "../../../engine/arms";
import { lay } from "../../../engine/lay-parts";
import type { DrawsOn } from "../cast/roof-actors";

/** As the eyes of all who are asleep. */
const INK = "#1a1136";
export interface ShutEye {
  /** Which one is shut, as we see it. */
  side: "left" | "right";
  /** Its middle from the neck, in rig units: to its side, and up. */
  aside: number;
  up: number;
  /** Half its width. */
  half: number;
}
export const oneEyeShut =
  ({ side, aside, up, half }: ShutEye): DrawsOn =>
  ({ c, studio, p }) => {
    const neck = studio.figures.joint(p.id, "head"),
      at = placeOf(studio, p, neck),
      unit = studio.sizeOf(p),
      way = side === "left" ? -1 : 1;
    c.save();
    c.translate(at.x, at.y);
    c.rotate(neck.turn + (p.turn ?? 0));
    lay(studio, p, ["eyes"], "head", side === "left" ? "right" : "left");
    c.scale(unit, unit);
    c.strokeStyle = INK;
    c.lineWidth = 2.6;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(way * aside - half, -up);
    c.quadraticCurveTo(way * aside, -up + half * 1.59, way * aside + half, -up);
    c.stroke();
    c.restore();
    studio.figures.drawAgain();
  };
