/**
 * The spoon on its way to its holder's mouth, seen from the front: it points
 * there from wherever the paw is, its bowl goes away from us, toward the face,
 * and what of it is past the lips is out of sight.
 */
import { placeOf } from "../../../engine/arms";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import { mix } from "../../../engine/time";
import type { SpoonView } from "../../../props/spoon-view";

export interface Eaten {
  /** How far it is on its way to the mouth, 0 to 1. */
  near: number;
  /** How far its bowl is in it, 0 to 1. */
  into: number;
}
interface Spot {
  x: number;
  y: number;
}
/** From its neck, in rig units: the middle of its mouth from the front. */
const MOUTH = { x: 0, y: 5.2 } as const;
/** In cm: from its grip to its tip, how much of that goes in, and how wide the
 *  lips are that close on it. */
const LONG = 40,
  GOES_IN = 18,
  LIPS = 2.1;
/** How far the lips go round it, and their ink. */
const BULGE = 1.2,
  LINE = "#4a2114";
/** Its open side up, so that what lies in it stays there: we see its edge. */
const LEVEL = -98;
const DEG = 180 / Math.PI;

const mouthOf = (studio: Studio, p: Placed): Spot => {
  const neck = studio.figures.joint(p.id, "head"),
    [sin, cos] = [Math.sin(neck.turn), Math.cos(neck.turn)];
  return placeOf(studio, p, {
    x: neck.x + MOUTH.x * cos - MOUTH.y * sin,
    y: neck.y + MOUTH.x * sin + MOUTH.y * cos,
  });
};
/** How a spoon in a paw at `paw` is held then, from how it is held else. */
export function viewToMouth(
  studio: Studio,
  p: Placed,
  paw: Spot,
  { turn = 0, roll = 0 }: SpoonView,
  { near, into }: Eaten,
): SpoonView {
  const mouth = mouthOf(studio, p),
    [right, up] = [mouth.x - paw.x, paw.y - mouth.y],
    there = (Math.hypot(right, up) / p.tall) * 100,
    aside = Math.sign(right) || 1;
  return {
    turn: mix(turn, Math.atan2(right, up) * DEG, near),
    roll: mix(roll, aside * LEVEL, near),
    tip: -near * Math.acos(Math.min(1, there / (LONG - GOES_IN * into))) * DEG,
  };
}
/** Draws `spoon` as far as the lips, and their line where it goes in. */
export function upToTheLips(
  c: CanvasRenderingContext2D,
  studio: Studio,
  p: Placed,
  paw: Spot,
  spoon: () => void,
) {
  const mouth = mouthOf(studio, p),
    cm = p.tall / 100,
    way = Math.atan2(mouth.y - paw.y, mouth.x - paw.x),
    far = 100;
  c.save();
  c.translate(mouth.x, mouth.y);
  c.rotate(way);
  c.scale(cm, cm);
  c.save();
  c.beginPath();
  c.moveTo(-far, -far);
  c.lineTo(0, -far);
  c.lineTo(0, -LIPS);
  c.quadraticCurveTo(BULGE, 0, 0, LIPS);
  c.lineTo(0, far);
  c.lineTo(-far, far);
  c.closePath();
  c.clip();
  c.scale(1 / cm, 1 / cm);
  c.rotate(-way);
  c.translate(-mouth.x, -mouth.y);
  spoon();
  c.restore();
  // The lips, closed round it.
  c.beginPath();
  c.moveTo(0, -LIPS);
  c.quadraticCurveTo(BULGE, 0, 0, LIPS);
  c.strokeStyle = LINE;
  c.lineWidth = 1.05;
  c.lineCap = "round";
  c.stroke();
  c.restore();
}
