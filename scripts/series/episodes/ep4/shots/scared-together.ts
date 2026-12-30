/** Shots 44 to 51: Pyranda talks to the box in the dark, and it answers. */
import { both } from "../../../engine/arm-poses";
import { bows, leansBack } from "../../ep2/cast/leaning";
import type { KnockedPlank } from "../../../props/box-knocked-plank";
import { SPARED, type Actor } from "../../ep3/cast/roof-actors";
import { shadowUnder, upright, type Thing } from "../../ep3/roof/placed-art";
import { facing } from "../lake/views";
import type { Clearing } from "../lake/ground";
import { hatLies } from "../props/bobble-hat";
import { crackFrom, wetRim } from "../props/clear-window";
import type { LakeProps } from "../props/lake-props";
import { milkIce } from "../props/milk-ice";
import { reedsOnIce } from "../props/race-finds";
import { boxStands, frostOn } from "./box-stands";
import { ABOVE, glacelle } from "./last-door";
import type { LakeShot } from "./shot";
import { dozes, HERE, leaning, leaningSunk, MIDDLE } from "./stopped-trying";

/** Camera A of the block-out: from low at the box's front right corner, so that
 *  the plank, the 7 and Pyranda's face are in one picture. */
export const CORNER = { above: ABOVE, turn: 40 } as const;
export const CAMERA_A = facing(25.93, 2.64, {
  y: MIDDLE.y,
  feet: 1150,
  down: ABOVE,
});
/** At the box's left end. */
export const P = { x: MIDDLE.x - 0.66, y: MIDDLE.y, up: 0 } as const;
/** Its tail lies out on its free side; the flame stands at the end of it. */
export const NIGHT_LIGHT = { bends: [-22, -6, 0, 10, 72] } as const;
/** Beside that flame: what nobody looks at. */
const BY_THE_FLAME = { x: P.x - 1.08, y: P.y - 0.12, up: 0 } as const;
/** Its chestnuts, there till the morning. */
export const BAG = { x: P.x - 1.5, y: P.y - 0.3, up: 0 } as const;
/** Beside it lie the reeds that Voltkit has pulled out of its ears. */
export const REEDS_LIE = reedsOnIce({
  ...BAG,
  x: BAG.x + 0.1,
  y: BAG.y + 0.3,
});
const MILK = { x: MIDDLE.x + 0.1, y: MIDDLE.y, wide: 4.4, deep: 3.2 };
/** Of the flowers on the planks this much is left by now. */
const MELTS = 0.13;

interface Set {
  above?: number;
  turn?: number;
  plank?: KnockedPlank;
  frost?: number;
  /** The white ice has turned clear there. */
  melted?: Clearing;
  /** One corner has sunk: degrees, clockwise. */
  sunk?: number;
  /** How far from the box's middle somebody stands at its end. */
  off?: number;
}
const setOf = (
  { iceBlock, bagOnIce }: Pick<LakeProps, "iceBlock" | "bagOnIce">,
  { above = ABOVE, turn = 0, plank, frost = MELTS, melted, sunk = 0 }: Set = {},
) => {
  const at = { ...HERE, tilt: sunk, seen: { view: { above, turn }, plank } },
    { box, things } = boxStands(at);
  return {
    ...{ box, melted },
    things: [
      ...things,
      milkIce({ ...MILK, melted }),
      ...(frost ? [frostOn(at, frost)] : []),
      bagOnIce(BAG),
      REEDS_LIE,
      ((lens) => [
        shadowUnder(lens, BY_THE_FLAME, [66, 24]),
        upright(lens, iceBlock, { at: BY_THE_FLAME, spared: SPARED }),
      ]) satisfies Thing,
    ],
  };
};
/** Asleep with its back against the right end. */
const mossloth = (more: Partial<Actor> = {}) =>
  leaning({ act: dozes(1), ...more });
/** Asleep behind the box: its head and its ears look over the lid. */
export const voltkitAsleep = (more: Partial<Actor> = {}): Actor => ({
  ...{ id: "voltkit", facing: "right", sits: 1, mouth: "shut" },
  without: ["tail", "wings"],
  at: { x: MIDDLE.x + 0.02, y: MIDDLE.y - 0.66, up: -0.03 },
  act: (s) => {
    s.shut(1);
    bows(s, 8);
  },
  ...more,
});
const sits = (more: Partial<Actor> = {}): Actor => ({
  ...{ id: "pyranda", facing: "right", sits: 1, at: P, tail: NIGHT_LIGHT },
  ...{ mood: "worried", mouth: "shut" },
  arms: both({ upper: 14, fore: 74 }, { upper: 18, fore: 68 }),
  ...more,
});
const MITTS_ON_THE_LID = both(
  { upper: 100, fore: 104 },
  { upper: 92, fore: 98 },
);
/** On its feet at the box's left end: the box is on its sheet, before its body
 *  and under its mitts. */
const AT_ITS_END = 0.62;
/** So far from it that, seen from the corner, all of the notice shows. */
export const AT_ITS_CORNER = 0.75;
const stands = (
  { above = ABOVE, turn = 0, plank, sunk = 0, off = AT_ITS_END }: Set,
  more: Partial<Actor> = {},
): Actor => ({
  ...sits(),
  ...{ sits: 0, arms: MITTS_ON_THE_LID },
  at: { x: MIDDLE.x - off, y: MIDDLE.y, up: 0 },
  box: {
    ...{ x: off * 100, up: 4, view: { above, turn }, plank },
    ...{ tip: sunk, standsOn: "left" },
  },
  act: (s) => leansBack(s, -4),
  ...more,
});
/** The rest of that set: the box is in its mitts. */
const setOfStanding = (...it: Parameters<typeof setOf>) => ({
  ...setOf(...it),
  box: undefined,
});
/** On the back half of the lid, over nothing that is written on the box. */
export const HAT_AT = {
  x: MIDDLE.x + 0.09,
  y: MIDDLE.y - 0.12,
  up: 0.47,
} as const;
/** Clear ice from the flame to under the box. */
export const WINDOW = {
  x: MIDDLE.x - 0.35,
  y: MIDDLE.y + 0.1,
  rx: 1.15,
  ry: 0.8,
};
const CRACK = { x: MIDDLE.x + 0.26, y: MIDDLE.y + 0.5 };

