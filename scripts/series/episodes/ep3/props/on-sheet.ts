/** Where somebody's feet are in a picture, and how tall it is there. */
export type OnFeet = Pick<Placed, "x" | "y" | "tall">;
/** Things drawn on a figure's own sheet, in cm from its feet. */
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
/** The pen about its neck, wherever its head is just now, in rig units, y down. */
export function penOnHead(
  ...[{ c, studio, p }]: Parameters<DrawsOn>
): CanvasRenderingContext2D {
  const neck = studio.figures.joint(p.id, "head"),
    unit = studio.sizeOf(p);
  c.translate(p.x + neck.x * unit, p.y + neck.y * unit);
  c.rotate(neck.turn + (p.turn ?? 0));
  c.scale(unit, unit);
  return c;
}
/** On its head: from its neck, in rig units, to the picture's right and up. */
export const onItsHead =
  (
    art: Picture,
    { x, up, size = 1, turn = 0 }: OnSheet & { size?: number; turn?: number },
  ): DrawsOn =>
  (on) => {
    on.c.save();
    const c = penOnHead(on);
    c.translate(x, -up);
    c.rotate((turn * Math.PI) / 180);
    c.scale(size, size);
    put(c, art);
    c.restore();
  };
