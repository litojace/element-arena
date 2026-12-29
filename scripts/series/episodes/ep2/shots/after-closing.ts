/** They come in, and the lamps by the door go out: shots 4 to 9. */
import { arm, SIDE, strides } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../cast/actors";
import { withBag } from "../cast/with-bag";
import { bows } from "../cast/leaning";
import { poseIn } from "../cast/line-pose";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import { VOLTKIT_LINES } from "../cast/voltkit-poses";
import { fromFront } from "../clips/lenses";
import { lampsOut } from "../kitchen/evening";
import { posed } from "./posed";

const floor = (x: number, y: number) => ({ x, y, up: 0 });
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
    lens: fromFront(floor(2.75, 2.2), {
      ...{ focal: 2350, on: { x: 560, y: 1400 } },
    }),
    who: tiptoeing(2.9, 0.68),
  }),
  posed(5, {
    lens: fromFront(floor(3.7, 2.2), {
      ...{ focal: 5000, on: { x: 540, y: 1440 } },
    }),
    who: [voltkit(5, 3.45), pyranda(7, 4.35, 1.9)],
  }),
  posed(6, {
    evening: lampsOut(1.6),
    lens: fromFront(floor(4.2, 2.2), {
      ...{ focal: 3700, on: { x: 500, y: 1420 } },
    }),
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
    lens: fromFront(floor(3.35, 2.2), {
      ...{ focal: 5700, on: { x: 610, y: 1420 } },
    }),
    who: [
      {
        ...{ id: "voltkit", facing: "left", at: floor(2.8, 2.2) },
        ...{ mood: "normal", mouth: "own", box: { onHead: true, tip: 2 } },
        tail: TAILS.pleased,
        arms: strides("voltkit", 0),
      },
      pyranda(7, 3.52),
    ],
  }),
  posed(8, {
    evening: lampsOut(2),
    lens: fromFront(floor(2.75, 2.2), {
      ...{ focal: 5000, on: { x: 540, y: 1440 } },
    }),
    who: [voltkit(8, 2.35), pyranda(8, 3.15)],
  }),
  posed(9, {
    evening: lampsOut(2),
    lens: fromFront(floor(2.3, 2.2), {
      ...{ focal: 6000, on: { x: 540, y: 1480 } },
    }),
    who: [voltkit(9, 2.3)],
  }),
];
