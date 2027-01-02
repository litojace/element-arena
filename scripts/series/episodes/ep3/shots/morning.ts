/** Shots 49 to 54: the pale morning. The 8 has become a 7 while Pyranda kept
 *  watch, and Coilemur gives the box back. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { sittingLegsToUs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { mix } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { changed } from "../clips/changed";
import {
  coilTail,
  tailHolding,
  type CoilTail,
  type Stuck,
} from "../props/coil-tail";
import { blanket, HEM_LOW } from "../props/blanket";
import { foldedQuilt } from "../props/folded-quilt";
import { asWorn, hatOn } from "../props/hat-on";
import { liesFlat } from "../props/metal-things";
import { oneEyeShut } from "../props/one-eye-shut";
import type { RoofThings } from "../props/roof-things";
import { DAWN } from "../roof/night";
import { resting } from "../roof/on-ground";
import { type Thing } from "../roof/placed-art";
import { facing } from "../roof/views";
import { ASLEEP_ON_TAIL, BOX_BY_NIGHT, sleeping } from "./asleep-on-tail";
import type { RoofShot } from "./shot";

const MORNING = { night: DAWN } as const;
const Y = 0;
/** Awake at last: it kept watch all night. */
const onGuard = (look: Partial<Actor> & Pick<Actor, "at">): Actor => ({
  ...{ id: "pyranda", facing: "down", tail: TAILS.stiff, layer: 3 },
  ...look,
});
/** Who sleeps on in the row while it kept watch. */
export const IN_THE_ROW = ["mossloth", "coilemur", "voltkit"] as const;
/** They have slept so long when shot 49 begins, in seconds of their breath. */
export const SEVEN_ON = 3;
/** Where it comes up behind the box, in shot 49, and steps back from in 50. */
export const BEHIND_LID = { x: 6.5, y: 1.55 } as const;
/** Mossloth: one eye open, and only one. */
export const LEFT_EYE_SHUT = oneEyeShut({
  ...{ side: "left", aside: 12.5, up: 5.8, half: 5.8 },
});
/** Those of the row who are named, asleep, `t` seconds on. */
export const sleepsOn = (
  ready: RoofThings,
  seen: readonly Actor["id"][],
  t = 0,
) => {
  const { who, ...rest } = sleeping(ready, t);
  return { rest, sleepers: who.filter(({ id }) => seen.includes(id)) };
};
/** The place by the bricks where all have stood up. */
export const QUILT = foldedQuilt({ x: 8.35, y: -0.75, up: 0 });
/** Where each of them stands in shots 51 to 54. */
export const UP = {
  mossloth: { x: 5.15, y: Y - 0.95, up: 0 },
  voltkit: { x: 5.8, y: Y - 0.05, up: 0 },
  coilemur: { x: 7.1, y: Y, up: 0 },
  pyranda: { x: 8.05, y: Y - 0.1, up: 0 },
} as const;
/** Between Voltkit and Coilemur, before and after it is handed over. */
const BOX_BETWEEN = 6.5;
/** The blanket all four slept under lies there still, and Mossloth, the only
 *  one left, has pulled it so far over to itself, 0 to 1. */
export const itsOwnBlanket = (pulled: number): Thing => {
  const { x, y } = UP.mossloth,
    ends = mix(205, 44, pulled);
  return blanket(
    { x, y: y + 0.1, up: 0 },
    {
      ...{ from: -44, to: ends, slid: 205 - ends },
      bodies: [{ x: 0, up: 18 + 3 * pulled, wide: 25 }],
      hills: [-11, 11].map((knee) => ({
        ...{ x: knee, y: 1, wide: 9.5, high: 10, tall: 7 },
      })),
    },
  );
};
export const boxAt = (x: number, y: number) => ({
  ...{ x, y, up: 0 },
  seen: { view: { turn: -18, above: 7 } },
});

