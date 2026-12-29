/** Shot 19: stuck to the tail with a bucket, an umbrella, a spoon and the
 *  bell, Voltkit kicks its feet and holds on to its goggles. */
import { arm, both, FRONT } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { tilts } from "../../ep2/cast/leaning";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { slippedGoggles } from "../props/slipped-goggles";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

const Y = -0.9;
/** Out to its left, under Voltkit's back, and up again past it. */
const TAIL: CoilTail = {
  spine: [
    [0, 0, 8],
    [-26, 8, 9.2],
    [-50, 2, 9.8],
    [-66, -20, 10],
    [-74, -48, 10],
    [-88, -74, 10],
    [-112, -88, 10],
    [-142, -90, 9.8],
    [-168, -84, 9.6],
  ],
  turns: 13,
};

export const HANGS_ON_TAIL: RoofShot = {
  shot: 19,
  lens: facing(8.04, 2.5, { y: Y, horizon: 540 }),
  state: { houseDoor: 1 },
  staged: ({ metal }) => ({
    who: [
      {
        ...{ id: "coilemur", facing: "down", without: ["tail"] },
        ...{ at: { x: 8.86, y: Y, up: 0 }, gaze: "left", mouth: "shut" },
        arms: both(FRONT.hangs),
        behind: [
          coilTail(TAIL),
          stuckOn(TAIL, [
            { art: metal.umbrella, along: 0.6, turn: -16 },
            { art: metal.spoon, along: 0.5, off: [-10, 0], turn: -74 },
            { art: metal.bell, along: 0.5, turn: 10 },
            { art: metal.bucket, along: 0.24, off: [-8, -32], turn: 50 },
          ]),
        ],
      },
      {
        ...{ id: "voltkit", facing: "down", tilt: -12 },
        ...{ at: { x: 7.98, y: Y, up: 0.26 }, layer: 3 },
        ...{
          mood: "worried",
          gaze: "up-right",
          mouth: "agape",
          legs: hangingLegs(1, 5),
        },
        without: ["flame"],
        before: [slippedGoggles(0.34)],
        tail: { bends: [-24, -44, -70, -84, -70] },
        arms: [
          { ...arm("armL", { upper: 52, fore: 88 }), layer: "over" },
          { ...arm("armR", { upper: 96, fore: 160 }), layer: "over" },
        ],
        box: { x: -45, up: 22, tip: 6 },
        act: (s) => tilts(s, 5),
      },
    ],
  }),
};
