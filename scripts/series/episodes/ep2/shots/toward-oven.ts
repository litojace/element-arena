/** From Voltkit's lunge to the burning nut in the air: shots 1, 25 to 28 and
 *  30 to 36. */
import { arm, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../cast/actors";
import { CINDRAKE_WITH_THE_BOX } from "../cast/cindrake-box-poses";
import { CINDRAKE_LINES } from "../cast/cindrake-poses";
import { poseIn } from "../cast/line-pose";
import { MOSSLOTH_LINES } from "../cast/mossloth-poses";
import {
  holds,
  holdsBehind,
  holdsAtTheFire,
  noseOf,
  onlyItsArms,
  pushes,
  pushesFromBehind,
  snortsAt,
} from "../cast/push-poses";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import { VOLTKIT_LINES, WHITE } from "../cast/voltkit-poses";
import { fromFront, lookingDown, overThem, skimming } from "../clips/lenses";
import {
  CINDRAKE_DRIFTED,
  DRIFT,
  LONE_NUT,
  MOSSLOTH,
  PYRANDA_ALONE,
  VOLTKIT_FLOURED,
  floor,
  onBench,
} from "../kitchen-map";
import { drawFlourFalling } from "../kitchen/flour-burst";
import { drawSnort } from "../kitchen/snort";
import { bagStays } from "./bag-stays";
import { AT_THE_CLUE } from "./chase";
import { posed } from "./posed";
import { overFlour, pushedThings } from "./over-flour";
import { lobbedNut, PUSHED } from "./pushed";
import { SPARK } from "./spark";

const voltkit = (shot: number, at: Actor["at"]): Actor => ({
  ...{ id: "voltkit", at },
  ...poseIn(VOLTKIT_LINES, shot),
});
/** (The burst sack left it as white as Voltkit.) */
const mossloth = (shot: number, step: number, nth = 0): Actor => ({
  ...{ id: "mossloth", at: { ...MOSSLOTH[step], up: 0 }, floured: WHITE },
  ...poseIn(MOSSLOTH_LINES, shot, nth),
});
const pyranda = (shot: number, at: Actor["at"], nth = 0): Actor => ({
  ...{ id: "pyranda", at },
  ...poseIn(PYRANDA_LINES, shot, nth),
});
/** Where the box caught, from the spark until it is shoved again, and Cindrake
 *  behind it. */
export const BOX_HALTS = PUSHED[27],
  AT_THE_HALT = BOX_HALTS + 0.51;

/** The nut at the top of its way, right before the lens. */
export const IN_THE_AIR = 0.5;
export const TOWARD_OVEN = [
  ...SPARK,
  posed(1, {
    ...overFlour({ box: PUSHED[33] }),
    // (The picture's edge is where its arms begin: nothing says whose.)
    lens: fromFront(onBench(PUSHED[33]), {
      ...{ focal: 5000, aside: 1.4, on: { x: 852, y: 1220 } },
    }),
    things: (ready) => pushedThings(ready, PUSHED[33]),
    who: [onlyItsArms(PUSHED[33]), holdsAtTheFire(PUSHED[33])],
  }),
  posed(24, {
    lens: fromFront(onBench(1.98), {
      ...{ focal: 4100, on: { x: 540, y: 1130 } },
    }),
    who: [
      {
        ...{ id: "cindrake", at: onBench(1.75) },
        ...poseIn(CINDRAKE_WITH_THE_BOX, 24),
      },
      { ...mossloth(22, 0), floured: undefined },
      {
        ...{ id: "voltkit", facing: "left", at: floor(2.72, 2.05) },
        ...{
          mood: "surprised",
          whenQuiet: "eek",
          mouth: "agape",
          tail: TAILS.stiff,
        },
        arms: [arm("armL", { upper: 78, fore: 88 }), arm("armR", SIDE.hangs)],
      },
    ],
  }),
  posed(25, {
    lens: skimming(floor(1.5, 2.1), { focal: 3020, on: { x: 540, y: 1320 } }),
    who: [
      voltkit(25, floor(2.05, 2.1)),
      {
        ...{ id: "cindrake", at: onBench(1.28) },
        ...poseIn(CINDRAKE_WITH_THE_BOX, 24),
      },
      { ...mossloth(22, 0), floured: undefined },
    ],
  }),
  posed(25.5, {
    lens: skimming(onBench(0.5), { focal: 5100, on: { x: 455, y: 1330 } }),
    who: [
      {
        ...{ id: "cindrake", at: onBench(0.92) },
        ...poseIn(CINDRAKE_WITH_THE_BOX, 25.5),
      },
    ],
  }),
  posed(26, {
    lens: lookingDown(floor(3.05, 2.2), {
      focal: 2300,
      on: { x: 540, y: 1080 },
    }),
    things: (ready) => [...bagStays(ready), ready.nut({ ...LONE_NUT, up: 0 })],
    who: [
      pyranda(26, floor(3.6, 2.35)),
      { ...mossloth(22, 0), mood: "normal", floured: undefined },
    ],
  }),
  posed(28, {
    lens: AT_THE_CLUE,
    things: (ready) => [...bagStays(ready), ready.nut({ ...LONE_NUT, up: 0 })],
    who: [
      { ...mossloth(22, 0), mood: "normal", mouth: "shut" },
      {
        ...{ id: "voltkit", at: { ...VOLTKIT_FLOURED, up: 0 }, inWhite: 1 },
        ...poseIn(VOLTKIT_LINES, 29),
      },
    ],
  }),
  posed(29.5, {
    ...overFlour(),
    lens: skimming(floor(0.36, CINDRAKE_DRIFTED.y), {
      ...{ focal: 3300, up: 0.5, on: { x: 522, y: 1270 } },
    }),
    things: ({ box, drift }) => [
      box(9, onBench(BOX_HALTS)),
      drift(floor(DRIFT.x, DRIFT.y)),
    ],
    who: [
      {
        ...{ id: "cindrake", at: { ...CINDRAKE_DRIFTED, up: 0 } },
        ...poseIn(CINDRAKE_LINES, 29.5, 1),
      },
    ],
  }),
  posed(30, {
    ...overFlour({ box: BOX_HALTS }),
    lens: fromFront(onBench(0.1), {
      focal: 5600,
      aside: 2.4,
      on: { x: 560, y: 1280 },
    }),
    who: [pushes(BOX_HALTS)],
  }),
  posed(31, {
    ...overFlour({ box: PUSHED[31] }),
    lens: fromFront(onBench(PUSHED[31] + 0.05), {
      ...{ focal: 4000, on: { x: 540, y: 1220 } },
    }),
    things: (ready) => pushedThings(ready, PUSHED[31]),
    who: [pushes(PUSHED[31], 1, true), holds(PUSHED[31])],
    over: (c) => drawFlourFalling(c, 0.4, 0.5),
  }),
  posed(32, {
    ...overFlour(),
    lens: fromFront(floor(MOSSLOTH[1].x + 0.12, 1.72), {
      focal: 7600,
      on: { x: 540, y: 1440 },
    }),
    things: bagStays,
    who: [mossloth(32, 1, 1)],
  }),
  posed(33, {
    ...overFlour({ box: PUSHED[33] }),
    lens: fromFront(onBench(PUSHED[33]), {
      ...{ focal: 4900, aside: 1.4, on: { x: 590, y: 1220 } },
    }),
    things: (ready) => pushedThings(ready, PUSHED[33]),
    who: [snortsAt(PUSHED[33]), holdsAtTheFire(PUSHED[33])],
    over: (c, _, __, { lens }) =>
      drawSnort(c, lens, 0.15, { nose: noseOf(PUSHED[33]), way: -1 }),
  }),
  posed(34, {
    ...overFlour(),
    lens: lookingDown(floor(MOSSLOTH[2].x - 0.12, 1.72), {
      focal: 5200,
      on: { x: 540, y: 1560 },
    }),
    things: bagStays,
    who: [mossloth(34, 2)],
  }),
  posed(35, {
    ...overFlour(),
    lens: lookingDown(floor(PYRANDA_ALONE.x, PYRANDA_ALONE.y), {
      focal: 3500,
      on: { x: 540, y: 1300 },
    }),
    who: [pyranda(35, { ...PYRANDA_ALONE, up: 0 })],
  }),
  posed(36, {
    ...overFlour({ box: PUSHED[33] }),
    lens: overThem(onBench(PUSHED[33] + 0.2), {
      ...{ focal: 3000, on: { x: 610, y: 1170 } },
    }),
    things: ({ box, burningNut }) => [
      box(9, onBench(PUSHED[33])),
      burningNut(...lobbedNut(IN_THE_AIR)),
    ],
    who: [holdsBehind(PUSHED[33]), pushesFromBehind(PUSHED[33])],
  }),
];
