/** Shot 29: back a second time, under the sheet off the washing line, and a
 *  hot cocoa is in its one free mitt at once. */
import { arm, FRONT } from "../../../engine/arm-poses";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { mugInMitt } from "../props/cocoa";
import { ghostSheet, throughSlit } from "../props/ghost-sheet";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

const Y = -0.5;
export const HOLDS = arm("armR", { upper: 66, fore: 84 });
export const TAIL: CoilTail = {
  spine: [
    [0, 0, 8],
    [-26, 6, 9],
    [-54, 0, 9.6],
    [-70, -20, 9.8],
    [-84, -40, 10],
    [-106, -46, 10],
    [-124, -36, 9.8],
    [-128, -18, 9.6],
  ],
  turns: 10,
};

/** It comes sliding after the ghost and stands at its side, where a paw can
 *  take it along when Voltkit runs again: its 8 to us. */
export const BOX_AT_SIDE = {
  ...{ x: 5.84, y: Y + 0.1, up: 0 },
  seen: { view: { turn: 14, above: 6 } },
} as const;

export const GHOST_COCOA: RoofShot = {
  shot: 29,
  lens: facing(6.92, 3.05, { y: Y, horizon: 590 }),
  state: { houseDoor: 1 },
  staged: ({ mug, metal }) => ({
    who: [
      {
        ...{ id: "coilemur", facing: "down", without: ["tail"] },
        ...{ at: { x: 7.52, y: Y, up: 0 }, says: "wide", gaze: "left" },
        arms: [arm("armL", FRONT.offers), arm("armR", FRONT.up)],
        behind: [
          coilTail(TAIL),
          stuckOn(TAIL, [
            { art: metal.umbrella, along: 0.62, off: [6, -18], turn: 24 },
            { art: metal.spoon, along: 0.44, off: [6, -10], turn: 58 },
            { art: metal.bell, along: 0.52, turn: -8 },
            { art: metal.bucket, along: 0.28, off: [-8, -26], turn: 18 },
          ]),
        ],
      },
      {
        ...{ id: "voltkit", facing: "down" },
        ...{ at: { x: 6.6, y: Y, up: 0 }, layer: 3 },
        before: [ghostSheet, throughSlit(HOLDS, mugInMitt(mug, HOLDS))],
        arms: [HOLDS],
      },
    ],
    box: BOX_AT_SIDE,
  }),
};
