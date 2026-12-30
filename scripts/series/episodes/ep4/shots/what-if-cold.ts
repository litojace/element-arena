/** Shots 23 to 28: frost on the box, Pyranda between them, and away it goes. */
import { both } from "../../../engine/arm-poses";
import { HIPS, type LegPose } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { HEAD_PARTS, raisedHead } from "../../ep3/props/raised-head";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import type { Place } from "../../ep2/kitchen/lens";
import type { Pt } from "../../ep3/props/ink-tube";
import { facing } from "../lake/views";
import { paintFrostBreath } from "../props/frost";
import type { LakeProps } from "../props/lake-props";
import { boxStands, frostedBox, frostOn } from "./box-stands";
import {
  ABOVE,
  BEFORE,
  blockInDoorway,
  FROM_ITS_END,
  glacelle,
  OPEN,
  PYRANDA,
  SET_DOWN,
  STEPPED_BACK,
} from "./last-door";
import type { LakeShot } from "./shot";
import { walks } from "./walking";

/** As white as the night lets it be. */
const COLD_LIGHT = { share: 1, by: [0.74, 0.88, 1.12] } as const;
export const frostBreath =
  (from: Place, to: Pt, out = 1): Thing =>
  (lens) => [
    upright(lens, paintFrostBreath(to, out), {
      at: from,
      layer: 6,
      spared: COLD_LIGHT,
    }),
  ];
/** There Pyranda sets it down in 24, and there it stands until the night, when
 *  Pyranda has fetched it (44). */
export const BAG_LEFT = {
  ...{ x: PYRANDA.x + 0.28, y: BEFORE + 0.14, up: 0 },
} as const;
/** From 25 on: Voltkit, the box, Pyranda, Glacelle, and Mossloth, who has
 *  come round behind them and sleeps on its feet. */
const ROW = { pyranda: 13.55, glacelle: 14.72, mossloth: 15.62 };
const AT_THE_BOX = { ...boxStands(SET_DOWN), ...OPEN };
const looksOn = (hat: LakeProps["hat"], more: Partial<Actor>): Actor => ({
  ...{ id: "voltkit", facing: "right", tail: TAILS.stiff, mouth: "small" },
  // (A step back from the cold: the box has room to shoot by before it.)
  at: STEPPED_BACK,
  before: [hat.right],
  ...more,
});
const beside = (more: Partial<Actor> = {}) =>
  glacelle({ at: { x: ROW.glacelle, y: BEFORE, up: 0.12 }, ...more });
const asleep = (more: Partial<Actor> = {}): Actor => ({
  ...{ id: "mossloth", facing: "right", leaves: true, mouth: "shut" },
  at: { x: ROW.mossloth, y: BEFORE - 0.5, up: 0 },
  act: (s) => s.shut(1),
  ...more,
});
/** A tail knows the ice under feet that stand on it, no other. */
const IN_THE_AIR = { edge: 0 } as const;
/** Flat on its belly, its head to the left and up, its tail along the ice; and
 *  on its way down there. (A tail turns with the body.) */
export const FLAT = {
  ...{ tilt: -78, up: -0.27, head: 62 },
  tail: { bends: [-68, -62, -46, -28, 8], ...IN_THE_AIR },
};
export const FALLS = {
  tilt: -38,
  tail: { bends: [-44, -36, -34, -20, 4], ...IN_THE_AIR },
};
/** So far before the bag the box goes by it. */
export const BY_THE_BAG = BEFORE + 0.75;
/** On all fours, feet slipping: the near leg behind it on the ice, the other
 *  kicked up. (Its own down is behind it, its own left is the ice.) */
export const SLIPS: LegPose[] = [
  {
    ...{ leg: "legR", hip: { x: 4.6, y: HIPS.up } },
    foot: { x: 12.5, y: HIPS.up + 8.6 },
    ...{ knee: 1, toes: -1, sole: -0.8, near: false },
  },
  {
    ...{ leg: "legL", hip: { x: -3, y: HIPS.up } },
    foot: { x: -5.5, y: HIPS.up + 10 },
    ...{ knee: 1, toes: -1, sole: 0.5, near: true },
  },
];

