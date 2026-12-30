/** Where somebody's feet are in a picture, and how tall it is there. */
export type OnFeet = Pick<Placed, "x" | "y" | "tall">;
/** Things drawn on a figure's own sheet, in cm from its feet. */
import type { Part } from "../../../../../apps/client/src/animation/assets";
import { put, type Picture } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import { CM } from "../../ep2/kitchen/surfaces";
import type { DrawsOn } from "../cast/roof-actors";

export interface OnSheet {
  /** From its feet, in cm: to the picture's right, and up. */
  x: number;
  up: number;
}
export const onSheet = (p: OnFeet, { x, up }: OnSheet) =>
  [p.x + (x * p.tall) / CM, p.y - (up * p.tall) / CM] as const;
/** The pen in cm about that spot, y down. */
export function penAt(
  c: CanvasRenderingContext2D,
  p: OnFeet,
  at: OnSheet,
  turn = 0,
) {
  c.translate(...onSheet(p, at));
  c.rotate((turn * Math.PI) / 180);
  c.scale(p.tall / CM, p.tall / CM);
}
/** The pen in rig units about the joint of one of its parts, turned with it. */
export function penOnPart(
  { c, studio, p }: Pick<Parameters<DrawsOn>[0], "c" | "studio" | "p">,
  part: Part,
) {
  const joint = studio.figures.joint(p.id, part),
    unit = studio.sizeOf(p);
  c.translate(p.x + joint.x * unit, p.y + joint.y * unit);
  c.rotate(joint.turn + (p.turn ?? 0));
  c.scale(unit, unit);
}
/** On its head, wherever that is just now: from its neck, in rig units, to the
 *  picture's right and up. */
export const onItsHead =
  (
    art: Picture,
    { x, up, size = 1, turn = 0 }: OnSheet & { size?: number; turn?: number },
  ): DrawsOn =>
  ({ c, studio, p }) => {
    c.save();
    penOnPart({ c, studio, p }, "head");
    c.translate(x, -up);
    c.rotate((turn * Math.PI) / 180);
    c.scale(size, size);
    put(c, art);
    c.restore();
  };
