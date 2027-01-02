/** Shot 1, the cold open: the taut wire yanks Voltkit backward, the box in its
 *  arms, into the striped tail. Before the tank: only from there are Coilemur
 *  and the neon cat in one picture. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { FRAME } from "../../../engine/camera";
import { HIPS, type LegPose } from "../../../engine/legs";
import { mix } from "../../../engine/time";
import { coilTail, POST, stuckOn, type CoilTail } from "../props/coil-tail";
import type { HeldBox } from "../cast/the-box";
import { heldOn } from "../props/pulling-tail";
import { spotOnTail } from "../props/spot-on-tail";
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
export const tipOf = (tail: CoilTail) => spotOnTail(COILEMUR, tail, 1);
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
        // (The same things in the same places as in shot 27, the tail before them.)
        behind: [stuckOn(POST, heldOn(metal)), coilTail(POST)],
        arms: both(FRONT.up),
      },
    ],
  }),
};
