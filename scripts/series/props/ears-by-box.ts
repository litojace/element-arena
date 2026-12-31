/** Draws Voltkit's ears beside the box on its head (ear-places.ts): the game's
 *  own, each cut from its one picture of both and laid where it is now. */
import { placeOf } from "../engine/arms";
import { lay } from "../engine/lay-parts";
import type { Placed } from "../engine/stage";
import { ART_IN_RIG, type Studio } from "../engine/studio";
import { mix } from "../engine/time";
import { roundArtOf } from "./round-art";
import { RIDES } from "./on-crown";
import { earPlaces, type MovedEar } from "./ear-places";

/** The ears' joint is so far over the middle of the skull, and before it from
 *  the side, in rig units. */
const JOINT = { up: 13.6, ahead: 1.6 } as const;

/** Puts the pen at a joint of its body, turned as that is, and calls `draw`. */
export function atJoint(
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
/** With the pen at the ears' joint: a place from the middle of the skull. */
function fromJoint(
  { figures, sizeOf }: Studio,
  p: Placed,
  { x, up }: { x: number; up: number },
) {
  const facing = figures.facing(p.id),
    ahead = p.round
      ? -p.round.head
      : facing === "left"
        ? 1
        : facing === "right"
          ? -1
          : 0,
    size = sizeOf(p);
  return {
    x: (x - JOINT.ahead * ahead) * size,
    y: (JOINT.up - up) * size,
  };
}
/** Its ears just now; none while nothing is on its head. */
export function earsOf(studio: Studio, p: Placed): readonly MovedEar[] {
  if (!p.crowned) return [];
  if (p.id !== "voltkit")
    throw new Error(
      `${p.id} has something on its head: ear-places.ts knows only Voltkit's ears`,
    );
  const { figures } = studio,
    crowned = p.crowned === true ? { by: 1 } : p.crowned,
    leans = (figures.joint(p.id, "head").turn * 180) / Math.PI;
  return earPlaces(
    figures.facing(p.id),
    {
      ...crowned,
      // (Seen from the head: that leans by all of it, the box by a part.)
      tip:
        crowned.tip === undefined
          ? undefined
          : crowned.tip - (1 - RIDES) * leans,
    },
    !!p.round,
  );
}
/** Puts the pen at that ear's middle, leaning as it does, and calls `draw`. */
export const atEar = (
  studio: Studio,
  p: Placed,
  ear: MovedEar,
  draw: (size: { rx: number; ry: number }) => void,
) =>
  atJoint(studio, p, "earFar", () => {
    const { c } = studio,
      size = studio.sizeOf(p),
      at = fromJoint(studio, p, ear.at);
    c.translate(at.x, at.y);
    c.rotate(ear.lean);
    draw({ rx: ear.drawn.rx * size, ry: ear.drawn.ry * size });
  });
export function drawEar(studio: Studio, p: Placed, ear: MovedEar) {
  if (p.round) return drawRoundEar(studio, p, ear, p.round.head);
  atEar(studio, p, ear, ({ rx, ry }) => {
    const { c } = studio,
      from = fromJoint(studio, p, ear.drawn);
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, 7);
    c.clip();
    c.translate(-from.x, -from.y);
    lay(studio, p, ["earFar"], "earFar");
  });
}
/** Of a head that turns round: drawn from any way between its front and its
 *  side, the far one smaller the more that is one. */
function drawRoundEar(studio: Studio, p: Placed, ear: MovedEar, head: number) {
  const { c } = studio,
    { earByBox } = roundArtOf(p.id);
  if (!earByBox) throw new Error(`${p.id} has no ear beside a box`);
  const { draw, unit: earsUnit, far: farEar } = earByBox,
    look = { k: Math.abs(head), mirrored: head > 0 },
    // (The one on the side it turns to is the far one.)
    isFar = Math.sign(ear.at.x) === Math.sign(head),
    unit =
      studio.sizeOf(p) *
      ART_IN_RIG *
      earsUnit *
      (isFar ? mix(1, farEar, look.k) : 1);
  atEar(studio, p, ear, () => {
    c.scale(unit * mix(1, 1.08, look.k) * (look.mirrored ? -1 : 1), unit);
    draw(c, look);
  });
}
/** Behind its head, the far one first. */
export function drawEarsByBox(studio: Studio, p: Placed) {
  const ears = [...earsOf(studio, p)].sort(
    (a, b) => Number(a.isNear) - Number(b.isNear),
  );
  for (const ear of ears) drawEar(studio, p, ear);
  studio.figures.drawAgain();
}
