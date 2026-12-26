/**
 * An angler's paws as their body is drawn: where one is, and drawn once more
 * over what it holds (the rod: plaza-rod-hand.ts; a caught fish:
 * plaza-catch-hand.ts).
 */
import type { CreaturePart } from "../creature-design";
import { PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP } from "./plaza-cosmetics";
import type { EmotePose } from "./plaza-emote-moves";
import type { FigureLook } from "./plaza-figure";
import { drawPlazaRig, rigScale } from "./plaza-rig";

/** A paw: the part it is on, and its middle with the arm at rest (art
 *  units). */
export interface Paw {
  part: CreaturePart;
  fist: readonly [x: number, y: number];
  /** A round paw: its fingers show, closed over what it holds, this long
   *  (Plaza px, from the fist's middle to the paw's edge). */
  fingers?: number;
  /** A hand too small to close round it, an ellipse about the fist (art
   *  units, its outline too): how much larger it is drawn there. */
  small?: { rx: number; ry: number; grow: number };
}
/** How far `part` is turned in `pose` (radians). */
const turnOf = (part: CreaturePart, pose: EmotePose) =>
  part === "armL" || part === "armR" || part === "wings" ? pose[part] : 0;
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
    const turn = turnOf(part, pose),
      dx = (fist[0] - limb.jx) * A,
      dy = (fist[1] - limb.jy) * Ay,
      cos = Math.cos(turn),
      sin = Math.sin(turn);
    x = (tx(limb.jx) + dx * cos - dy * sin) * pose.sx + pose.x * 2 * A;
    y = (ty(limb.jy) + dx * sin + dy * cos) * pose.sy + pose.y * 2 * A;
  }
  return { x: look.x + (look.face > 0 ? -x : x), y: look.feet + y };
}

/** The paw again over what it holds, its middle at `at`: all of its part
 * within `reach` (art units), and its fingers, side by side `along` what it
 * holds, running `over` it (unit vectors). */
export function drawPawOver(
  g: CanvasRenderingContext2D,
  look: FigureLook,
  paw: Paw,
  at: { x: number; y: number },
  reach: number,
  along: { x: number; y: number },
  over: { x: number; y: number },
) {
  // (A picture, until its parts are painted: what it holds lies on it.)
  if (look.rig?.rig.view !== "down") return;
  const { rig, pose } = look.rig,
    drawArm = () =>
      drawPlazaRig(
        g,
        rig,
        pose,
        look.x,
        look.feet,
        PLAZA_SPRITE_PX,
        PLAZA_SPRITE_TOP,
        look.face,
        paw.part,
      );
  g.save();
  g.beginPath();
  g.arc(at.x, at.y, reach * ART_PX, 0, 7);
  g.clip();
  drawArm();
  if (paw.small) {
    const { rx, ry, grow } = paw.small,
      turn = turnOf(paw.part, pose);
    g.save();
    g.translate(at.x, at.y);
    g.scale(grow, grow);
    g.translate(-at.x, -at.y);
    g.beginPath();
    g.ellipse(
      at.x,
      at.y,
      rx * ART_PX,
      ry * ART_PX,
      look.face > 0 ? -turn : turn,
      0,
      7,
    );
    g.clip();
    drawArm();
    g.restore();
  }
  if (paw.fingers) {
    // The two lines between three fingers.
    g.strokeStyle = "rgba(40,18,24,.5)";
    g.lineWidth = 0.55;
    g.lineCap = "round";
    g.beginPath();
    for (const d of [-1.1, 1.1]) {
      const x = at.x + along.x * d,
        y = at.y + along.y * d;
      g.moveTo(x + over.x * 0.2, y + over.y * 0.2);
      g.lineTo(x + over.x * paw.fingers, y + over.y * paw.fingers);
    }
    g.stroke();
  }
  g.restore();
}
