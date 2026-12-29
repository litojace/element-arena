/**
 * The box at somebody's paws: pushed, leaned on or carried. It is drawn with
 * whoever has it, over the body and under the near arm and the head
 * (engine/figure.ts), always at its one size.
 */
import type { Box } from "../../../props/box";
import { BOX as DRAWN } from "../../../props/box";
import { put } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import type { Draw } from "../../../engine/within";
import { BOX } from "../kitchen-map";
import { CM } from "../kitchen/surfaces";

export interface HeldBox {
  /** The middle of its foot from its holder's feet, in cm: to the picture's
   *  right, and up. */
  x: number;
  up: number;
  /** Turned about its lower end by its holder, in degrees; more is clockwise. */
  tip?: number;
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

export const drawsHeldBox =
  (box: Box, p: Placed, { x, up, tip = 0 }: HeldBox): Draw =>
  (c) => {
    const holdersEnd = x < 0 ? DRAWN.half : -DRAWN.half;
    c.save();
    c.translate(p.x, p.y);
    c.scale(p.tall / CM, p.tall / CM);
    c.translate(x, FRONT_IS_LOWER - up);
    c.scale(UNIT, UNIT);
    c.translate(holdersEnd, 0);
    c.rotate((tip * Math.PI) / 180);
    c.translate(-holdersEnd, 0);
    put(c, box.body);
    put(c, box.lid);
    c.restore();
  };