const KNOCKED: KnockedPlank = { side: "right", out: 1 };
/** Shots 49 and 50, from high enough to see the ice clear. */
const onTheWindow = (
  props: LakeProps,
  { sunk = 0, healed = 0, glows = 1 },
): ReturnType<LakeShot["staged"]> => {
  const seen = { above: 14, frost: 0, melted: WINDOW, sunk },
    { things, ...set } = setOfStanding(props, seen);
  return {
    ...set,
    who: [
      voltkitAsleep(),
      stands(seen, {
        ...{ mood: "worried", mouth: "eek", without: ["flame"], glows },
        act: (s) => leansBack(s, -13),
      }),
      mossloth(),
    ],
    things: [
      ...things,
      wetRim(WINDOW),
      crackFrom(CRACK, { long: 1.7, healed }),
      hatLies(props.bobbleHat)(
        { ...HAT_AT, up: HAT_AT.up + 0.03 },
        { turn: sunk },
      ),
    ],
  };
};

export const SCARED_TOGETHER: readonly LakeShot[] = [
  {
    // Very wide: a black lake full of stars, one small orange light.
    shot: 44,
    lens: facing(25.6, 7.2, { y: MIDDLE.y, feet: 1160, down: 3 }),
    staged: (props) => ({
      ...setOf(props, { above: 3 }),
      who: [voltkitAsleep(), sits(), mossloth()],
    }),
  },
  {
    shot: 45,
    lens: facing(25.38, 3.44, { y: MIDDLE.y, feet: 1120, down: ABOVE }),
    staged: (props) => ({
      ...setOf(props),
      who: [
        voltkitAsleep(),
        sits({ says: "half", act: (s) => bows(s, 4) }),
        mossloth(),
      ],
    }),
  },
  {
    // It glances down, then asks.
    shot: 46,
    lens: facing(25.83, 2.4, { y: MIDDLE.y, feet: 1160, down: ABOVE }),
    staged: (props) => ({
      ...setOf(props),
      who: [
        voltkitAsleep(),
        sits({ says: "round", gaze: "down", act: (s) => bows(s, -3) }),
        mossloth(),
      ],
    }),
  },
  {
    // The knock, and Pyranda on its feet.
    shot: 47,
    lens: CAMERA_A,
    staged: (props) => {
      // (From the corner: from the front the plank is behind the moss.)
      const set = { ...CORNER, plank: KNOCKED, off: AT_ITS_CORNER };
      return {
        ...setOfStanding(props, set),
        who: [
          voltkitAsleep(),
          stands(set, {
            says: "half",
            act: (s) => {
              leansBack(s, -4);
              bows(s, -7);
            },
          }),
          // (A little off the corner: the plank is to be seen.)
          mossloth({ at: { x: MIDDLE.x + 0.62, y: MIDDLE.y - 0.14, up: 0 } }),
        ],
      };
    },
  },
  {
    shot: 48,
    lens: facing(25.83, 2.4, { y: MIDDLE.y, feet: 1160, down: ABOVE }),
    staged: (props) => {
      const { things, ...set } = setOfStanding(props, { frost: 0 });
      return {
        ...set,
        who: [
          voltkitAsleep(),
          stands({}, { mood: "gentle", mouth: "shut", without: ["flame"] }),
          mossloth(),
        ],
        things: [...things, hatLies(props.bobbleHat)(HAT_AT)],
      };
    },
  },
  {
    // Its cheek on the lid's edge; the ice clears, cracks, and a corner sinks.
    shot: 49,
    lens: facing(25.4, 3.44, { y: MIDDLE.y, feet: 1080, down: 14 }),
    staged: (props) => onTheWindow(props, { sunk: 5, glows: 1.6 }),
  },
  {
    // The crack closes like a zipper.
    shot: 50,
    lens: facing(25.86, 2.44, { y: MIDDLE.y, feet: 1060, down: 14 }),
    staged: (props) => onTheWindow(props, { healed: 0.6, glows: 1.4 }),
  },
  {
    // Glacelle never left; Mossloth sinks forward behind them.
    shot: 51,
    lens: facing(25.86, 2.8, { y: MIDDLE.y, feet: 1140, down: ABOVE }),
    staged: (props) => {
      const set = setOf(props, { frost: 0, melted: WINDOW });
      return {
        ...set,
        who: [
          voltkitAsleep({
            at: { x: MIDDLE.x + 0.02, y: MIDDLE.y - 0.42, up: -0.12 },
          }),
          glacelle({
            ...{ facing: "left", says: "half", gaze: "down" },
            at: { x: MIDDLE.x - 0.12, y: MIDDLE.y - 0.75, up: 1.2 },
          }),
          sits({ mood: "gentle", without: ["flame"], gaze: "up" }),
          // (Halfway down: it slides all through the shot.)
          leaningSunk(0.5),
        ],
        things: [
          ...set.things,
          wetRim(WINDOW),
          hatLies(props.bobbleHat)(HAT_AT),
        ],
      };
    },
  },
];
