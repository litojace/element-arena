/**
 * An angler's paws as their body is drawn: where one is, and drawn once more
 * over what it holds (the rod: plaza-rod-hand.ts; a caught fish:
 * plaza-catch-hand.ts).
 */
import type { CreaturePart } from "../creature-design";
import { PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP } from "./plaza-cosmetics";
import type { FigureLook } from "./plaza-figure";
import { drawPlazaRig, rigScale } from "./plaza-rig";

/** A paw: the part it is on, and its middle with the arm at rest (art
 *  units). */
export interface Paw {
  part: CreaturePart;
  fist: readonly [x: number, y: number];
}
/** Art units → Plaza px, at the size a body is drawn. */
const ART_PX = rigScale(PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP).A;

/** A point of `part` (art units, at rest) on the body drawn as `look` (Plaza
 *  px): on its rig from the front, else where it is on its picture. */
export function pointOn(look: FigureLook, { part, fist }: Paw) {
  const { A, Ay, tx, ty } = rigScale(PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP),
    pose = look.rig?.pose,
    limb = look.rig?.rig.parts.find((p) => p.part === part);
  let x = tx(fist[0]),
    y = ty(fist[1]);
  if (pose && limb) {
    // As drawPlazaRig turns that part.
    const turn =
        part === "armL" || part === "armR" || part === "wings" ? pose[part] : 0,
      dx = (fist[0] - limb.jx) * A,
      dy = (fist[1] - limb.jy) * Ay,
      cos = Math.cos(turn),
      sin = Math.sin(turn);
    x = (tx(limb.jx) + dx * cos - dy * sin) * pose.sx + pose.x * 2 * A;
    y = (ty(limb.jy) + dx * sin + dy * cos) * pose.sy + pose.y * 2 * A;
  }
  return { x: look.x + (look.face > 0 ? -x : x), y: look.feet + y };
}

/** `part` again over what is drawn on it: only what is within `reach` (art
 *  units) of `at`. */
export function drawPawOver(
  g: CanvasRenderingContext2D,
  look: FigureLook,
  part: CreaturePart,
  at: { x: number; y: number },
  reach: number,
) {
  if (!look.rig) return;
  g.save();
  g.beginPath();
  g.arc(at.x, at.y, reach * ART_PX, 0, 7);
  g.clip();
  drawPlazaRig(
    g,
    look.rig.rig,
    look.rig.pose,
    look.x,
    look.feet,
    PLAZA_SPRITE_PX,
    PLAZA_SPRITE_TOP,
    look.face,
    part,
  );
  g.restore();
}

/** The two lines between three fingers, closed over an edge at `at`: side by
 * side `along` it, running `over` it (unit vectors). */
export function drawFingers(
  g: CanvasRenderingContext2D,
  at: { x: number; y: number },
  along: { x: number; y: number },
  over: { x: number; y: number },
) {
  g.save();
  g.strokeStyle = "rgba(40,18,24,.5)";
  g.lineWidth = 0.55;
  g.lineCap = "round";
  g.beginPath();
  for (const d of [-1.1, 1.1]) {
    const x = at.x + along.x * d,
      y = at.y + along.y * d;
    g.moveTo(x + over.x * 0.2, y + over.y * 0.2);
    g.lineTo(x + over.x * 2.7, y + over.y * 2.7);
  }
  g.stroke();
  g.restore();
}
