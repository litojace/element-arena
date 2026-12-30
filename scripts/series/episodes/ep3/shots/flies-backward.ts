/** Shot 1, the cold open: the taut wire yanks Voltkit backward, the box in its
 *  arms, into the striped tail. Before the tank: only from there are Coilemur
 *  and the neon cat in one picture. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { HIPS, type LegPose } from "../../../engine/legs";
import {
  coilTail,
  stuckOn,
  type CoilTail,
  type Stuck,
} from "../props/coil-tail";
import { liveWire, wireLight } from "../props/live-wire";
import type { HeldBox } from "../cast/the-box";
import type { RoofThings } from "../props/roof-things";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

export const Y = 0.4,
  COILEMUR = { x: 0.62, y: Y, up: 0 },
  VOLTKIT = { x: -0.62, y: Y, up: 0.44 };
/** From the spark in the tail's horseshoe to the back of Voltkit's coat. */
export const WIRE = [
  { x: 0.13, y: Y, up: 0.3 },
  { x: -0.53, y: Y, up: 0.6 },
] as const;
/** Pulled by the back, its feet come last: out ahead of it. */
export const TRAILING: readonly LegPose[] = [true, false].map((near) => ({
  leg: near ? "legL" : "legR",
  hip: { x: near ? 0 : 1 - HIPS.side, y: HIPS.up },
  foot: { x: near ? -7 : -11, y: near ? 0 : -3 },
  toes: -1,
  near,
}));
/** Held out to catch: up and over to its left, its mouth to Voltkit. */
export const CATCHES: CoilTail = {
  spine: [
    [0, 0, 8],
    [-26, 6, 9],
    [-52, 0, 9.6],
    [-64, -20, 9.8],
    [-70, -42, 10],
    [-87, -53, 10],
    [-104, -46, 9.8],
    [-108, -29, 9.6],
  ],
  turns: 10,
  spark: [
    [-98, -30],
    [-76, -30],
  ],
};

/** What it has caught already. */
export const onIt = (metal: RoofThings["metal"]): Stuck[] => [
  { art: metal.umbrella, along: 0.6, off: [2, -20], turn: -14 },
  { art: metal.spoon, along: 0.74, off: [0, -10], turn: -38 },
  { art: metal.bell, along: 0.4, off: [14, 2], turn: 8 },
  { art: metal.bucket, along: 0.2, off: [4, -46], turn: 12 },
];

/** From lower and further off than elsewhere: the cat and OPEN 24H stand under
 *  the words "You're back!", in both shots that say them (1 and 27). */
export const UNDER_THE_WORDS = { y: Y, horizon: 1147, eyeUp: 0.75 } as const;
/** In its arms as it flies backward, away from the tail. */
export const HUGGED: HeldBox = { x: -49, up: 5, view: { turn: 22, above: 5 } };
export const FLIES_BACKWARD: RoofShot = {
  shot: 1,
  lens: facing(-0.2, 3.5, UNDER_THE_WORDS),
  staged: ({ metal }) => ({
    who: [
      {
        ...{ id: "voltkit", facing: "left", at: VOLTKIT, tilt: 14 },
        ...{ mood: "worried", mouth: "agape", plain: true, legs: TRAILING },
        arms: [
          arm("armL", SIDE.farHolds),
          { ...arm("armR", SIDE.points), layer: "over" },
        ],
        box: HUGGED,
      },
      {
        ...{ id: "coilemur", facing: "down", at: COILEMUR },
        ...{
          says: "wide",
          gaze: "left",
          without: ["tail"],
          behind: [coilTail(CATCHES), stuckOn(CATCHES, onIt(metal))],
        },
        arms: both(FRONT.up),
      },
    ],
    things: [liveWire(...WIRE, 2)],
    lights: [wireLight(...WIRE)],
  }),
};
