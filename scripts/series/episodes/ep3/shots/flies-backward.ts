/** Shot 1, the cold open: the taut wire yanks Voltkit backward, the box in its
 *  arms, into the striped tail. Before the tank: only from there are Coilemur
 *  and the neon cat in one picture. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { FRAME } from "../../../engine/camera";
import { HIPS, type LegPose } from "../../../engine/legs";
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { mix } from "../../../engine/time";
import type { Place } from "../../ep2/kitchen/lens";
import {
  coilTail,
  POST,
  stuckOn,
  type CoilTail,
  type Stuck,
} from "../props/coil-tail";
import type { HeldBox } from "../cast/the-box";
import type { RoofThings } from "../props/roof-things";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

export const Y = 0.4,
  COILEMUR = { x: 0.43, y: Y, up: 0 },
  VOLTKIT = { x: -0.62, y: Y, up: 0.44 };
/** Pulled by the back, its feet come last: out ahead of it. */
export const TRAILING: readonly LegPose[] = [true, false].map((near) => ({
  leg: near ? "legL" : "legR",
  hip: { x: near ? 0 : 1 - HIPS.side, y: HIPS.up },
  foot: { x: near ? -7 : -11, y: near ? 0 : -3 },
  toes: -1,
  near,
}));
/** What it has caught already, near its root: its stripes stay in the clear. */
export const onIt = (metal: RoofThings["metal"]): Stuck[] => [
  { art: metal.umbrella, along: 0.3, off: [0, -3], turn: 93 },
  { art: metal.spoon, along: 0.53, off: [2, 0], turn: -18 },
];

/** From lower and further off than elsewhere: the cat and OPEN 24H stand under
 *  the words "You're back!", in both shots that say them (1 and 27). */
export const UNDER_THE_WORDS = { y: Y, horizon: 1147, eyeUp: 0.75 } as const;
/** In its arms as it flies backward, away from the tail. */
export const HUGGED: HeldBox = { x: -49, up: 5, view: { turn: 22, above: 5 } };
/** In the middle of the picture, and how wide it is: near while it sticks, a
 *  little further off when Coilemur speaks, so that the cat is under its words;
 *  and where their feet are in it, in pixels. */
const NEAR = { at: -0.4, wide: 2.5, feet: 1380 },
  SPOKEN = { at: -0.46, wide: 3.25, feet: 1440 };
export function lensAt(k: number) {
  const wide = mix(NEAR.wide, SPOKEN.wide, k);
  return facing(mix(NEAR.at, SPOKEN.at, k), wide, {
    ...UNDER_THE_WORDS,
    horizon:
      mix(NEAR.feet, SPOKEN.feet, k) -
      (FRAME.width / wide) * UNDER_THE_WORDS.eyeUp,
  });
}
/** Where the tail's tip is on the roof. */
export function tipOf({ spine }: CoilTail): Place {
  const [x, y] = spine[spine.length - 1],
    unit = BODY_ART_IN_RIG / RIG_TALL;
  return {
    ...COILEMUR,
    x: COILEMUR.x + ROOT.x + x * unit,
    up: ROOT.up - y * unit,
  };
}
/** The root of its tail from its feet, in heights. */
const ROOT = { x: 0, up: 0.1 } as const;
export const FLIES_BACKWARD: RoofShot = {
  shot: 1,
  lens: lensAt(0),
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
        ...{ says: "wide", gaze: "left", without: ["tail"] },
        behind: [coilTail(POST), stuckOn(POST, onIt(metal))],
        arms: both(FRONT.up),
      },
    ],
  }),
};
