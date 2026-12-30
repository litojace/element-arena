/** The last door on the left, and the first knock: shots 15 to 23. */
import type { Caption } from "../../../engine/captions";
import { both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../cast/actors";
import { CINDRAKE_WITH_THE_BOX } from "../cast/cindrake-box-poses";
import { CINDRAKE_LINES } from "../cast/cindrake-poses";
import { bows, leansBack } from "../cast/leaning";
import { poseIn } from "../cast/line-pose";
import { MOSSLOTH_LINES } from "../cast/mossloth-poses";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import { turnedRound } from "../cast/turned-round";
import { withBag } from "../cast/with-bag";
import { VOLTKIT_LINES } from "../cast/voltkit-poses";
import type { Ready } from "../clips/clip";
import { alongBench, fromFront, skimming } from "../clips/lenses";
import {
  BOX_FIRST,
  CINDRAKE_STANDS,
  VOLTKIT_FROZE,
  MOSSLOTH,
  floor,
  onBench,
} from "../kitchen-map";
import { STEPPED_BACK } from "./linked";
import { nearer } from "../film/motion";
import { posed } from "./posed";

/** From here to the end the box is at Mossloth's back when it knocks. */
const BOX_AT = onBench(BOX_FIRST.x);
const theBox = ({ box }: Ready) => [box(9, BOX_AT)];
/** It leans over the box's left end, so that Mossloth has the other. */
const LEANS_FROM = onBench(BOX_FIRST.x - 0.43);
const cindrake = (shot: number): Actor => ({
  ...{ id: "cindrake", at: CINDRAKE_STANDS },
  ...poseIn(CINDRAKE_LINES, shot),
});
const atTheBox = (shot: number): Actor => ({
  ...{ id: "cindrake", at: LEANS_FROM },
  ...turnedRound(poseIn(CINDRAKE_WITH_THE_BOX, shot)),
});
const mossloth = (shot: number): Actor => ({
  ...{ id: "mossloth", at: { ...MOSSLOTH[0], up: 0 } },
  ...poseIn(MOSSLOTH_LINES, shot),
});

/** From the door along the bench: Voltkit ducks behind the box it has just put
 *  down, so that its ears and both its eyes are over the lid, and Cindrake is
 *  by the cake. */
const BEHIND_THE_BOX: readonly Actor[] = [
  {
    ...{ id: "cindrake", facing: "down", mood: "normal", mouth: "shut" },
    // (Back to the cake, so that the oven's mouth is seen past it.)
    ...{
      at: onBench(CINDRAKE_STANDS.x, 0.72),
      arms: both(FRONT.hip),
      tail: TAILS.rests,
    },
  },
  {
    ...{ id: "voltkit", facing: "down", mood: "happy", mouth: "shut" },
    at: { ...LEANS_FROM, y: LEANS_FROM.y + 0.12 },
    // (On the tips of its toes, which the box hides.)
    ...{ lifted: 0.12, arms: both(FRONT.belly) },
  },
];
/** The knocks, and "...Angry butter." in the same picture. The plank is what it
 *  is about, and whose moss is beside it: all of that face is in it. */
const AT_THE_KNOCKS = fromFront(onBench(2.27), {
  ...{ focal: 4900, aside: 0.8, on: { x: 578, y: 1235 } },
});
/** So much nearer the picture comes in 22, and as much again in 23. */
export const KNOCKS_NEAR = 0.02;
const STOPPED_AT = onBench(BOX_FIRST.x - 0.55);
/** At the picture's right edge, only its ear and one mitt in it. */
const FROZE_TOO: Actor = {
  ...{ id: "voltkit", facing: "down", mood: "surprised", mouth: "small" },
  ...{ gaze: "left", at: VOLTKIT_FROZE, tail: TAILS.low },
  arms: both(FRONT.out, FRONT.hangs),
};

/** Four knocks, each a smaller word than the last, up from the plank. */
export const KNOCKS_AT = [0.3, 0.8, 1.25, 1.55] as const;
const KNOCKS: readonly Caption[] = (
  [
    ["KNOCK", 500, 510, 126],
    ["KNOCK", 532, 632, 98],
    ["knock", 550, 733, 74],
    ["knock", 560, 814, 54],
  ] as const
).map(([text, x, y, size], i) => ({
  ...{ text, from: KNOCKS_AT[i], to: 2.6, y },
  sound: { x, size, tilt: -0.06 },
}));

export const LAST_DOOR = [
  posed(15, {
    lens: skimming(floor(STEPPED_BACK, 2.2), {
      ...{ focal: 4300, on: { x: 540, y: 1420 } },
    }),
    who: [
      {
        ...{ id: "voltkit", at: floor(STEPPED_BACK, 2.2) },
        ...poseIn(VOLTKIT_LINES, 15),
      },
    ],
  }),
  posed(16, {
    lens: fromFront(onBench(CINDRAKE_STANDS.x - 0.05), {
      focal: 6400,
      aside: 3,
      on: { x: 640, y: 1330 },
    }),
    who: [cindrake(16)],
  }),
  posed(17, {
    lens: fromFront(onBench(2.25), { focal: 4300, on: { x: 540, y: 1244 } }),
    who: [
      {
        ...{ id: "voltkit", at: LEANS_FROM },
        ...turnedRound(poseIn(VOLTKIT_LINES, 31)),
        ...{ floured: undefined, legs: undefined, tail: TAILS.pleased },
        ...{ mood: "happy", mouth: "own" },
        act(s) {
          leansBack(s, -7);
          bows(s, -4);
        },
      },
      mossloth(17),
    ],
  }),
  posed(18, {
    lens: alongBench(floor(3.4, 2.1), {
      ...{ focal: 4600, on: { x: 425, y: 1300 } },
    }),
    things: theBox,
    who: [
      ...BEHIND_THE_BOX,
      {
        ...{ id: "pyranda", at: floor(3.4, 2.35) },
        ...poseIn(PYRANDA_LINES, 18),
      },
      mossloth(17),
    ],
  }),
  posed(19, {
    lens: fromFront(floor(3.32, 2.2), { focal: 7800, on: { x: 540, y: 1550 } }),
    who: [
      {
        // (Out of the picture, until it trots past.)
        ...{ id: "voltkit", facing: "right", mood: "gentle", mouth: "shut" },
        ...{ at: floor(2.2, 1.8), tail: TAILS.streams },
      },
      {
        ...{ id: "pyranda", at: floor(3.3, 2.2) },
        ...withBag(poseIn(PYRANDA_LINES, 19)),
      },
    ],
  }),
  posed(20, {
    lens: skimming(CINDRAKE_STANDS, { focal: 5000, on: { x: 540, y: 1330 } }),
    who: [cindrake(20)],
  }),
  posed(21, {
    lens: fromFront(onBench(2.13), { focal: 5300, on: { x: 540, y: 1240 } }),
    who: [atTheBox(21), mossloth(22)],
  }),
  posed(22, {
    lens: AT_THE_KNOCKS,
    ...{ words: KNOCKS, still: 2.2 },
    who: [
      {
        // (Its jaw off the label: it has just stopped.)
        ...{ ...atTheBox(21), at: STOPPED_AT },
        act(s) {
          atTheBox(21).act?.(s);
          bows(s, -8);
        },
        ...{ mood: "surprised", mouth: "small", flame: 0.8 },
      },
      mossloth(22),
      FROZE_TOO,
    ],
  }),
  // (No cut: 22 goes on.)
  posed(23, {
    lens: nearer(AT_THE_KNOCKS, 1 + KNOCKS_NEAR),
    who: [{ ...atTheBox(23), at: STOPPED_AT }, mossloth(22), FROZE_TOO],
  }),
];
