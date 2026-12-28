/** Some of a rig's parts, laid wherever the pen is: for a pose the rig itself
 *  can't take, like a head over a lid or upside down under a beam. */
import type { Part } from "../../../apps/client/src/animation/assets";
import { CELL, CELL_SCALE } from "./figures";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** Some parts of the rig, with one part's joint at the pen's (0, 0). */
export function lay(
  studio: Studio,
  p: Placed,
  parts: readonly Part[],
  joint: Part,
  half?: "left" | "right",
) {
  studio.figures.drawOnly(parts);
  layDrawn(studio, p, joint, half);
}
/** The same, of the parts that were drawn last: to lay them more than once. */
export function layDrawn(
  studio: Studio,
  p: Placed,
  joint: Part,
  half?: "left" | "right",
) {
  const { c, figures } = studio,
    cell = figures.cellOf(p.id),
    from = figures.joint(p.id, joint),
    s = studio.sizeOf(p) / CELL_SCALE,
    wide = half ? cell.width / 2 : cell.width,
    skip = half === "right" ? wide : 0;
  c.save();
  c.rotate(-from.turn);
  c.scale(s, s);
  c.translate(-from.x * CELL_SCALE, -from.y * CELL_SCALE);
  c.drawImage(
    figures.canvas,
    ...[cell.x + skip, cell.y, wide, cell.height],
    ...([skip - CELL.width / 2, -CELL.ground, wide, cell.height] as const),
  );
  c.restore();
}

/** Turn the pen by `angle` about a point `at`. */
export function turnAbout(
  c: CanvasRenderingContext2D,
  at: { x: number; y: number },
  angle: number,
) {
  c.translate(at.x, at.y);
  c.rotate(angle);
  c.translate(-at.x, -at.y);
}
/** The two parts that ears are, whichever way one faces. */
export const EARS: readonly Part[] = ["earFar", "ears"];
/** Where Voltkit's ears bend from the front, from its neck, in rig units. */
const EAR_ROOT = { x: 21.4, y: -13.7 } as const;
/** Both of Voltkit's ears from the front, pressed outward `by` radians by what
 *  is on its head. The pen is at its neck. */
export function laySpreadEars(studio: Studio, p: Placed, by: number) {
  const { c } = studio,
    size = studio.sizeOf(p);
  for (const [half, side] of [
    ["left", -1],
    ["right", 1],
  ] as const) {
    c.save();
    turnAbout(
      c,
      { x: side * EAR_ROOT.x * size, y: EAR_ROOT.y * size },
      side * by,
    );
    lay(studio, p, EARS, "head", half);
    c.restore();
  }
}