export const WHAT_IF_COLD: readonly LakeShot[] = [
  {
    shot: 23,
    lens: facing(FROM_ITS_END + 0.6, 1.2, {
      y: BEFORE,
      feet: 1000,
      down: ABOVE,
    }),
    staged: ({ iceBlock }) => ({
      ...AT_THE_BOX,
      who: [],
      things: [
        ...AT_THE_BOX.things,
        blockInDoorway(iceBlock),
        frostOn(SET_DOWN, 0.62),
        frostBreath({ x: 14.02, y: SET_DOWN.y, up: 0.62 }, [-56, 30]),
      ],
    }),
  },
  {
    shot: 24,
    lens: facing(11.73, 2.05, { y: BEFORE, feet: 1090, down: ABOVE }),
    staged: ({ bagOnIce, hat }) => ({
      ...OPEN,
      who: [
        looksOn(hat, {}),
        {
          ...{ id: "pyranda", facing: "right", tail: TAILS.stiff },
          ...{ at: PYRANDA },
          ...{ mood: "worried", mouth: "small" },
          arms: both({ upper: 40, fore: 96 }, { upper: 14, fore: 92 }),
          act: (s) => leansBack(s, -3),
        },
      ],
      things: [bagOnIce(BAG_LEFT, 3)],
    }),
  },
  {
    // (Wide enough for Glacelle, who is there from 21 to 28; Mossloth is out of
    // it to the right.)
    shot: 25,
    lens: facing(13.38, 3.46, { y: BEFORE, feet: 1100, down: ABOVE }),
    staged: ({ hat, iceBlock }) => ({
      ...AT_THE_BOX,
      who: [
        looksOn(hat, {}),
        {
          ...{ id: "pyranda", facing: "left", tail: TAILS.stiff },
          ...{ at: { x: ROW.pyranda + 0.1, y: BEFORE + 0.3, up: 0 } },
          ...{ mood: "surprised", says: "wide" },
          arms: both({ upper: 70, fore: 92 }, { upper: 82, fore: 96 }),
          act: (s) => leansBack(s, -8),
        },
        beside({ mouth: "small" }),
      ],
      things: [
        ...AT_THE_BOX.things,
        blockInDoorway(iceBlock),
        frostOn(SET_DOWN, 0.72),
      ],
    }),
  },
  {
    shot: 26,
    lens: facing(14.68, 1.16, { y: BEFORE, feet: 1130, down: ABOVE }),
    staged: () => ({
      ...OPEN,
      who: [beside({ says: "half", act: (s) => leansBack(s, 9) })],
      things: [
        frostBreath(
          { x: ROW.glacelle - 0.23, y: BEFORE + 0.05, up: 0.58 },
          [-26, 7],
        ),
      ],
    }),
  },
  {
    shot: 27,
    lens: facing(13.25, 5.75, { y: BEFORE, feet: 1060, down: ABOVE }),
    staged: ({ hat, iceBlock, bagOnIce }) => {
      const away = {
        ...{ x: 11.15, y: BY_THE_BAG, up: 0 },
        ...{ seen: { view: { turn: 38, above: ABOVE } } },
      };
      const far = frostedBox(away, 0.4);
      return {
        ...OPEN,
        ...{ box: far.box, boxInFog: 0.35 },
        things: [
          ...far.things,
          blockInDoorway(iceBlock),
          bagOnIce(BAG_LEFT, 3),
        ],
        who: [
          {
            ...looksOn(hat, { mouth: "agape", facing: "left" }),
            before: [hat.left],
          },
          {
            ...{ id: "pyranda", facing: "left", ...FALLS },
            ...{ at: { x: ROW.pyranda + 0.08, y: BEFORE + 0.3, up: 0.02 } },
            ...{ mood: "surprised", mouth: "agape" },
            arms: both({ upper: 84, fore: 104 }, { upper: 96, fore: 112 }),
          },
          beside({ mouth: "small" }),
          asleep(),
        ],
      };
    },
  },
  {
    shot: 28,
    lens: facing(14.5, 3, { y: BEFORE, feet: 1090, down: ABOVE }),
    staged: ({ iceBlock }) => ({
      ...OPEN,
      things: [blockInDoorway(iceBlock)],
      who: [
        {
          ...{ id: "pyranda", facing: "left", tilt: FLAT.tilt },
          at: { x: 13.64, y: BEFORE + 0.24, up: FLAT.up },
          ...{ mood: "worried", mouth: "open", tail: FLAT.tail },
          legs: SLIPS,
          arms: both({ upper: 96, fore: 128 }, { upper: 60, fore: 100 }),
          ...{ without: HEAD_PARTS, before: [raisedHead(FLAT.head)] },
        },
        beside(),
        asleep(walks("mossloth", 0.4)),
      ],
    }),
  },
];
