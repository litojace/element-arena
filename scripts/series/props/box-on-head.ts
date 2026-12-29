/**
 * The box on Voltkit's head: slipped in BETWEEN its ears (HANDOVER.md,
 * "Something on a head"). Voltkit itself is drawn as ever, both ears behind
 * the skull. From the side, from the back: its far ear, the box, its near ear,
 * its whole head, its goggles. From the front both ears are behind the box.
 * (Where it stands: on-crown.ts.)
 */
import { placeOf } from "../engine/arms";
import { grown } from "../engine/front-arms";
import { lay } from "../engine/lay-parts";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";
import { markFace, markNearEar } from "../engine/subjects";
import { drawWithin, type Draw } from "../engine/within";

/** How the box is to be drawn: with what lies on it, and on which sheet. */
export interface BoxDrawing {
  over?: Draw;
  on?: CanvasRenderingContext2D;
}
/** Its near ear from the side, in the game's one picture of both: its middle
 *  from that picture's joint, `back` toward its back, and its half width and
 *  height with its line, in rig units. */
const NEAR_EAR = { back: 12, y: -8.2, rx: 12.3, ry: 11.95 } as const;

const isFromUs = (studio: Studio, p: Placed) =>
  studio.figures.facing(p.id) === "down";
/** Puts the pen at a joint of its body, turned as that is, and calls `draw`. */
function atJoint(
  studio: Studio,
  p: Placed,
  part: "earFar" | "ears" | "head",
  draw: () => void,
) {
  const { c, figures } = studio,
    joint = figures.joint(p.id, part),
    at = placeOf(studio, p, joint);
  c.save();
  c.translate(at.x, at.y);
  c.rotate(joint.turn + (p.turn ?? 0));
  draw();
  c.restore();
}
/** With the pen at the ears' joint: goes on to the near one's middle. */
function toNearEar({ c, figures, sizeOf }: Studio, p: Placed) {
  const size = sizeOf(p),
    back = figures.facing(p.id) === "left" ? 1 : -1;
  c.translate(NEAR_EAR.back * back * size, NEAR_EAR.y * size);
  return { rx: NEAR_EAR.rx * size, ry: NEAR_EAR.ry * size, back, size };
}
/** The near ear alone, right where it is anyway. */
const drawNearEar = (studio: Studio, p: Placed) =>
  atJoint(studio, p, "earFar", () => {
    const { c } = studio,
      joint = c.getTransform(),
      { rx, ry } = toNearEar(studio, p);
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, 7);
    c.setTransform(joint);
    c.clip();
    lay(studio, p, ["earFar"], "earFar");
  });
/** Its shade on the box behind it, on whichever sheet that is. */
const shadeOfEar = (studio: Studio, p: Placed) =>
  atJoint(studio, p, "earFar", () => {
    const { c } = studio,
      { rx, back, size } = toNearEar(studio, p);
    c.translate(-1.8 * back * size, 1.6 * size);
    const g = c.createRadialGradient(0, 0, rx * 0.8, 0, 0, rx * 1.22);
    g.addColorStop(0, "rgba(38,18,8,0.42)");
    g.addColorStop(1, "rgba(38,18,8,0)");
    c.fillStyle = g;
    c.fillRect(-1.6 * rx, -1.6 * rx, 3.2 * rx, 3.2 * rx);
  });
/** All of it that is before the box. */
function drawBeforeBox(studio: Studio, p: Placed) {
  if (!isFromUs(studio, p)) drawNearEar(studio, p);
  // (With the line at the ears' foot, that the game draws under the head.)
  atJoint(studio, p, "ears", () => lay(studio, p, ["ears"], "ears"));
  atJoint(studio, p, "head", () => lay(studio, p, ["head"], "head"));
  studio.figures.drawOnly(["flame"], { asPosed: true });
  studio.drawCell(p, 0, undefined, studio.c);
  studio.figures.drawAgain();
}
/** The box, on one that is drawn already: `drawBox` puts it where `onCrown`
 *  says. Only what the box covers is drawn again: without a box, not a point of
 *  its carrier is another. */
export function drawBoxOnHead(
  studio: Studio,
  p: Placed,
  drawBox: (how?: BoxDrawing) => void,
) {
  const { c, figures } = studio,
    fromUs = isFromUs(studio, p);
  drawBox({
    over: fromUs ? undefined : (on) => shadeOfEar({ ...studio, c: on }, p),
  });
  drawWithin(
    c,
    (on) => drawBeforeBox({ ...studio, c: on }, p),
    // (A little wider: its own edge would show through as a hairline.)
    (on) => grown(on, () => drawBox({ on })),
  );
  if (!studio.subjects) return;
  // (What was marked on its brow may be under all this now.)
  const neck = figures.joint(p.id, "head");
  markFace(studio, p, {
    ...placeOf(studio, p, neck),
    turn: neck.turn + (p.turn ?? 0),
  });
  if (!fromUs)
    atJoint(studio, p, "earFar", () => {
      const { rx, ry } = toNearEar(studio, p);
      markNearEar(studio, rx, ry);
    });
}
