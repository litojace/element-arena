/**
 * The box at somebody's paws: pushed, leaned on or carried. It is drawn with
 * whoever has it, over the body and under the near arm and the head
 * (engine/figure.ts), always at its one size.
 */
import type { Box } from "../../../props/box";
import { BOX as DRAWN } from "../../../props/box";
import { drawBoxOnHead } from "../../../props/box-on-head";
import { EARS_OUT, nearEar, onCrown } from "../../../props/on-crown";
import { put } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { Draw } from "../../../engine/within";
import { BOX } from "../kitchen-map";
import { CM } from "../kitchen/surfaces";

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
  /** From the front, held up before its face: only its paws are before it. */
  before?: boolean;
  /** What is in chalk on it: 9, later 8. */
  number?: ChalkNumber;
  /** Something knocks from inside: how far the middle plank's right end is
   *  out, 0 to 1. Nothing else on the box moves. */
  knocked?: number;
}
export type ChalkNumber = 8 | 9;
export const CHALKED: readonly ChalkNumber[] = [9, 8];

/** Its front is nearer us than its holder's feet by half its depth, so its foot
 *  is so much lower in the picture, in cm: at camera A's height and distance. */
export const FRONT_IS_LOWER = 4;
/** Under it, in cm. */
export const BOX_SHADOW = [84, 74] as const;
/** One of the drawing's units, in cm: its lid reaches 3 past each side. */
export const UNIT = (BOX.wide * CM) / (2 * (DRAWN.half + 3));

/** So much of its head's own tilt the box on it goes along with. */
const RIDES = 0.5;
/** An ear gives this much for each degree the box rocks. */
const EAR_GIVES = 0.2;
/** How whoever has it on its head is drawn: an ear at each side of it from the
 *  front, else the near one beside it (props/box-on-head.ts). */
export function crownedBy(
  { tip = 0 }: BoxOnHead,
  facing: "down" | "up" | "left" | "right",
  turned: Placed["turned"],
): Pick<Placed, "crowned" | "turned"> {
  return {
    crowned: nearEar(EAR_GIVES * tip, facing === "left"),
    turned: facing === "down" ? { ...turned, ears: EARS_OUT } : turned,
  };
}
/** The box on a head that is drawn already: between its ears. */
export function boxOnItsHead(
  studio: Studio,
  box: Box,
  p: Placed,
  { tip = 0 }: BoxOnHead,
) {
  const { c, figures } = studio,
    { turn } = figures.joint(p.id, "head"),
    at = onCrown(p, turn);
  drawBoxOnHead(studio, p, (on) => {
    const place = c.getTransform();
    c.save();
    c.translate(at.x, at.y);
    // (It rocks on its lower corner, on the crown under it.)
    c.rotate(turn * RIDES + (tip * Math.PI) / 180);
    c.scale((UNIT * p.tall) / CM, (UNIT * p.tall) / CM);
    put(c, box.body);
    put(c, box.lid);
    if (on) {
      c.beginPath();
      c.rect(
        ...([-DRAWN.half, -DRAWN.tall - DRAWN.lid] as const),
        ...([2 * DRAWN.half, DRAWN.tall + DRAWN.lid] as const),
      );
      c.clip();
      c.setTransform(place);
      on(c);
    }
    c.restore();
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
/** Its front and its lid's top, corner by corner, in that picture. */
export function boxOutline(p: Placed, box: HeldBox) {
  const { half, tall, lid, depth } = DRAWN,
    frame = frameOf(p, box);
  return [
    [-half, 0],
    [-half, -tall - lid - depth],
    [half, -tall - lid - depth],
    [half, 0],
  ].map(([x, y]) => frame.transformPoint({ x, y }));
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

/** The middle plank's end beyond the right rope, in the drawing's units, and how
 *  far a knock drives it out. */
const PLANK_END = { x: 47, y: -38.6, w: 6, h: 18.4, out: 4.6 } as const;
function drawPlankOut(
  c: CanvasRenderingContext2D,
  { canvas, x, y, w }: Box["body"],
  knocked: number,
) {
  const { out, ...end } = PLANK_END,
    dense = canvas.width / w,
    by = out * knocked;
  c.fillStyle = "#b27a45";
  c.fillRect(end.x, end.y, by + 0.5, end.h);
  c.drawImage(
    canvas,
    ...([(end.x - x) * dense, (end.y - y) * dense] as const),
    ...([end.w * dense, end.h * dense] as const),
    ...([end.x + by, end.y, end.w, end.h] as const),
  );
  // (The grooves over and under it, as far as it is out.)
  c.fillStyle = "#4a2114";
  for (const groove of [end.y - 1, end.y + end.h - 0.6])
    c.fillRect(end.x, groove, by + 4.4, 1.6);
}
export const drawsHeldBox =
  (box: Box, p: Placed, held: HeldBox): Draw =>
  (c) => {
    const { a, b, c: k, d, e, f } = frameOf(p, held);
    c.save();
    c.transform(a, b, k, d, e, f);
    put(c, box.body);
    if (held.knocked) drawPlankOut(c, box.body, held.knocked);
    put(c, box.lid);
    c.restore();
  };
