/** They come in, and the lamps by the door go out: shots 4 to 9. */
import { arm, SIDE, strides } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../cast/actors";
import { withBag } from "../cast/with-bag";
import { bows } from "../cast/leaning";
import { poseIn } from "../cast/line-pose";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import { VOLTKIT_LINES } from "../cast/voltkit-poses";
import { fromFront, lookingDown, skimming } from "../clips/lenses";
import { lampsOut } from "../kitchen/evening";
import { posed } from "./posed";
import { floor } from "../kitchen-map";
import { HALTS, LINKED } from "./linked";

const voltkit = (shot: number, x: number): Actor => ({
  ...{ id: "voltkit", at: floor(x, 2.2) },
  ...poseIn(VOLTKIT_LINES, shot),
});
const pyranda = (shot: number, x: number, y = 2.25): Actor => ({
  ...{ id: "pyranda", at: floor(x, y) },
  ...withBag(poseIn(PYRANDA_LINES, shot)),
});
/** Always the last, and never in a hurry. */
const mossloth = (x: number, swing = 0.5): Actor => ({
  ...{ id: "mossloth", facing: "left", mood: "normal", mouth: "shut" },
  ...{ at: floor(x, 2.2), arms: strides("mossloth", swing) },
});
/** The two before it tiptoe, the box on Voltkit's head. */
const tiptoeing = (x: number, apart: number): Actor[] => [
  {
    ...{ id: "voltkit", facing: "left", at: floor(x, 2.2) },
    ...{ mood: "happy", mouth: "own", box: { onHead: true, tip: -3 } },
    arms: strides("voltkit", 0.8),
  },
  {
    ...{ id: "pyranda", facing: "left", at: floor(x + apart, 2.25) },
    ...{ mood: "worried", mouth: "own", tail: TAILS.low },
    ...{ bag: true, arms: [arm("armL", SIDE.farReaches)] },
    act: (s) => bows(s, -4),
  },
  mossloth(x + 2 * apart, 0.8),
];

export const AFTER_CLOSING = [
  posed(4, {
    lens: skimming(floor(3.9, 2.2), { focal: 1350, on: { x: 540, y: 1235 } }),
    who: tiptoeing(3.3, 0.68),
  }),
  posed(5, {
    // (From knee height, the floor right before us: the box towers over them.)
    lens: skimming(floor(3.64, 2.2), {
      // (From the right, so that no cake stands on the box.)
      ...{ focal: 3300, up: 0.4, aside: 1.15, on: { x: 556, y: 1395 } },
    }),
    who: [voltkit(5, 3.27), pyranda(7, 4.14, 1.9)],
  }),
  posed(6, {
    evening: lampsOut(1.6),
    lens: skimming(floor(4.25, 2.2), { focal: 2150, on: { x: 540, y: 1310 } }),
    who: [
      {
        ...{ id: "voltkit", facing: "left", at: floor(3.4, 2.2) },
        ...{ mood: "happy", mouth: "own", box: { onHead: true, tip: 3 } },
        arms: strides("voltkit", 0.6),
      },
      pyranda(6, 4.15),
      mossloth(5.05),
    ],
  }),
  posed(7, {
    evening: lampsOut(2),
    // (One face, and all it holds on to.)
    lens: fromFront(floor(3.52, 2.2), {
      focal: 10500,
      on: { x: 480, y: 1650 },
    }),
    who: [
      {
        ...{ id: "voltkit", facing: "left", at: floor(2.695, 2.2) },
        ...{ mood: "normal", mouth: "own", box: { onHead: true, tip: 2 } },
        // (Its end is as far back as it goes: in the other's paw.)
        tail: { bends: [-20, -14, -4, 14, 72] },
        arms: strides("voltkit", 0),
      },
      { ...pyranda(7, 3.52, 2.4), bagCloser: 6.5 },
    ],
  }),
  posed(8, {
    evening: lampsOut(2),
    lens: lookingDown(floor(2.33, 2.2), {
      focal: 2780,
      on: { x: 540, y: 1345 },
    }),
    who: [voltkit(8, LINKED.voltkit), pyranda(8, HALTS)],
  }),
  posed(9, {
    evening: lampsOut(2),
    lens: fromFront(floor(LINKED.voltkit, 2.2), {
      ...{ focal: 7400, on: { x: 540, y: 1580 } },
    }),
    who: [voltkit(9, LINKED.voltkit)],
  }),
];
