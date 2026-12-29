/** Shots 14 to 22: the last door, and who lives behind it. */
import { arm, both } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { leansBack } from "../../ep2/cast/leaning";
import { SPARED, type Actor } from "../../ep3/cast/roof-actors";
import { shadowUnder, upright } from "../../ep3/roof/placed-art";
import { DOOR } from "../lake/map";
import { bellBy } from "../lake/pieces";
import { facing } from "../lake/views";
import { holdsCord } from "../props/bell-cord";
import { looseRope } from "../props/rope-end";
import type { LakeProps } from "../props/lake-props";
import { boxStands } from "./box-stands";
import type { LakeShot } from "./shot";
import { HUGS_BAG } from "./walking";

/** Everybody before the door stands at this depth, a step nearer than it. */
export const BEFORE = DOOR.y + 0.22;
const V = { x: 12.64, y: BEFORE, up: 0 } as const;
/** Voltkit stands behind the box on the tips of its feet, its chin over the
 *  lid; the box from there, nearer to us, so lower in the picture. */
const ON_TIPTOE = 0.07;
const BEFORE_IT = { x: 16, up: -14, before: true, reachedOver: 26.5 } as const;
/** Half a box further, before Glacelle, on "STOP". */
export const SET_DOWN = { x: 13.16, y: BEFORE + 0.1, up: 0 } as const;
const DOORWAY = { x: DOOR.x, y: DOOR.y - 0.12, up: 0.16 } as const;
export const OPEN = { doorOpen: 1 } as const;

/** Both mitts over it, their fingers down its front. */
const OVER_THE_LID = both({ upper: 74, fore: 26 }, { upper: 40, fore: 14 });
/** Behind the box, seen over its lid, the near mitt on that. */
const overTheBox = (
  hat: LakeProps["hat"],
  more: Partial<Actor> = {},
): Actor => ({
  ...{ id: "voltkit", facing: "right", tail: TAILS.pleased },
  ...{ at: { ...V, up: ON_TIPTOE }, arms: OVER_THE_LID },
  ...{
    box: BEFORE_IT,
    before: [looseRope(BEFORE_IT.x), hat.right],
  },
  act: (s) => leansBack(s, 8),
  ...more,
});
/** It has no legs: it floats, a little more or less high. */
export const glacelle = (more: Partial<Actor> = {}): Actor => ({
  ...{ id: "glacelle", facing: "left", at: DOORWAY, mouth: "shut" },
  ...more,
});
const inLine = (
  { bag }: LakeProps,
  { looksDown = false } = {},
): readonly Actor[] => [
  {
    ...{ id: "mossloth", facing: "right", leaves: true, mouth: "shut" },
    at: { x: 10.74, y: BEFORE - 0.05, up: 0 },
    gaze: looksDown ? "down" : undefined,
    act: (s) => leansBack(s, looksDown ? -9 : 0),
  },
  {
    ...{ id: "pyranda", facing: "right", arms: HUGS_BAG, hugs: bag.walking },
    ...{ at: { x: 11.67, y: BEFORE, up: 0 }, tail: TAILS.stiff },
    ...{ mood: looksDown ? "ashamed" : "worried", mouth: "shut" },
    gaze: looksDown ? "down" : undefined,
    act: (s) => leansBack(s, looksDown ? -9 : 0),
  },
];
/** All of them, the door at the right. */
const ALL = facing(12.47, 4.4, { y: BEFORE, feet: 1080, down: 5 });
/** Voltkit, the box and the doorway, low enough that the dip in the mountains, a dark corner of sky, is out. */
const DOOR_FEET = { y: BEFORE, feet: 985, down: 5 };
const AT_THE_DOOR = facing(13.12, 3.06, DOOR_FEET);

const bell = bellBy(DOOR);

