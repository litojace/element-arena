/** The last door on the left, and the first knock: shots 15 to 23. */
import { both, SIDE } from "../../../engine/arm-poses";
import { TAILS, tailOf } from "../../../engine/tail-poses";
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
import { alongBench, fromFront } from "../clips/lenses";
import { BENCH, BOX_FIRST, MOSSLOTH } from "../kitchen-map";
import { posed } from "./posed";

const floor = (x: number, y: number) => ({ x, y, up: 0 });
const onBench = (x: number, y: number = BENCH.lane) => ({
  ...{ x, y, up: BENCH.tall },
});
/** From here to the end the box is at Mossloth's back when it knocks. */
const BOX_AT = onBench(BOX_FIRST.x);
const theBox = ({ box }: Ready) => [box(9, BOX_AT)];
/** It leans over the box's left end, so that Mossloth has the other. */
const LEANS_FROM = onBench(BOX_FIRST.x - 0.43);
const cindrake = (shot: number, x: number): Actor => ({
  ...{ id: "cindrake", at: onBench(x) },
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

export const LAST_DOOR = [
  posed(15, {
    lens: fromFront(floor(2, 2.2), {
      ...{ focal: 6000, on: { x: 540, y: 1480 } },
    }),
    who: [
      {
        ...{ id: "voltkit", at: floor(2, 2.2) },
        ...poseIn(VOLTKIT_LINES, 15),
      },
    ],
  }),
  posed(16, {
    lens: fromFront(onBench(1.05), {
      ...{ focal: 6400, on: { x: 580, y: 1400 } },
    }),
    who: [cindrake(16, 1.1)],
  }),
  posed(17, {
    lens: fromFront(floor(2.1, 2), {
      ...{ focal: 4900, on: { x: 540, y: 1400 } },
    }),
    things: theBox,
    who: [
      {
        ...{ id: "voltkit", facing: "right", at: floor(1.38, 1.75) },
        ...{ mood: "happy", mouth: "own", tail: TAILS.pleased },
        arms: both(SIDE.farReaches, SIDE.reaches),
        act: (s) => leansBack(s, -5),
      },
      mossloth(17),
    ],
  }),
  posed(18, {
    lens: alongBench(floor(3.4, 2.1), {
      ...{ focal: 7200, on: { x: 400, y: 1500 } },
    }),
    things: theBox,
    who: [
      {
        ...{ id: "pyranda", at: floor(3.4, 2.35) },
        ...poseIn(PYRANDA_LINES, 18),
      },
      {
        ...{ id: "voltkit", facing: "up", at: floor(3.2, 2.95) },
        ...{ mood: "normal", tail: tailOf("voltkit", "rests") },
      },
      mossloth(17),
    ],
  }),
  posed(19, {
    lens: fromFront(floor(3.3, 2.2), {
      ...{ focal: 7000, on: { x: 540, y: 1440 } },
    }),
    who: [
      {
        ...{ id: "pyranda", at: floor(3.3, 2.2) },
        ...withBag(poseIn(PYRANDA_LINES, 19)),
      },
    ],
  }),
  posed(20, {
    lens: fromFront(onBench(1.05), {
      ...{ focal: 6400, on: { x: 540, y: 1400 } },
    }),
    who: [cindrake(20, 1.15)],
  }),
  posed(21, {
    lens: fromFront(onBench(1.95), {
      ...{ focal: 5300, on: { x: 540, y: 1380 } },
    }),
    who: [atTheBox(21), mossloth(22)],
  }),
  posed(22, {
    lens: fromFront(onBench(1.85), {
      ...{ focal: 4100, on: { x: 560, y: 1330 } },
    }),
    who: [
      { ...atTheBox(21), mood: "surprised", mouth: "small", flame: 0.8 },
      mossloth(22),
      {
        ...{ id: "voltkit", facing: "right", at: floor(0.95, 2.15) },
        ...{ mood: "surprised", mouth: "strained", tail: TAILS.stiff },
        arms: both(SIDE.farHangs, SIDE.hangs),
      },
      {
        ...{ id: "pyranda", facing: "left", at: floor(3.3, 2.2) },
        ...{ mood: "surprised", mouth: "small", tail: TAILS.stiff },
        ...{ bag: true, act: (s) => bows(s, -4) },
      },
    ],
  }),
  posed(23, {
    lens: fromFront(onBench(1.85), {
      ...{ focal: 7000, on: { x: 540, y: 1350 } },
    }),
    who: [atTheBox(23), mossloth(22)],
  }),
];
