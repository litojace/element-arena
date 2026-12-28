/**
 * Pyranda's strap over the shoulder it hangs on, seen from the front: the
 * game draws it on the torso, and an arm of the film's comes out from under it
 * there. The same line as on that torso (plush/pyranda.ts), down to the chest.
 */
import { framed } from "../../../apps/client/src/champion-redesign/frame";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import { placeOf, type BentArm } from "../engine/arms";
import { TORSO } from "../engine/figures";
import type { Placed } from "../engine/stage";
import { ART_IN_RIG, BODY_ART_IN_RIG, type Studio } from "../engine/studio";

/** The first half of its line, in the body's own art units. */
const LINE = [
  [90, 112],
  [94, 122.5],
  [104, 131],
] as const;
export const LEATHER = "#8f5a34";
/** Its edges' ink, and the leather between them. */
const STROKES = [
  [pyrandaPolished.palette!.dark, 7],
  [LEATHER, 4.2],
] as const;
/** How far round the shoulder's joint, in arms' widths. */
const SHOULDER = 0.62;
/** The torso's joint, in the finished picture's units. */
const JOINT = { x: 100, y: 135.9 } as const;

/** Over that arm's shoulder, and only there. */
export function drawStrap(studio: Studio, p: Placed, arm: BentArm) {
  const { c } = studio,
    body = studio.figures.joint(p.id, "body"),
    { back, high } = studio.figures.torso(p.id),
    // (Squashed as the torso is just now.)
    wide = (ART_IN_RIG * back) / TORSO.front.back,
    tall = (ART_IN_RIG * high) / (TORSO.front.over + TORSO.front.under),
    cos = Math.cos(body.turn),
    sin = Math.sin(body.turn);
  const [from, bow, to] = LINE.map(([artX, artY]) => {
    const [fx, fy] = framed(artX, artY),
      x = (fx - JOINT.x) * wide,
      y = (fy - JOINT.y) * tall;
    return placeOf(studio, p, {
      x: body.x + x * cos - y * sin,
      y: body.y + x * sin + y * cos,
    });
  });
  c.save();
  c.beginPath();
  c.arc(arm.from.x, arm.from.y, arm.wide * SHOULDER, 0, Math.PI * 2);
  c.clip();
  c.lineCap = "butt";
  for (const [color, wide] of STROKES) {
    c.strokeStyle = color;
    c.lineWidth = wide * BODY_ART_IN_RIG * studio.sizeOf(p);
    c.beginPath();
    c.moveTo(from.x, from.y);
    c.quadraticCurveTo(bow.x, bow.y, to.x, to.y);
    c.stroke();
  }
  c.restore();
}
