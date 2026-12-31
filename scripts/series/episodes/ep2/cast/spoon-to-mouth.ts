/**
 * The spoon on its way to its holder's mouth, seen from the front: it points
 * there from wherever the paw is, its bowl goes away from us, toward the face,
 * and what of it is past the lips is out of sight.
 */
import { placeOf } from "../../../engine/arms";
import { ART_IN_RIG } from "../../../engine/rig-size";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import { mix } from "../../../engine/time";
import { drawFedMouth, spoonsPlace } from "./fed-mouth";
import type { SpoonView } from "../../../props/spoon-view";

export interface Eaten {
  /** How far it is on its way to the mouth, 0 to 1. */
  near: number;
  /** How far its bowl is in it, 0 to 1. */
  into: number;
  /** How far its mouth is open, 1 for the bowl, 0 round the handle; it is drawn
   *  here from when it is at all (its actor's mouth is "fed"). */
  open: number;
  fed: boolean;
}
interface Spot {
  x: number;
  y: number;
}
/** From its neck, in rig units: the middle of its mouth from the front. */
const MOUTH = { x: 0, y: 5.2 } as const;
/** In cm: from its grip to its tip, and how much of that goes in: only its thin
 *  handle stays out. */
const LONG = 40,
  GOES_IN = 25;
/** Its open side up, so that what lies in it stays there: we see its edge. */
const LEVEL = -98;
/** From so far in, of 1, the lips hide some of it; before, all is in front. */
const SHOWS_IN = 0.15;
const DEG = 180 / Math.PI;

/** So far under its smile's place, in its head's own units, on the rig. */
function onHead(studio: Studio, p: Placed, down: number): Spot {
  const neck = studio.figures.joint(p.id, "head"),
    [sin, cos] = [Math.sin(neck.turn), Math.cos(neck.turn)],
    y = MOUTH.y + down * ART_IN_RIG;
  return {
    x: neck.x + MOUTH.x * cos - y * sin,
    y: neck.y + MOUTH.x * sin + y * cos,
  };
}
/** How a spoon in a paw at `paw` is held then, from how it is held else. */
export function viewToMouth(
  studio: Studio,
  p: Placed,
  paw: Spot,
  { turn = 0, roll = 0 }: SpoonView,
  { near, into, open }: Eaten,
): SpoonView {
  const mouth = placeOf(studio, p, onHead(studio, p, spoonsPlace(open))),
    [right, up] = [mouth.x - paw.x, paw.y - mouth.y],
    there = (Math.hypot(right, up) / p.tall) * 100,
    aside = Math.sign(right) || 1;
  return {
    turn: mix(turn, Math.atan2(right, up) * DEG, near),
    roll: mix(roll, aside * LEVEL, near),
    tip: -near * Math.acos(Math.min(1, there / (LONG - GOES_IN * into))) * DEG,
  };
}
/** The mouth, and `spoon` as far as it isn't in it. */
export function upToTheLips(
  c: CanvasRenderingContext2D,
  studio: Studio,
  p: Placed,
  paw: Spot,
  { open, into }: Eaten,
  spoon: () => void,
) {
  const { turn } = studio.figures.joint(p.id, "head"),
    { x, y } = placeOf(studio, p, onHead(studio, p, 0)),
    unit = studio.sizeOf(p) * ART_IN_RIG,
    room = c.getTransform();
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(unit, unit);
  drawFedMouth(
    c,
    { open, into: into > SHOWS_IN, aside: paw.x < x ? -1 : 1 },
    () => {
      c.setTransform(room);
      spoon();
    },
  );
  c.restore();
}