/** Out along the floor behind the box, and under Voltkit, who sleeps on it. */
export const SLEPT_ON: CoilTail = {
  spine: [
    [0, 0, 8],
    [-40, 5, 9.6],
    [-90, 5, 10],
    [-140, 5, 10],
    [-190, 5, 10],
    [-240, 5, 10],
    [-285, 4, 9.8],
    [-312, -8, 9.4],
  ],
  ...{ turns: 21, lies: 7 },
};
/** So high it bears who sits on it, in heights. */
export const TAIL_THICK = 0.085;
/** All of the metal shaken off, and nobody on it: flat on the floor. */
export const SHAKEN: CoilTail = {
  spine: [
    [0, 0, 8],
    [26, 5, 9.2],
    [52, 6, 9.8],
    [78, 6, 10],
    [102, 5, 10],
    [124, 4, 9.8],
    [140, -4, 9.4],
  ],
  ...{ turns: 9, lies: 6 },
};
/** Straight up from behind its back like an exclamation point. */
export const BOLT_UPRIGHT: CoilTail = {
  spine: [
    [0, 0, 8],
    [40, 3, 9.2],
    [68, -12, 9.8],
    [80, -46, 10],
    [81, -84, 10],
    [80, -122, 10],
    [80, -160, 10],
    [81, -196, 9.8],
    [82, -224, 9.4],
  ],
  turns: 17,
};
const coilemur = (tail: CoilTail, look: Partial<Actor>): Actor => ({
  ...{ id: "coilemur", facing: "down", without: ["tail"] },
  ...{ at: UP.coilemur, behind: [coilTail(tail)] },
  ...look,
});
export type Metal = RoofThings["metal"];
/** What the tail let go of, where it comes down behind everybody: in the air
 *  in shot 51, and on the floor from then on. In champion's heights and
 *  degrees; `lies` is how high its middle is there. */
export const LET_GO: readonly {
  thing: keyof Metal;
  x: number;
  y: number;
  /** So high it goes, in heights. */
  high: number;
  /** How it is turned as it lies, in degrees: on its lowest line, not on a
   *  corner. */
  turn: number;
  /** Its weight is so far to the right of where the tail had it. */
  aside?: number;
}[] = [
  {
    ...{ thing: "bucket", x: 7.62, y: -0.5 },
    ...{ high: 0.42, turn: liesFlat("bucket"), aside: -0.2 },
  },
  {
    ...{ thing: "umbrella", x: 7.52, y: 0.95 },
    ...{ high: 1.12, turn: liesFlat("umbrella") },
  },
  {
    ...{ thing: "spoon", x: 5.34, y: 0.6 },
    ...{ high: 0.86, turn: 84 },
  },
  {
    ...{ thing: "bell", x: 6.2, y: 0.85 },
    ...{ high: 1.12, turn: 12 },
  },
];
/** Under each of them, in cm. */
export const LET_GO_SHADOW = [40, 24] as const;
const letGo = (metal: Metal): Thing[] =>
  LET_GO.map(
    ({ thing, x, y, turn, aside }) =>
      (lens) =>
        resting(lens, metal[thing], {
          ...{
            who: thing,
            spot: { x, y },
            ...{ turn, aside },
            shadow: LET_GO_SHADOW,
          },
        }),
  );
/** What is still on the tail until it shakes, all behind it. */
export const STILL_HELD = {
  ...{ bucket: { along: 0.14, off: [0, -50], turn: 6 } },
  ...{ umbrella: { along: 0.26, off: [0, -40], turn: 20 } },
  ...{ spoon: { along: 0.36, off: [0, -20], turn: 60 } },
  ...{ bell: { along: 0.93, off: [-4, -14], turn: -12 } },
} as const satisfies Record<keyof Metal, Omit<Stuck, "art">>;
/** Where the hat ends up, beside who wore it. */
export const HAT_LIES = { spot: { x: 6.08, y: Y + 0.45 }, turn: 78 } as const;
export const hatOnFloor =
  (hat: RoofThings["hat"]): Thing =>
  (lens) =>
    resting(lens, asWorn(hat), {
      ...{ who: "hat", ...HAT_LIES, layer: 3, shadow: [40, 20] },
    });

