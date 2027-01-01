/** After the slam: shots 38 to 43. */
import { sittingLegsToUs } from "../../../engine/legs";
import { both, posesOf } from "../../../engine/arm-poses";
import { seated } from "../../../engine/acting";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../cast/actors";
import { PAWS_BESIDE } from "../cast/getting-up";
import { poseIn } from "../cast/line-pose";
import { MOSSLOTH_LINES, STILL_DUSTED } from "../cast/mossloth-poses";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import { plantedSeen } from "../cast/strides";
import { VOLTKIT_LINES } from "../cast/voltkit-poses";
import type { Clip, Ready } from "../clips/clip";
import { alongBench } from "../clips/lenses";
import {
  FLOUR_DRIFT,
  MOSSLOTH,
  PYRANDA_ALONE,
  SPOON_LANDS,
  floor,
} from "../kitchen-map";
import type { Lens, Place } from "../kitchen/lens";
import { drawBubbleRound } from "../kitchen/slow-bubble";
import { AT_THE_END, seenAt, SHUT } from "./after-slam";
import { bagStays } from "./bag-stays";
import { posed } from "./posed";
import { HANGS, STUCK, warmLight } from "./spoon-in-beam";

/** The bubble has the spoon from here on, and takes it down to here. */
export const CAUGHT: Place = { ...SPOON_LANDS, up: 1.78 },
  SINKS_TO: Place = { ...SPOON_LANDS, up: 0.2 };
/** Before their faces. */
const HALF_DOWN: Place = { ...SPOON_LANDS, up: 0.62 };
/** How it is turned, in degrees: as it is caught, a shot later, as the bubble
 *  lets go of it, and as it lies. Slowly, as if in honey. */
export const TURNS = { caught: 164, on: 142, last: 134, lies: 87 } as const;
/** Up at the beam. */
export const atTheBeam = {
  ...SHUT,
  lens: alongBench(STUCK, { focal: 8200, on: { x: 540, y: 760 } }),
  who: [],
};
/** Four of them, one with the box, and all the ceiling over them. */
export const ALL_FOUR = { focal: 3000, feet: 1300 } as const;
const inTheBubble =
  (at: Place): Clip["over"] =>
  (c, t, _, { lens }) =>
    drawBubbleRound(c, lens, t, at, {});
const withTheBox = (shot: number, lens: Lens): Actor => ({
  ...{ id: "pyranda", at: { ...PYRANDA_ALONE, up: 0 } },
  ...poseIn(PYRANDA_LINES, shot),
  legs: plantedSeen(lens, { ...PYRANDA_ALONE, up: 0 }),
});
/** A palm to the left: its face and both its ears are beside the bubble. */
const BY_THE_BUBBLE = {
  ...AT_THE_END.mossloth,
  y: AT_THE_END.mossloth.y + 0.07,
};
/** One step short of its last one, as it has been since the nut flew over it. */
const oneStepAway: Actor = {
  ...{ id: "mossloth", facing: "down", mood: "normal", mouth: "shut" },
  ...{ at: { ...MOSSLOTH[3], up: 0 } },
  ...{ arms: both(posesOf("mossloth").front.hangs), floured: STILL_DUSTED },
};
/** The blast threw Cindrake back to the flour sacks, on our side of the bench:
 *  there it sits as it landed in 37, its soles to us and its paws on the floor
 *  beside them, its eyes on its spoon, until that has fallen. */
