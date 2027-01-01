/**
 * The box at somebody's paws: pushed, leaned on or carried. It is drawn with
 * whoever has it, over the body and under the near arm and the head
 * (engine/figure.ts), always at its one size.
 */
import type { ArmPart } from "../../../engine/arms";
import type { Box } from "../../../props/box";
import { boxPath, outerSpots } from "../../../props/box-in-view";
import type { KnockedPlank } from "../../../props/box-knocked-plank";
import { BOX as DRAWN } from "../../../props/box-size";
import { seenBox, type BoxView } from "../../../props/box-view";
import { drawBoxOnHead } from "../../../props/box-on-head";
import { onCrown } from "../../../props/on-crown";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { Draw } from "../../../engine/within";
import { CM } from "../kitchen/surfaces";
import { drawTheBox } from "./box-drawing";
import { UNIT } from "./box-unit";

/** On its crown, where episode 1 has it. */
export interface BoxOnHead {
  onHead: true;
  /** It rocks: so many degrees more than its head takes it, clockwise. */
  tip?: number;
  number?: ChalkNumber;
}
export interface HeldBox {
  onHead?: false;
  /** The middle of its foot from its holder's feet, in cm: to the picture's
   *  right, and up. */
  x: number;
  up: number;
  /** Turned about a lower edge, in degrees; more is clockwise. */
  tip?: number;
  /** That edge: the one by its holder, or the far one, which stays on the
   *  ground as a wheelbarrow's wheel does. */
  on?: "near" | "far";
  /** The arms that hold it, where the other does something else. */
  by?: readonly ArmPart[];
  /** From the front, held up before its face: it covers the paws that bear it
   *  from below, and they come out from under it. */
  before?: boolean;
  /** What is in chalk on it: 9, later 8. */
  number?: ChalkNumber;
  /** Turned about its upright middle, in degrees: more shows more of its right
   *  side. */
  turned?: number;
  /** Something knocks from inside: the one plank on that side is driven out.
   *  Nothing else on the box moves. */
  knocked?: KnockedPlank;
}
export type ChalkNumber = 8 | 9;
export const CHALKED: readonly ChalkNumber[] = [9, 8];

/** Its front is nearer us than its holder's feet by half its depth, so its foot
 *  is so much lower in the picture, in cm: at camera A's height and distance. */
export const FRONT_IS_LOWER = 4;

/** So much of its head's own tilt the box on it goes along with. */
const RIDES = 0.5;
/** Where it stands on a head that is posed already, and how far it leans, in
 *  radians. */
function standsOnHead({ figures }: Studio, p: Placed, { tip = 0 }: BoxOnHead) {
  const { turn } = figures.joint(p.id, "head");
  return {
    at: onCrown(p, turn),
    roll: turn * RIDES + (tip * Math.PI) / 180,
    size: (UNIT * p.tall) / CM,
  };
}
/** Every corner of it there, as it is seen, in its wearer's picture. */
export function onHeadCorners(
  studio: Studio,
  p: Placed,
  box: BoxOnHead,
  view: BoxView,
) {
  const { at, roll, size } = standsOnHead(studio, p, box);
  return cornersIn(
    new DOMMatrix()
      .translate(at.x, at.y)
      .rotate((roll * 180) / Math.PI)
      .scale(size),
    view,
  );
}
/** The box on a head that is drawn already: between its ears. */
export function boxOnItsHead(
  studio: Studio,
  box: Box,
  p: Placed,
  worn: BoxOnHead,
  view: BoxView,
) {
  const { c } = studio,
    { at, roll, size } = standsOnHead(studio, p, worn);
  drawBoxOnHead(studio, p, ({ over, on = c } = {}) => {
    const place = on.getTransform();
    on.save();
    on.translate(at.x, at.y);
    // (It rocks on its lower corner, on the crown under it.)
    on.rotate(roll);
    on.scale(size, size);
    // (On another sheet it is only a shape.)
    const seen = drawTheBox(on === c ? studio : { c: on }, box, view, { roll });
    if (over) {
      on.clip(boxPath(seen));
      on.setTransform(place);
      over(on);
    }
    on.restore();
  });
}

/** From the box's own drawing to the picture its holder is in. */
function frameOf(p: Placed, { x, up, tip = 0, on = "near" }: HeldBox) {
  const nearEnd = x < 0 ? DRAWN.half : -DRAWN.half,
    turnsOn = on === "near" ? nearEnd : -nearEnd;
  return new DOMMatrix()
    .translate(p.x, p.y)
    .scale(p.tall / CM)
    .translate(x, FRONT_IS_LOWER - up)
    .scale(UNIT)
    .translate(turnsOn, 0)
    .rotate(tip)
    .translate(-turnsOn, 0);
}
/** Every corner of it, as it is seen, in that picture. */
export const boxCorners = (p: Placed, box: HeldBox, view: BoxView) =>
  cornersIn(frameOf(p, box), view);
/** From the box's own drawing to a picture, corner by corner. */
function cornersIn(frame: DOMMatrix, view: BoxView) {
  const seen = seenBox(view);
  return outerSpots({ lid: 0 }).map((spot) => {
    const [x, y] = seen.at(spot);
    return frame.transformPoint({ x, y });
  });
}

/** Flour dust off the bench where its far edge scrapes along: low, soft puffs
 *  along that edge and behind it, in cm from it. */
const DUST = {
  puffs: [
    { x: -4, up: 0.8, wide: 5, tall: 1.9 },
    { x: 2, up: 0.4, wide: 7, tall: 1.7 },
    { x: 10, up: 0.2, wide: 8, tall: 1.3 },
    { x: 19, up: 0, wide: 8, tall: 0.9 },
  ],
  color: "205, 184, 158",
  thick: 0.7,
} as const;
export const drawsScrape =
  (p: Placed, held: HeldBox): Draw =>
  (c) => {
    const nearIsRight = held.x < 0,
      edge = frameOf(p, held).transformPoint({
        ...{ x: nearIsRight ? -DRAWN.half : DRAWN.half, y: 0 },
      }),
      cm = p.tall / CM;
    c.save();
    c.translate(edge.x, edge.y);
    c.scale(nearIsRight ? cm : -cm, cm);
    for (const { x, up, wide, tall } of DUST.puffs) {
      c.save();
      c.translate(x, -up);
      c.scale(wide, tall);
      const puff = c.createRadialGradient(0, 0, 0.25, 0, 0, 1);
      puff.addColorStop(0, `rgba(${DUST.color}, ${DUST.thick})`);
      puff.addColorStop(1, `rgba(${DUST.color}, 0)`);
      c.fillStyle = puff;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    c.restore();
  };

export const drawsHeldBox =
  (studio: Studio, box: Box, p: Placed, held: HeldBox, view: BoxView): Draw =>
  (c) => {
    const { a, b, c: k, d, e, f } = frameOf(p, held);
    c.save();
    c.transform(a, b, k, d, e, f);
    // (On another sheet it is only a shape, and drawn there: on its holder's
    //  it left a scrap of a tiny box in the corner.)
    drawTheBox(c === studio.c ? studio : { c }, box, view, {
      plank: held.knocked,
      roll: ((held.tip ?? 0) * Math.PI) / 180,
    });
    c.restore();
  };
