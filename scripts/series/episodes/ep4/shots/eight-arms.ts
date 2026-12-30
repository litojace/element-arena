/** Shots 7 to 13: something walks with them, under the ice. */
import { arm, both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { armsUnder, shapeUnder } from "../cast/ink-under-ice";
import { HOLE } from "../lake/map";
import { facing } from "../lake/views";
import { looseRope } from "../props/rope-end";
import type { LakeProps } from "../props/lake-props";
import type { LakeShot } from "./shot";
import { boxStands } from "./box-stands";
import { ALONE, EARS_LOW, MIRROR, seesEightArms } from "./mirror";
import { HUGS_BAG, RUNS, RUNS_UP, walks } from "./walking";

/** How far behind Pyranda Mossloth is, and Voltkit ahead: nobody's nose near
 *  the flame at its tail's tip. */
const ROW = { behind: 0.98, ahead: 0.84 } as const;
const PUSHING = [
  arm("armL", { upper: 58, fore: 88 }),
  arm("armR", { upper: 48, fore: 82 }),
];
/** Voltkit at the box's left end, `x` where it is, on its way to the right. */
const pushes = (hat: LakeProps["hat"], x: number, k = 0.2): Actor => ({
  ...{ id: "voltkit", facing: "right" },
  at: { x, y: -0.02, up: 0 },
  ...{ tail: TAILS.counters, before: [looseRope(47), hat.right] },
  ...walks("voltkit", k),
  ...{ arms: PUSHING, box: { x: 47, up: 0 } },
  act: (s) => leansBack(s, -15),
});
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
    ...{ mood: "ashamed", gaze: "down", mouth: "small" },
    ...{ tail: TAILS.stiff, hugs: bag.walking },
    ...walks("pyranda", 0.62),
    arms: HUGS_BAG,
    act: (s) => leansBack(s, -7),
  },
  pushes(hat, x + ahead),
];

export const EIGHT_ARMS: readonly LakeShot[] = [
  {
    // Whole heads over the ice, faces in it, and it is larger than all of them.
    shot: 7,
    lens: facing(7.8, 3.3, { feet: 660, down: 15 }),
    staged: (props) => ({
      under: shapeUnder({ x: 7.62, y: 0 }),
      ...{ who: inARow(props, 7.55), mirrors: 0.6 },
    }),
  },
  {
    shot: 8,
    lens: facing(7.4, 2.5, { feet: 1130, down: 5 }),
    staged: (props) => ({
      who: inARow(props, 7.8, { behind: 1.2, ahead: 1.5 }),
    }),
  },
  {
    shot: 9,
    lens: facing(9.64, 2.1, { feet: 1010, down: 5 }),
    staged: ({ hat }) => ({
      who: [{ ...pushes(hat, 9.4, 0.7), says: "wide" }],
    }),
  },
  {
    // The cold open's camera, and all it saw,
    shot: 10,
    lens: MIRROR,
    staged: (props) => ({
      under: armsUnder(ALONE),
      who: [seesEightArms(props)],
    }),
  },
  {
    // then the mitt goes down, and one by one the arms close.
    ...{ shot: 10, moment: "b" },
    lens: MIRROR,
    staged: (props) => ({
      under: armsUnder(ALONE, [1, 0.9, 0.55, 0.2, 0, 0, 0, 0]),
      who: [seesEightArms(props, { mittUp: false })],
    }),
  },
  {
    shot: 11,
    lens: facing(ALONE.x + 0.1, 1.72, { feet: 1150, down: 5 }),
    staged: ({ bag }) => ({
      who: [
        {
          ...{ id: "mossloth", facing: "right", leaves: true, mouth: "shut" },
          at: { x: ALONE.x + 0.68, y: -2.6, up: 0 },
          ...walks("mossloth", 0.4),
          act: (s) => s.shut(1),
        },
        {
          ...{ id: "pyranda", facing: "down", at: ALONE, hugs: bag.front },
          ...{ mood: "worried", gaze: "right", says: "half" },
          ...{ turned: EARS_LOW, tail: TAILS.stiff },
          // The bag under the same arm as in shot 10; the other mitt goes to
          // its chest.
          arms: [arm("armL", FRONT.nut), arm("armR", { upper: 46, fore: 8 })],
        },
      ],
    }),
  },
  {
    shot: 12,
    lens: facing(9.63, 2.3, { feet: 900, down: 8 }),
    staged: ({ hat }) => ({
      ...boxStands({ x: 10.3, y: 0, up: 0 }),
      who: [
        {
          ...{ id: "mossloth", facing: "right", leaves: true, mouth: "shut" },
          at: { x: 10.45, y: -1.3, up: 0 },
          ...walks("mossloth", 0.12),
          act: (s) => s.shut(1),
        },
        {
          ...{ id: "voltkit", facing: "down", at: { x: 9.37, y: 0, up: 0 } },
          ...{ mouth: "shut", tail: TAILS.pleased, before: [hat.front] },
          arms: both(FRONT.shrugs),
          act: (s) => tilts(s, 7),
        },
      ],
    }),
  },
  {
    // It runs from where its eight arms closed.
    shot: 13,
    lens: facing(7, 3.8, { y: HOLE.y, feet: 1090, down: 12 }),
    staged: ({ bag }) => ({
      who: [
        {
          ...{ id: "pyranda", facing: "right", hugs: bag.walking },
          ...{ mood: "worried", tail: TAILS.streams, mouth: "small" },
          ...RUNS,
          ...{
            arms: HUGS_BAG,
            at: { ...ALONE, x: ALONE.x + 0.1, up: RUNS_UP },
          },
          act: (s) => leansBack(s, -12),
        },
      ],
    }),
  },
];