export const BY_THE_SACKS = floor(-1.3, 3.35);
export const byTheSacks = (gaze: Actor["gaze"]): Actor => ({
  ...{ id: "cindrake", facing: "down", mood: "surprised", gaze },
  ...{ mouth: "small", at: BY_THE_SACKS, tail: TAILS.rests },
  ...{ arms: PAWS_BESIDE, legs: sittingLegsToUs(), sits: 1 },
  act: (s) => seated(s, "cindrake"),
});
/** Where it fell, white all over. */
const inTheDrift = (gaze?: Actor["gaze"]): Actor => ({
  ...{ id: "voltkit", at: { ...FLOUR_DRIFT, up: 0 } },
  ...{ ...poseIn(VOLTKIT_LINES, 39), gaze },
});
/** The four of them from 42b until the spoon lies: one picture. */
const WHERE_IT_FALLS = seenAt(1.5, ALL_FOUR.focal, { feet: ALL_FOUR.feet });
/** Flat on the floor beside Pyranda, its number to us. */
export const boxBesideIt = ({ box }: Pick<Ready, "box">) =>
  box(9, floor(PYRANDA_ALONE.x - 0.1, PYRANDA_ALONE.y + 0.46), -97);
/** Round to us, a paw on the box it has set down. */
const byTheBox = (gaze: Actor["gaze"]): Actor => ({
  ...{ id: "pyranda", at: { ...PYRANDA_ALONE, up: 0 } },
  ...{ ...poseIn(PYRANDA_LINES, 42.5), gaze },
});

const THE_BOX_FALLS = seenAt(1.5, 2400, { feet: 1330 }),
  IT_IS_SAFE = seenAt(2.2, 5200, { feet: 1400, x: 640 }),
  // (Near enough to read three faces; the ceiling is 42's.)
  THE_THREE = seenAt(2.1, 4300, { feet: 1310 });
export const STILL_COUNTS = [
  posed(38, {
    ...atTheBeam,
    things: ({ stuck }) => [stuck(STUCK, HANGS), warmLight()],
  }),
  posed(39, {
    ...SHUT,
    // (The beam and the floor: the spoon hangs over them.)
    lens: THE_BOX_FALLS,
    things: bagStays,
    who: [
      inTheDrift(),
      withTheBox(39, THE_BOX_FALLS),
      oneStepAway,
      byTheSacks("up-right"),
    ],
  }),
  posed(40, {
    ...SHUT,
    lens: IT_IS_SAFE,
    things: bagStays,
    who: [withTheBox(40, IT_IS_SAFE), oneStepAway, byTheSacks("up-right")],
  }),
  posed(41, {
    ...SHUT,
    lens: THE_THREE,
    things: bagStays,
    who: [
      {
        ...{ id: "mossloth", at: AT_THE_END.mossloth },
        ...{ ...poseIn(MOSSLOTH_LINES, 41), floured: STILL_DUSTED },
      },
      withTheBox(40, THE_THREE),
      byTheSacks("up-right"),
    ],
  }),
  posed(42, {
    ...atTheBeam,
    things: ({ stuck }) => [stuck(STUCK, HANGS), warmLight()],
  }),
  posed(42.5, {
    ...SHUT,
    lens: WHERE_IT_FALLS,
    things: (ready) => [
      ...bagStays(ready),
      boxBesideIt(ready),
      ready.spoon(CAUGHT, TURNS.caught),
    ],
    who: [
      byTheBox("up-right"),
      {
        ...{ id: "mossloth", at: BY_THE_BUBBLE },
        ...{ ...poseIn(MOSSLOTH_LINES, 42.5), floured: STILL_DUSTED },
      },
      inTheDrift("up-left"),
      byTheSacks("up-right"),
    ],
    over: inTheBubble(CAUGHT),
  }),
  posed(43, {
    ...SHUT,
    lens: WHERE_IT_FALLS,
    things: (ready) => [
      ...bagStays(ready),
      boxBesideIt(ready),
      ready.spoon(HALF_DOWN, TURNS.last),
    ],
    who: [
      byTheBox("down-right"),
      {
        // (Still at it, as in 42b, until the spoon is down.)
        ...{ id: "mossloth", at: BY_THE_BUBBLE },
        ...{ ...poseIn(MOSSLOTH_LINES, 42.5), floured: STILL_DUSTED },
      },
      inTheDrift("down-left"),
      byTheSacks("right"),
    ],
    over: inTheBubble(HALF_DOWN),
  }),
];
