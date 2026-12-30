/** Some of a rig's parts, laid wherever the pen is: for a pose the rig itself
 *  can't take, like a head over a lid or upside down under a beam. */
import type { CharacterId } from "@arena/shared";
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
    ...([skip - CELL.width / 2, -cell.ground, wide, cell.height] as const),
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
/** One ear turned at its root: outward `by` radians, and so much `narrower`
 *  than from straight in front, as when it is turned back. */
export interface EarTurn {
  by: number;
  narrower?: number;
}
/** Both ears from the front, as the viewer has them; or both by so much. */
export type EarsTurned =
  number | { readonly left?: EarTurn; readonly right?: EarTurn };
/** Where the ears bend from the front, from the neck, in rig units; how far out
 *  they lean; and how much of their inside turns away with each radian. A long
 *  ear bends at the inner end of its root: turned about the root's middle, the
 *  two inner ends rise and meet over the head like a bow. */
const EAR_ROOTS: Partial<
  Record<
    CharacterId,
    { x: number; y: number; leans: number; turnsAway?: number }
  >
> = {
  voltkit: { x: 21.4, y: -13.7, leans: 0 },
  pyranda: { x: 12.5, y: -24.5, leans: 0.42, turnsAway: 0.25 },
};
/** Both ears from the front, turned as told. The pen is at the neck. */
export function layTurnedEars(studio: Studio, p: Placed, turned: EarsTurned) {
  const { c } = studio,
    size = studio.sizeOf(p),
    root = EAR_ROOTS[p.id];
  if (!root) throw new Error(`${p.id}: lay-parts.ts doesn't know its ears`);
  const told =
    typeof turned === "number"
      ? { left: { by: turned }, right: { by: turned } }
      : turned;
  for (const [half, side] of [
    ["left", -1],
    ["right", 1],
  ] as const) {
    const { by, narrower = by * (root.turnsAway ?? 0) }: EarTurn = told[
      half
    ] ?? { by: 0 };
    c.save();
    c.translate(side * root.x * size, root.y * size);
    c.rotate(side * (by + root.leans));
    c.scale(1 - narrower, 1);
    c.rotate(-side * root.leans);
    c.translate(-side * root.x * size, -root.y * size);
    lay(studio, p, EARS, "head", half);
    c.restore();
  }
}