export const LAST_DOOR: readonly LakeShot[] = [
  {
    shot: 14,
    lens: facing(13.94, 2.4, { y: DOOR.y, feet: 1110, down: 5 }),
    staged: () => ({ who: [] }),
  },
  {
    shot: 15,
    lens: ALL,
    staged: (props) => ({
      ...{ ...OPEN, bellPulled: true, bellSwings: 5 },
      who: [
        ...inLine(props),
        glacelle(),
        overTheBox(props.hat, {
          ...{ facing: "down", gaze: "right", mouth: "open" },
          before: [looseRope(BEFORE_IT.x), props.hat.front],
          arms: [
            arm("armL", { upper: 4, fore: -34 }),
            arm("armR", { upper: 106, fore: 122 }),
          ],
          behind: [
            holdsCord("armR", {
              ...{
                x: (bell.x - V.x) * 100,
                up: (bell.up - ON_TIPTOE) * 100 - 30,
              },
            }),
          ],
          act: undefined,
        }),
      ],
    }),
  },
  {
    shot: 16,
    lens: AT_THE_DOOR,
    staged: ({ hat }) => ({
      ...OPEN,
      who: [glacelle(), overTheBox(hat, { says: "wide" })],
    }),
  },
  {
    shot: 17,
    lens: facing(DOOR.x + 0.16, 1.2, { y: DOOR.y, feet: 1330, down: 3 }),
    staged: () => ({ ...OPEN, who: [glacelle({ says: "half" })] }),
  },
  {
    shot: 18,
    lens: ALL,
    staged: (props) => ({
      ...OPEN,
      who: [
        ...inLine(props, { looksDown: true }),
        glacelle(),
        overTheBox(props.hat, {
          ...{ gaze: "down", mouth: "shut" },
          act: (s) => leansBack(s, -9),
        }),
      ],
    }),
  },
  {
    // It lifts the box a hand high,
    ...{ shot: 19, moment: "a" },
    lens: AT_THE_DOOR,
    staged: ({ hat }) => ({
      ...OPEN,
      who: [
        glacelle(),
        overTheBox(hat, {
          ...{ says: "half", tail: TAILS.counters },
          box: { ...BEFORE_IT, up: BEFORE_IT.up + 6, tip: -3, reachedOver: 32 },
          arms: both({ upper: 82, fore: 44 }, { upper: 52, fore: 34 }),
          act: (s) => leansBack(s, 14),
        }),
      ],
    }),
  },
  {
    // and bumps it down half a box further on, before Glacelle.
    shot: 19,
    lens: AT_THE_DOOR,
    staged: ({ hat }) => ({
      ...OPEN,
      who: [
        glacelle(),
        overTheBox(hat, {
          ...{ says: "wide", tail: TAILS.counters },
          arms: both({ upper: 74, fore: 100 }, { upper: 62, fore: 96 }),
          at: V,
          box: { x: (SET_DOWN.x - V.x) * 100, up: -2 },
          before: [looseRope((SET_DOWN.x - V.x) * 100), hat.right],
          act: (s) => leansBack(s, -4),
        }),
      ],
    }),
  },
  {
    shot: 20,
    lens: facing(13.12, 2.86, DOOR_FEET),
    staged: ({ hat }) => ({
      ...OPEN,
      ...boxStands(SET_DOWN),
      who: [
        {
          ...{ id: "voltkit", facing: "right", tail: TAILS.pleased },
          ...{ at: { ...V, x: 12.3 }, mouth: "shut" },
          before: [hat.right],
        },
        glacelle({
          ...{ gaze: "down", says: "half" },
          at: { x: 13.92, y: SET_DOWN.y + 0.25, up: 0.14 },
          act: (s) => leansBack(s, -10),
        }),
      ],
    }),
  },
  {
    shot: 21,
    lens: facing(13.6, 2.3, { y: BEFORE, feet: 1090, down: 5 }),
    staged: ({ iceBlock }) => {
      const at = { x: 13.88, y: BEFORE + 0.2, up: 0 },
        stands = boxStands(SET_DOWN);
      return {
        ...{ ...OPEN, ...stands },
        who: [
          glacelle({
            ...{ at: { x: 14.24, y: BEFORE + 0.05, up: 0.1 }, says: "half" },
          }),
        ],
        things: [
          ...stands.things,
          (lens) => [
            shadowUnder(lens, at, [66, 24]),
            upright(lens, iceBlock, { at, spared: SPARED }),
          ],
        ],
      };
    },
  },
  {
    shot: 22,
    lens: facing(12.675, 1.95, { y: BEFORE, feet: 1130, down: 5 }),
    staged: ({ hat }) => ({
      ...{ ...OPEN, ...boxStands(SET_DOWN) },
      who: [
        {
          ...{ id: "voltkit", facing: "right", tail: TAILS.counters },
          ...{ at: { ...V, x: 12.36 }, says: "wide", before: [hat.right] },
          arms: both({ upper: 70, fore: 92 }, { upper: 58, fore: 80 }),
          act: (s) => leansBack(s, -8),
        },
      ],
    }),
  },
];
