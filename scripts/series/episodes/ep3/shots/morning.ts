/** Shots 48 to 54: the pale morning. The 8 has become a 7 while Pyranda kept
 *  watch, and Coilemur gives the box back. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { sittingLegsToUs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { bows, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { changed } from "../clips/changed";
import { coilTail, type CoilTail } from "../props/coil-tail";
import { foldedQuilt } from "../props/folded-quilt";
import { asWorn, hatOn } from "../props/hat-on";
import { oneEyeShut } from "../props/one-eye-shut";
import type { RoofThings } from "../props/roof-things";
import { DAWN } from "../roof/night";
import { resting } from "../roof/on-ground";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";
import { facing } from "../roof/views";
import { sleeping } from "./asleep-on-tail";
import type { RoofShot } from "./shot";

const MORNING = { night: DAWN } as const;
const Y = 0;
/** They sleep on where the night left them. */
const asleep = (ready: RoofThings) => sleeping(ready);
const BOX_PLACE = { x: 5.66, y: 1.55 } as const;
/** Awake at last: it kept watch all night. */
const onGuard = (look: Partial<Actor> & Pick<Actor, "at">): Actor => ({
  ...{ id: "pyranda", facing: "down", tail: TAILS.stiff, layer: 3 },
  ...look,
});
/** Who sleeps on in the row while it kept watch. */
export const IN_THE_ROW = ["mossloth", "coilemur", "voltkit"] as const;
/** Where it comes up behind the box, in shot 49, and steps back from in 50. */
export const BEHIND_LID = { x: 5.9, y: 1.2 } as const;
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
const UP = {
  mossloth: { x: 5, y: Y - 1.1, up: 0 },
  voltkit: { x: 5.85, y: Y - 0.05, up: 0 },
  coilemur: { x: 7.1, y: Y, up: 0 },
  pyranda: { x: 8.02, y: Y - 0.1, up: 0 },
} as const;
/** Between Voltkit and Coilemur, before and after it is handed over. */
const BOX_BETWEEN = 6.45;
export const boxAt = (x: number, y: number) => ({
  ...{ x, y, up: 0 },
  seen: { view: { turn: -18, above: 7 } },
});

/** At rest again, all of the metal shaken off. */
export const SHAKEN: CoilTail = {
  spine: [
    [0, 0, 8],
    [20, 6, 9.2],
    [42, 0, 9.8],
    [58, -16, 10],
    [78, -20, 10],
    [94, -8, 9.8],
    [106, -20, 9.4],
  ],
  turns: 8,
};
/** Straight up from behind its back in a soft S, its end curled over. */
export const BOLT_UPRIGHT: CoilTail = {
  spine: [
    [0, 0, 8],
    [40, 2, 9.2],
    [70, -10, 9.8],
    [84, -40, 10],
    [78, -74, 10],
    [68, -106, 10],
    [76, -138, 10],
    [100, -148, 9.8],
    [114, -124, 9.6],
  ],
  turns: 15,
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
  falls: { up: number; turn: number };
  lies: { turn: number };
}[] = [
  {
    ...{ thing: "bucket", x: 7.62, y: -0.5 },
    ...{ falls: { up: 0.42, turn: 28 }, lies: { turn: 97 } },
  },
  {
    ...{ thing: "umbrella", x: 7.3, y: -0.6 },
    ...{ falls: { up: 1.12, turn: -38 }, lies: { turn: -84 } },
  },
  {
    ...{ thing: "spoon", x: 7.72, y: -0.4 },
    ...{ falls: { up: 0.86, turn: 52 }, lies: { turn: 84 } },
  },
  {
    ...{ thing: "bell", x: 6.72, y: -0.5 },
    ...{ falls: { up: 1.12, turn: -20 }, lies: { turn: 12 } },
  },
];
/** Under each of them, in cm. */
export const LET_GO_SHADOW = [40, 24] as const;
const letGo = (metal: Metal, now: "falls" | "lies"): Thing[] =>
  LET_GO.map(({ thing, x, y, falls, lies }) => (lens) => {
    const { [thing]: art } = metal,
      spot = { x, y };
    if (now === "lies")
      return resting(lens, art, {
        ...{ who: thing, spot, turn: lies.turn, shadow: LET_GO_SHADOW },
      });
    const at = { ...spot, up: falls.up };
    return [
      shadowUnder(lens, at, LET_GO_SHADOW),
      upright(lens, art, { at, turn: falls.turn }),
    ];
  });
/** Where it fell as all jumped up, until Voltkit bends for it. */
export const hatOnFloor =
  (hat: RoofThings["hat"]): Thing =>
  (lens) =>
    resting(lens, asWorn(hat), {
      ...{ who: "hat", spot: { x: 6.1, y: Y + 0.45 } },
      ...{ turn: 78, layer: 3, shadow: [40, 20] },
    });

export const MORNING_SHOTS: readonly RoofShot[] = [
  {
    shot: 48,
    lens: facing(4.95, 5, { y: 0, horizon: 760 }),
    state: { night: { ...DAWN, rows: [1, 1, 0.55, 0.15, 0] } },
    staged: asleep,
  },
  {
    shot: 49,
    lens: facing(5.9, 1.6, { y: BOX_PLACE.y, horizon: 110 }),
    state: MORNING,
    staged(ready) {
      const { rest, sleepers } = sleepsOn(ready, IN_THE_ROW);
      return {
        ...rest,
        who: [
          ...sleepers,
          // Its eyes come up behind the lid.
          onGuard({
            ...{ at: { x: BEHIND_LID.x, y: BEHIND_LID.y, up: 0.02 }, sits: 1 },
            ...{ mood: "worried", gaze: "down", mouth: "small" },
          }),
        ],
      };
    },
  },
  {
    shot: 50,
    lens: facing(5.98, 2.1, { y: BOX_PLACE.y, horizon: 330 }),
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
            ...{ at: { x: 6.46, y: 1.6, up: 0 } },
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
    lens: facing(6.65, 4.3, { y: Y, horizon: 700 }),
    state: MORNING,
    staged: ({ hat, metal }) => ({
      who: [
        // Behind the box, as "...Long blink." left it.
        {
          ...{ id: "mossloth", facing: "down", leaves: true, layer: -1 },
          ...{ at: UP.mossloth, sits: 1 },
          ...{ legs: sittingLegsToUs(), without: ["eyes"], mouth: "shut" },
          before: [LEFT_EYE_SHUT],
        },
        {
          ...{ id: "voltkit", facing: "right", tail: TAILS.pleased },
          ...{ at: UP.voltkit, mood: "happy" },
          arms: both(SIDE.farHangs, SIDE.hangs),
        },
        coilemur(SHAKEN, {
          ...{ mood: "happy", mouth: "open", arms: both(FRONT.shows) },
          act: (s) => tilts(s, -6),
        }),
        {
          ...{ id: "pyranda", facing: "left", tail: TAILS.pleased },
          ...{ at: UP.pyranda, layer: 1 },
          ...{ mood: "gentle", mouth: "shut" },
        },
      ],
      things: [QUILT, ...letGo(metal, "falls"), hatOnFloor(hat)],
      box: boxAt(BOX_BETWEEN, Y + 0.1),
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
      things: [QUILT, ...letGo(metal, "lies"), hatOnFloor(hat)],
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
      things: [QUILT, ...letGo(metal, "lies")],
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
      things: [QUILT, ...letGo(metal, "lies")],
      box: boxAt(BOX_BETWEEN, Y + 0.3),
    }),
  },
];
