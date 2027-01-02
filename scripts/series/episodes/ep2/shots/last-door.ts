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
/** Voltkit has pushed it there, to the customer. */
const HANDS_OVER_FROM = onBench(BOX_FIRST.x + 0.43);
/** Mossloth comes up behind Voltkit: a step short of where the box knocks. */
export const COMES_UP = floor(MOSSLOTH[0].x + 0.33, MOSSLOTH[0].y);
/** It leans over the box's left end, so that Mossloth has the other. */
export const LEANS_FROM = onBench(BOX_FIRST.x - 0.43);
const cindrake = (shot: number): Actor => ({
  ...{ id: "cindrake", at: CINDRAKE_STANDS },
  ...poseIn(CINDRAKE_LINES, shot),
});
const atTheBox = (shot: number): Actor => ({
  ...{ id: "cindrake", at: LEANS_FROM },
  ...turnedRound(poseIn(CINDRAKE_WITH_THE_BOX, shot)),
});
const mossloth = (
  shot: number,
  at: Actor["at"] = { ...MOSSLOTH[0], up: 0 },
): Actor => ({
  ...{ id: "mossloth", at },
  ...poseIn(MOSSLOTH_LINES, shot),
});

/** From the door along the bench: Voltkit bows over the box it has just pushed
 *  up, its back to us, and its customer is by the cake. */
const AT_THE_BOX: readonly Actor[] = [
  {
    ...{ id: "cindrake", facing: "down", mood: "normal", mouth: "shut" },
    // (Back to the cake, so that the oven's mouth is seen past it.)
    ...{
      at: onBench(CINDRAKE_STANDS.x, 0.56),
      arms: both(FRONT.hip),
      tail: TAILS.rests,
    },
  },
  {
    ...{ id: "voltkit", facing: "up", mood: "happy", mouth: "shut" },
    // (At the box's front end, so that the box, its customer's face and the
    //  fire are all seen past it, in its bow too.)
    at: { ...HANDS_OVER_FROM, y: HANDS_OVER_FROM.y + 0.3 },
    arms: both(FRONT.belly),
  },
];
/** From the lean on the box to the leap over it, 21 to 24, there is no cut:
 *  the picture only comes a little nearer all the time. The plank is what it is
 *  about, and whose moss is beside it: both of them are whole in it. */
const AT_THE_KNOCKS = fromFront(onBench(2.27), {
  ...{ focal: 4400, aside: 0.8, on: { x: 618, y: 1235 } },
});
/** So much nearer the picture comes in each of these shots. */
export const KNOCKS_NEAR = 0.02;
/** The view so many of them have come to. */
export const knocksAfter = (shots: number) =>
  nearer(AT_THE_KNOCKS, (1 + KNOCKS_NEAR) ** shots);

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
        ...{ id: "voltkit", at: HANDS_OVER_FROM },
        ...poseIn(VOLTKIT_LINES, 31),
        ...{ floured: undefined, legs: undefined, tail: TAILS.pleased },
        ...{ mood: "happy", mouth: "own" },
        act(s) {
          leansBack(s, -7);
          bows(s, -4);
        },
      },
      mossloth(17, COMES_UP),
    ],
  }),
  posed(18, {
    lens: alongBench(floor(3.4, 2.1), {
      ...{ focal: 4600, on: { x: 425, y: 1300 } },
    }),
    things: theBox,
    who: [
      ...AT_THE_BOX,
      {
        ...{ id: "pyranda", at: floor(3.4, 2.35) },
        ...poseIn(PYRANDA_LINES, 18),
      },
      mossloth(18, COMES_UP),
    ],
  }),
  posed(19, {
    lens: fromFront(floor(3.32, 2.2), { focal: 7800, on: { x: 540, y: 1550 } }),
    who: [
      {
        ...{ id: "pyranda", at: floor(3.3, 2.2) },
        ...withBag(poseIn(PYRANDA_LINES, 19), "armL"),
      },
    ],
  }),
  posed(20, {
    lens: skimming(onBench(CINDRAKE_STANDS.x), {
      focal: 5000,
      on: { x: 540, y: 1330 },
    }),
    who: [cindrake(20)],
  }),
  posed(21, {
    lens: AT_THE_KNOCKS,
    who: [atTheBox(21), { ...mossloth(22), mood: "gentle" }],
  }),
  posed(22, {
    lens: knocksAfter(1),
    ...{ words: KNOCKS, still: 2.2 },
    who: [
      {
        // (Its jaw off the label: it has just stopped.)
        ...atTheBox(21),
        act(s) {
          atTheBox(21).act?.(s);
          bows(s, -8);
        },
        ...{ mood: "surprised", mouth: "small", flame: 0.8 },
      },
      mossloth(22),
    ],
  }),
  posed(23, {
    lens: knocksAfter(2),
    who: [atTheBox(23), mossloth(22)],
  }),
];
