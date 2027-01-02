/**
 * A great fire that burns for ever in a brazier (`fire-loop`; flames.ts draws
 * it, loop-nodes.ts plays it).
 */
import { LOOPS } from "../../backdrops/loops";
import {
  burning,
  EDGE,
  FLAME,
  GOLD,
  HEART,
  tongue,
  type FireLook,
} from "./flames";
import { loopPicture, rooted } from "./loop-picture";
import type { ScenerySet } from "./scene-picture";

const SHEET = LOOPS["fire-loop"];
/** How much narrower than tall the fire is. */
const NARROW = 0.4;

const BRAZIER: FireLook = {
  depths: [
    [
      EDGE,
      [
        tongue(-0.19, 0.15, 0.72, -0.1, 0.7, 1, 2, 0.1),
        tongue(0.19, 0.145, 0.82, 0.1, -0.7, 1, 1, 0.55),
        tongue(0, 0.205, 0.97, 0.05, 0.7, 1, 1, 0),
        tongue(-0.23, 0.075, 0.44, -0.22, 0.6, 2, 1, 0.35),
        tongue(0.24, 0.07, 0.5, 0.2, -0.6, 2, 2, 0.8),
      ],
    ],
    [
      FLAME,
      [
        tongue(-0.15, 0.12, 0.6, -0.08, 0.7, 1, 2, 0.13),
        tongue(0.16, 0.115, 0.7, 0.08, -0.7, 1, 1, 0.59),
        tongue(0, 0.175, 0.86, 0.05, 0.7, 1, 1, 0.04),
      ],
    ],
    [
      GOLD,
      [
        tongue(-0.11, 0.1, 0.48, -0.06, 0.6, 1, 2, 0.17),
        tongue(0.12, 0.1, 0.56, 0.05, -0.6, 1, 1, 0.63),
        tongue(0.01, 0.145, 0.69, 0.04, 0.6, 1, 2, 0.09),
      ],
    ],
    [
      HEART,
      [
        tongue(-0.04, 0.065, 0.3, -0.04, 0.4, 2, 1, 0.3),
        tongue(0.05, 0.075, 0.41, 0.02, 0.4, 1, 2, 0.75),
      ],
    ],
  ],
  leaps: 0.13,
  licks: [
    { at: 0.08, drift: 0.16, when: 0.3, size: 0.05 },
    { at: -0.24, drift: -0.1, when: 0.82, size: 0.036 },
  ],
  sparks: [
    { at: 0.1, drift: 0.14, when: 0.05, size: 0.011 },
    { at: -0.16, drift: -0.1, when: 0.3, size: 0.013 },
    { at: 0.02, drift: -0.08, when: 0.55, size: 0.009 },
    { at: -0.04, drift: 0.1, when: 0.78, size: 0.011 },
    { at: 0.2, drift: 0.06, when: 0.65, size: 0.008 },
  ],
};

export const FIRE_LOOP_SET = {
  id: "fire-loop",
  pictures: {
    "fire-loop": rooted(
      loopPicture(SHEET, (c, t) =>
        burning(c, { tall: SHEET.tall, narrow: NARROW }, BRAZIER, t),
      ),
      SHEET,
    ),
  },
} satisfies ScenerySet;
