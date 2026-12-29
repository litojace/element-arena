/**
 * The box at somebody's paws: pushed, leaned on or carried. It is drawn with
 * whoever has it, over the body and under the near arm and the head
 * (engine/figure.ts), always at its one size.
 */
import type { Box } from "../../../props/box";
import { BOX as DRAWN } from "../../../props/box";
import { onCrown } from "../../../props/box-on-head";
import { put } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { Draw } from "../../../engine/within";
import { BOX } from "../kitchen-map";
import { CM } from "../kitchen/surfaces";

/** On its crown, where episode 1 has it. */
export interface BoxOnHead {
  onHead: true;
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
  /** What is in chalk on it: 9, later 8. */
  number?: ChalkNumber;
}
export type ChalkNumber = 8 | 9;
export const CHALKED: readonly ChalkNumber[] = [9, 8];

/** Its front is nearer us than its holder's feet by half its depth, so its foot
 *  is so much lower in the picture, in cm: at camera A's height and distance. */
export const FRONT_IS_LOWER = 4;
/** One of the drawing's units, in cm: its lid reaches 3 past each side. */
const UNIT = (BOX.wide * CM) / (2 * (DRAWN.half + 3));

/** So much of its head's own tilt the box on it goes along with. */
const RIDES = 0.5;
export function drawBoxOnHead(studio: Studio, box: Box, p: Placed) {
  const { c, figures } = studio,
    { turn } = figures.joint(p.id, "head"),
    at = onCrown(p, turn);
  c.save();
  c.translate(at.x, at.y);
  c.rotate(turn * RIDES);
  c.scale((UNIT * p.tall) / CM, (UNIT * p.tall) / CM);
  put(c, box.body);
  put(c, box.lid);
  c.restore();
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

/** Flour dust off the bench where its far edge scrapes along, in cm from that
 *  edge, the way it came from being ahead: puffs, and two marks behind. */
const DUST = {
  puffs: [
    { x: -3.5, y: -1.6, r: 2.6 },
    { x: 0.5, y: -0.6, r: 1.9 },
    { x: -7.5, y: -3.4, r: 1.7 },
    { x: 4.5, y: -0.4, r: 1.3 },
  ],
  marks: [
    { from: 6, to: 20, y: 0.6 },
    { from: 10, to: 27, y: 2.4 },
  ],
  ...{ fill: "#fffaf0", ink: "#8a6a4a", line: 0.5 },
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
    c.lineCap = "round";
    c.lineWidth = DUST.line;
    c.strokeStyle = DUST.ink;
    c.fillStyle = DUST.fill;
    c.globalAlpha = 0.45;
    for (const { from, to, y } of DUST.marks) {
      c.beginPath();
      c.moveTo(from, y);
      c.lineTo(to, y);
      c.stroke();
    }
    c.globalAlpha = 0.9;
    // (All their lines, then all their fills: one cloud.)
    const puffs = new Path2D();
    for (const { x, y, r } of DUST.puffs) {
      puffs.moveTo(x + r, y);
      puffs.arc(x, y, r, 0, Math.PI * 2);
    }
    c.lineWidth = DUST.line * 2;
    c.stroke(puffs);
    c.fill(puffs);
    c.restore();
  };

export const drawsHeldBox =
  (box: Box, p: Placed, held: HeldBox): Draw =>
  (c) => {
    const { a, b, c: k, d, e, f } = frameOf(p, held);
    c.save();
    c.transform(a, b, k, d, e, f);
    put(c, box.body);
    put(c, box.lid);
    c.restore();
  };
