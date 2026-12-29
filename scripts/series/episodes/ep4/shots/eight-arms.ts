/** Shots 7 to 13: something walks with them, under the ice. */
import { arm, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { bows, leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { shapeUnder } from "../cast/ink-under-ice";
import { facing } from "../lake/views";
import type { LakeProps } from "../props/lake-props";
import type { LakeShot } from "./shot";
import { walks } from "./walking";

/** How far behind Pyranda Mossloth is, and Voltkit ahead: nobody's nose near
 *  the flame at its tail's tip. */
const ROW = { behind: 0.98, ahead: 0.84 } as const;
const PUSHING = [
  arm("armL", { upper: 58, fore: 88 }),
  arm("armR", { upper: 48, fore: 82 }),
];
/** All three on their way to the right, `x` where Pyranda is. */
const inARow = (
  { bag, hat }: LakeProps,
  x: number,
  { behind, ahead }: { behind: number; ahead: number } = ROW,
): readonly Actor[] => [
  {
    ...{ id: "mossloth", facing: "right", leaves: true },
    ...{ at: { x: x - behind, y: -0.05, up: 0 }, mouth: "shut" },
    ...walks("mossloth", 0.12),
    // It dozes as it walks.
    act: (s) => {
      s.shut(1);
      bows(s, 7);
    },
  },
  {
    ...{ id: "pyranda", facing: "right", at: { x, y: 0, up: 0 } },
    ...{ mood: "worried", gaze: "down", says: "half" },
    ...{ tail: TAILS.stiff, behind: [bag.walking] },
    ...walks("pyranda", 0.62),
    arms: [arm("armL", SIDE.farHolds), arm("armR", SIDE.ahead)],
    act: (s) => {
      leansBack(s, -7);
      bows(s, 9);
    },
  },
  {
    ...{ id: "voltkit", facing: "right" },
    at: { x: x + ahead, y: -0.02, up: 0 },
    ...{ tail: TAILS.counters, before: [hat.right] },
    ...walks("voltkit", 0.2),
    ...{ arms: PUSHING, box: { x: 47, up: 0 } },
    act: (s) => leansBack(s, -15),
  },
];

export const EIGHT_ARMS: readonly LakeShot[] = [
  {
    shot: 7,
    lens: facing(7.42, 2.5, { feet: 345, down: 15 }),
    staged: (props) => ({
      under: shapeUnder({ x: 7.5, y: 0 }),
      mirrors: 0.6,
      who: inARow(props, 7.55),
    }),
  },
  {
    shot: 8,
    lens: facing(7.72, 2.36, { feet: 1130, down: 5 }),
    staged: (props) => ({ who: inARow(props, 8.02, { ...ROW, ahead: 1.22 }) }),
  },
];
