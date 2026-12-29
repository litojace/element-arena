/** From Voltkit's lunge to the burning nut in the air: shots 1, 25 to 28 and
 *  30 to 36. */
import { bolt } from "../../../props/skills";
import type { Ready } from "../clips/clip";
import type { Actor } from "../cast/actors";
import { CINDRAKE_WITH_THE_BOX } from "../cast/cindrake-box-poses";
import { CINDRAKE_LINES } from "../cast/cindrake-poses";
import { poseIn } from "../cast/line-pose";
import { MOSSLOTH_LINES } from "../cast/mossloth-poses";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import { VOLTKIT_LINES, WHITE } from "../cast/voltkit-poses";
import { alongBench, fromFront, lookingDown, skimming } from "../clips/lenses";
import {
  BOX_SLIDES,
  LONE_NUT,
  MOSSLOTH,
  PYRANDA_ALONE,
  SACK,
  VOLTKIT_FLOURED,
  floor,
  onBench,
} from "../kitchen-map";
import { lands } from "../kitchen/lens";
import { drawFlourFalling } from "../kitchen/flour-burst";
import { bagStays } from "./bag-stays";
import { AT_THE_CLUE } from "./chase";
import { posed } from "./posed";
import { overFlour } from "./over-flour";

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
/** Where Cindrake is stopped, and the box before it: it stands there from the
 *  spark until it is shoved. */
export const AT_THE_HALT = BOX_SLIDES.x + 0.75,
  BOX_HALTS = AT_THE_HALT - 0.51;
/** On the box's back end, heels plowing. */
const holdsOn = (x: number, shot = 31) => voltkit(shot, onBench(x, 1));

/** Its heels behind it, and the flour they throw up: units a second. */
export const plowedUp = ({ wake }: Pick<Ready, "wake">, x: number, t = 0.4) =>
  wake(onBench(x + 0.12, 1.12), t, 1.6);

/** Where the bolt leaves the paws, and the sack that takes it: over whoever
 *  ducks between them. */
export const DARTS = { from: { x: 0.95, y: 1.9, up: 0.33 }, at: SACK } as const;
export const darts = (t: number) => ({
  x: DARTS.from.x + (DARTS.at.x - DARTS.from.x) * t,
  y: DARTS.from.y + (DARTS.at.y - DARTS.from.y) * t,
  up: DARTS.from.up + 3.2 * t - 2.6 * t ** 2,
});
/** The last of the bench before the fire: the box, and Voltkit nearer us beside
 *  it, so that from the door both are seen. */
export const BY_THE_OVEN = {
  ...{ box: -2.35, voltkit: onBench(-1.6, 1.46) },
} as const;
/** Voltkit, a moment before. */
export const SLIPS_ON = -1.85;
/** The nut at the top of its way, right before the lens. */
export const IN_THE_AIR = { x: 8.6, y: 1.7, up: 2.05 } as const;
const atTheSack = {
  lens: skimming(floor(0.16, 1.9), { focal: 2420, on: { x: 540, y: 1280 } }),
  // (Nobody holds it now: it is where it was let go.)
  things: ({ box }: Ready) => [box(9, onBench(BOX_HALTS))],
  who: [
    voltkit(27, floor(1.24, 1.95)),
    {
      ...{ id: "cindrake", at: onBench(AT_THE_HALT) },
      ...poseIn(CINDRAKE_LINES, 27),
    },
  ] satisfies Actor[],
};

export const TOWARD_OVEN = [
  posed(1, {
    ...overFlour({ tracks: [-1.95, 1.4] }),
    lens: skimming(onBench(-2.35, 1), {
      focal: 3900,
      aside: 3.4,
      on: { x: 650, y: 1230 },
    }),
    who: [holdsOn(-2.05)],
    things: (ready) => [plowedUp(ready, -2.05)],
  }),
  posed(25, {
    lens: skimming(floor(0.95, 2.1), { focal: 3020, on: { x: 540, y: 1320 } }),
    who: [
      voltkit(25, floor(1.5, 2.1)),
      {
        ...{ id: "cindrake", at: onBench(0.75) },
        ...poseIn(CINDRAKE_WITH_THE_BOX, 24),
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
      pyranda(26, floor(3.78, 2.35)),
      { ...mossloth(22, 0), mood: "normal", floured: undefined },
    ],
  }),
  posed(27, {
    ...atTheSack,
    over(c, _, __, { lens }) {
      // (Two smaller ones after it: which way it goes.)
      for (const [k, size, seen] of [
        [0.66, 7, 1],
        [0.5, 4, 0.75],
        [0.36, 2.6, 0.5],
      ] as const) {
        const { x, y } = lands(lens, darts(k));
        bolt(c, x, y, size, 1.25, seen);
      }
    },
  }),
  posed(28, {
    lens: AT_THE_CLUE,
    who: [
      {
        ...{ id: "voltkit", at: { ...VOLTKIT_FLOURED, up: 0 }, inWhite: 1 },
        ...poseIn(VOLTKIT_LINES, 29),
      },
    ],
  }),
  posed(30, {
    ...overFlour(),
    lens: fromFront(onBench(0.1), {
      focal: 5600,
      aside: 2.4,
      on: { x: 560, y: 1280 },
    }),
    who: [
      {
        ...{ id: "cindrake", at: onBench(AT_THE_HALT) },
        ...poseIn(CINDRAKE_WITH_THE_BOX, 30),
      },
    ],
  }),
  posed(31, {
    ...overFlour({ tracks: [1.85, 4] }),
    lens: fromFront(onBench(2.15), { focal: 4600, on: { x: 540, y: 1235 } }),
    things: (ready) => [...bagStays(ready), plowedUp(ready, 1.75)],
    who: [holdsOn(1.75), { ...mossloth(22, 1), mood: "normal" }],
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
    ...overFlour({ tracks: [-1.4, 1] }),
    lens: fromFront(onBench(-2.05), { focal: 6300, on: { x: 540, y: 1235 } }),
    things: (ready) => [plowedUp(ready, SLIPS_ON)],
    who: [holdsOn(SLIPS_ON, 33)],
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
    ...overFlour(),
    lens: alongBench(IN_THE_AIR, {
      ...{ focal: 3100, on: { x: 560, y: 760 } },
    }),
    things: ({ box, bag, burningNut }) => [
      ...bagStays({ bag }),
      box(9, onBench(BY_THE_OVEN.box)),
      burningNut(IN_THE_AIR, { t: 0, turn: 28, fast: 1 }),
    ],
    // (From behind them all: every back is turned to us.)
    who: [
      ...[
        { ...voltkit(33, BY_THE_OVEN.voltkit) },
        mossloth(34, 2),
        pyranda(35, { ...PYRANDA_ALONE, up: 0 }),
      ].map(({ id, at, floured }): Actor => ({
        ...{ id, at, floured, facing: "up", mood: "normal" },
      })),
    ],
  }),
];