export const MORNING_SHOTS: readonly RoofShot[] = [
  // The same picture as shot 47, and only the light and the number are others.
  {
    shot: 49,
    lens: ASLEEP_ON_TAIL.lens,
    state: MORNING,
    staged: (ready) => sleeping(ready, SEVEN_ON),
  },
  {
    shot: 50,
    lens: facing(6.26, 2.46, { y: BOX_BY_NIGHT.y, horizon: 330 }),
    state: MORNING,
    staged(ready) {
      const { rest, sleepers } = sleepsOn(ready, IN_THE_ROW);
      return {
        ...rest,
        who: [
          ...changed(sleepers, {
            mossloth: {
              without: ["eyes"],
              before: [LEFT_EYE_SHUT],
            },
          }),
          onGuard({
            ...{ at: { x: 6.97, y: 1.95, up: 0 } },
            ...{ mood: "surprised", says: "wide" },
            arms: both({ upper: 78, fore: 168 }).map((it) => ({
              ...it,
              layer: "over" as const,
            })),
          }),
        ],
      };
    },
  },
  {
    shot: 51,
    lens: facing(6.5, 4, { y: Y, horizon: 620 }),
    state: MORNING,
    staged: ({ hat, metal }) => ({
      who: [
        {
          ...{ id: "mossloth", facing: "down", leaves: true, layer: -1 },
          ...{ at: UP.mossloth, sits: 1, legs: sittingLegsToUs() },
          foot: HEM_LOW,
          ...{ mood: "gentle", gaze: "right", mouth: "shut" },
        },
        // (Everybody else is up. It sleeps on, on what it said it would not.)
        {
          ...{ id: "voltkit", facing: "down", tail: TAILS.low, layer: 2 },
          at: { ...UP.voltkit, up: TAIL_THICK },
          ...{ sits: 1, legs: sittingLegsToUs(), mouth: "shut" },
          arms: both(FRONT.lap),
          before: [hatOn(hat)],
        },
        {
          ...{ id: "coilemur", facing: "down", without: ["tail"] },
          ...{ at: UP.coilemur, mood: "gentle", mouth: "small" },
          behind: tailHolding(
            SLEPT_ON,
            (Object.keys(STILL_HELD) as (keyof Metal)[]).map((thing) => ({
              ...STILL_HELD[thing],
              art: metal[thing],
            })),
          ),
          arms: both(FRONT.hangs),
        },
        {
          ...{ id: "pyranda", facing: "left", tail: TAILS.pleased },
          ...{ at: UP.pyranda, layer: 1 },
          ...{ mood: "gentle", mouth: "shut" },
        },
      ],
      things: [itsOwnBlanket(1)],
      box: boxAt(BOX_BETWEEN, Y + 0.3),
    }),
  },
  {
    shot: 52,
    lens: facing(6.5, 2.2, { y: Y, horizon: 370 }),
    state: MORNING,
    staged: ({ hat, metal }) => ({
      who: [
        {
          ...{ id: "voltkit", facing: "right", tail: TAILS.pleased },
          ...{ at: UP.voltkit, mood: "gentle" },
          ...{ gaze: "right", mouth: "shut", layer: 2 },
          arms: [
            arm("armL", SIDE.farReaches),
            { ...arm("armR", SIDE.offers), layer: "over" },
          ],
        },
        coilemur(SHAKEN, {
          facing: "left",
          ...{ mood: "gentle", gaze: "left", says: "half", layer: 1 },
          box: { x: -39, up: 4, view: { turn: 14, above: 5 } },
          arms: [
            arm("armL", SIDE.farHolds),
            { ...arm("armR", SIDE.offers), layer: "over" },
          ],
          act: (s) => bows(s, 3),
        }),
      ],
      things: [QUILT, ...letGo(metal), hatOnFloor(hat)],
    }),
  },
  {
    shot: 53,
    lens: facing(6.5, 2.3, { y: Y, horizon: 330 }),
    state: MORNING,
    staged: ({ hat, metal }) => ({
      who: [
        {
          ...{ id: "voltkit", facing: "down", tail: TAILS.low },
          ...{ at: UP.voltkit, mood: "gentle", says: "half" },
          arms: [
            arm("armL", FRONT.hangs),
            { ...arm("armR", { upper: 78, fore: 152 }), layer: "over" },
          ],
          before: [hatOn(hat)],
          act: (s) => tilts(s, 4),
        },
        coilemur(SHAKEN, {
          ...{ facing: "left", mood: "gentle", gaze: "left", mouth: "shut" },
          arms: both(SIDE.farHangs, SIDE.hangs),
        }),
      ],
      things: [QUILT, ...letGo(metal)],
      box: boxAt(BOX_BETWEEN, Y + 0.3),
    }),
  },
  {
    shot: 54,
    lens: facing(6.55, 2.36, { y: Y, horizon: 620 }),
    state: MORNING,
    staged: ({ hat, metal }) => ({
      who: [
        // It is Voltkit that the tail answers.
        {
          ...{ id: "voltkit", facing: "down", tail: TAILS.low },
          ...{ at: UP.voltkit, mood: "gentle" },
          ...{ mouth: "shut", gaze: "right" },
          before: [hatOn(hat)],
        },
        coilemur(BOLT_UPRIGHT, {
          ...{ mood: "surprised", mouth: "open" },
          arms: both(FRONT.startled),
        }),
      ],
      things: [QUILT, ...letGo(metal)],
      box: boxAt(BOX_BETWEEN, Y + 0.3),
    }),
  },
];
