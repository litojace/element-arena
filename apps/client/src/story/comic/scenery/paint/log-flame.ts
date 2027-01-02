/**
 * One flame off a log (`log-flame`; flames.ts draws it, loop-nodes.ts plays
 * it): low, round at its foot, and it licks up higher and sinks back further
 * than a brazier's. A hearth's fire is two or three of them, each of its own
 * size and pace (backdrops/loops.ts).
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

const SHEET = LOOPS["log-flame"];
const NARROW = 0.5;

const LOG: FireLook = {
  depths: [
    [
      EDGE,
      [
        tongue(-0.17, 0.16, 0.5, -0.12, 0.6, 1, 2, 0.2),
        tongue(0.19, 0.15, 0.62, 0.08, -0.6, 1, 1, 0.6),
        tongue(0, 0.24, 0.9, 0.03, 0.5, 1, 1, 0),
      ],
    ],
    [
      FLAME,
      [
        tongue(-0.13, 0.12, 0.38, -0.09, 0.6, 1, 2, 0.22),
        tongue(0.15, 0.115, 0.48, 0.06, -0.6, 1, 1, 0.63),
        tongue(0, 0.195, 0.72, 0.03, 0.5, 1, 1, 0.03),
      ],
    ],
    [GOLD, [tongue(0.01, 0.15, 0.52, 0.03, 0.5, 1, 1, 0.07)]],
    [HEART, [tongue(0.01, 0.095, 0.31, 0.02, 0.4, 1, 2, 0.3)]],
  ],
  leaps: 0.24,
  licks: [{ at: -0.02, drift: 0.05, when: 0.3, size: 0.085 }],
  sparks: [
    { at: 0.1, drift: 0.1, when: 0.55, size: 0.014 },
    { at: -0.1, drift: -0.08, when: 0.05, size: 0.012 },
  ],
};

export const LOG_FLAME_SET = {
  id: "log-flame",
  pictures: {
    "log-flame": rooted(
      loopPicture(SHEET, (c, t) =>
        burning(c, { tall: SHEET.tall, narrow: NARROW }, LOG, t),
      ),
      SHEET,
    ),
  },
} satisfies ScenerySet;
