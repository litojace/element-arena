/** Where the butter went, and who asked for a box: shots 44 to 55. */
import { both, FRONT } from "../../../engine/arm-poses";
import { tailOf, TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../cast/actors";
import { CINDRAKE_WITH_THE_BOX } from "../cast/cindrake-box-poses";
import { CINDRAKE_LINES } from "../cast/cindrake-poses";
import { poseIn } from "../cast/line-pose";
import { STILL_DUSTED } from "../cast/mossloth-poses";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import { PATTED, VOLTKIT_LINES } from "../cast/voltkit-poses";
import { withBag } from "../cast/with-bag";
import type { Ready } from "../clips/clip";
import type { InRoom } from "../kitchen/room";
import { BARE_CAKE, BENCH, floor } from "../kitchen-map";
import { AT_THE_END, boxAtTheEnd, seenAt, SHUT } from "./after-slam";
import { bagStays } from "./bag-stays";
import { flourLies } from "./over-flour";
import { posed } from "./posed";

/** As far from Voltkit as in 48 and 49: both have made room for the box. */
const STILL_BESIDE = floor(4.5, AT_THE_END.voltkit.y - 1);
const cindrake = (
  shot: number,
  { at = STILL_BESIDE as Actor["at"], nth = 0 } = {},
): Actor => ({
  ...{ id: "cindrake", at },
  ...poseIn(CINDRAKE_LINES, shot, nth),
});
const pyranda = (shot: number): Actor => ({
  ...{ id: "pyranda", at: AT_THE_END.pyranda },
  ...poseIn(PYRANDA_LINES, shot),
});
const voltkit = (shot: number): Actor => ({
  ...{ id: "voltkit", at: AT_THE_END.voltkit },
  ...poseIn(VOLTKIT_LINES, shot),
});
const waits = (): Actor => ({
  ...{ ...cindrake(48, { at: HOPS_DOWN.to }), gaze: "left", mouth: "shut" },
});
/** Beside Cindrake as it tells of the shady guy: no more of it is in the
 *  picture than what it has on that side. */
const listens: Actor = {
  ...{ id: "voltkit", facing: "down", at: AT_THE_END.voltkit },
  ...{ mood: "surprised", mouth: "small", floured: PATTED },
  // (Its tail up in its curl, as in 49: lying, its orb would shine out between
  //  Cindrake's arm and body.)
  ...{ arms: both(FRONT.hangs), tail: tailOf("voltkit", "rests") },
};
const mossloth: Actor = {
  ...{ id: "mossloth", facing: "down", at: AT_THE_END.mossloth },
  ...{ mood: "normal", mouth: "shut", floured: STILL_DUSTED },
};
/** It comes up the middle with its spoon; the bag with the scorched chestnut
 *  stands on the bench beside its shoulder. */
export const COMES_UP = { x: 4.9, y: 1.5, up: 0 } as const;
/** On the bench, its one place from the bite in 45 until it takes its spoon
 *  along in 47: behind the cake that gets the nut and to its right, with a
 *  strip of marble between its feet and the spoon. */
export const BY_THE_CAKE = {
  ...{ x: BARE_CAKE.x - 0.44, y: BARE_CAKE.y - 0.24, up: BENCH.tall },
} as const;

/** Voltkit asks from one step to the left, and Cindrake gets down off the
 *  bench's end beside it, at the picture's right edge. */
export const ASKS_FROM = floor(4.4, 0.92),
  HOPS_DOWN = {
    // (Behind the end of its spoon, which it takes along: marble between. Both
    //  soles are on the bench, whose end is at the picture's right.)
    from: { x: BY_THE_CAKE.x + 0.47, y: 0.21, up: BENCH.tall },
    to: floor(4.45, -0.08),
  } as const;

export const SPOON_BY_THE_CAKE = {
  ...{ x: BARE_CAKE.x + 0.11, y: BARE_CAKE.y - 0.17, up: BENCH.tall },
} as const;
/** How a paw has it as it lies there: its open side up. */
export const AS_IT_LIES = { turn: -87, roll: 80 } as const;
/** Its paw is busy with the nut: its spoon lies on the bench between the cake
 *  and its feet. */
export const spoonLies = (
  { spoon, spoonLying }: Pick<Ready, "spoon" | "spoonLying">,
  /** Still so far from lying, 0 to 1: at 1 it is where the paw lets go of it. */
  falls = 0,
): InRoom => {
  const { x, y, up } = SPOON_BY_THE_CAKE;
  return falls
    ? spoon(
        { x, y: y + 0.28 * falls, up: up + 0.04 + 0.11 * falls },
        AS_IT_LIES.turn,
        AS_IT_LIES.roll * (1 - falls),
      )
    : spoonLying(SPOON_BY_THE_CAKE, up, -1);
};

/** What it throws on the marble while a paw takes it from there: paler as it is
 *  `lifted`, 0 to 1, and then gone. */
export const shadowUnderTheSpoon = (
  { spoonLying }: Pick<Ready, "spoonLying">,
  lifted: number,
): InRoom => ({
  ...spoonLying(SPOON_BY_THE_CAKE, SPOON_BY_THE_CAKE.up, -1, 0, 1 - lifted),
  surfaces: () => [],
});

/** Nobody looks round: behind them so many dark lines are down the wall. */
const firstLines =
  (count: 1 | 2) =>
  ({ flour, ink }: Ready) =>
    flourLies(flour, { wall: ink.first(count) });

/** 45 is seen from here. */
export const BITES_FROM = seenAt(0.42, 8200, { feet: 1330 });
/** 46 is seen from here, and 47 begins here: one take, that goes over to make
 *  room for who comes in. */
export const IS_PROUD_FROM = seenAt(0.4, 5000, { feet: 1370, x: 330 });

export const TAKES_IT_FROM = seenAt(0.4, 5500, { feet: 1480 });

/** From 46 on the nut is on the small cake; Pyranda's bag stays until 51. */
const justTheNut = ({ nutOnCake }: Ready) => [nutOnCake()],
  withTheNut = (ready: Ready) => [...bagStays(ready), ...justTheNut(ready)];

export const BUTTER = [
  posed(44, {
    ...SHUT,
    // (From further right: the cake stands beside what is said, not under it.)
    lens: seenAt(COMES_UP.y, 6800, {
      ...{ feet: 1450, x: 445, up: 0.9, aside: -1.5 },
    }),
    things: bagStays,
    who: [cindrake(44, { at: COMES_UP })],
  }),
  posed(45, {
    ...SHUT,
    lens: BITES_FROM,
    things: (ready) => [...bagStays(ready), spoonLies(ready)],
    who: [
      {
        ...{ id: "cindrake", at: BY_THE_CAKE },
        ...poseIn(CINDRAKE_WITH_THE_BOX, 45),
      },
    ],
  }),
  posed(46, {
    ...{ ...SHUT, covers: firstLines(1) },
    lens: IS_PROUD_FROM,
    things: (ready) => [...withTheNut(ready), spoonLies(ready)],
    who: [cindrake(46, { at: BY_THE_CAKE })],
  }),
  posed(47, {
    ...{ ...SHUT, covers: firstLines(1) },
    // (Both whole, also when Cindrake is down on the floor; and as much of the
    //  marble between its feet and its spoon as in 46.)
    lens: TAKES_IT_FROM,
    things: (ready) => [...withTheNut(ready), spoonLies(ready)],
    who: [
      {
        ...{ id: "cindrake", facing: "down", at: BY_THE_CAKE },
        ...{ mood: "gentle", gaze: "left", mouth: "shut" },
        ...{ arms: both(FRONT.hip), tail: TAILS.rests },
      },
      { ...voltkit(47), at: ASKS_FROM },
    ],
  }),
  posed(48, {
    ...{ ...SHUT, covers: firstLines(1) },
    lens: seenAt(HOPS_DOWN.to.y, 8200, { feet: 1450, x: 480 }),
    things: withTheNut,
    // (Voltkit is a step to its left, out of the picture.)
    who: [cindrake(48, { at: HOPS_DOWN.to })],
  }),
  posed(49, {
    ...SHUT,
    // (Wide enough for the flame of Cindrake's tail.)
    lens: seenAt(0.4, 5550, { feet: 1440 }),
    things: withTheNut,
    // (Cindrake waits beside it for the answer, as 48 left it.)
    who: [{ ...voltkit(49), at: ASKS_FROM }, waits()],
  }),
  posed(50, {
    ...SHUT,
    // (Mossloth is where it was: beside it, and not in the least worried.)
    lens: seenAt(2.07, 6300, { feet: 1450, x: 590 }),
    things: withTheNut,
    who: [pyranda(50), { ...mossloth, gaze: "left" }],
  }),
  posed(51, {
    ...SHUT,
    lens: seenAt(1.78, 5100, { feet: 1370, up: 3.4 }),
    things: boxAtTheEnd(9),
    who: [
      mossloth,
      // (Out of its way to the bag.)
      listens,
      {
        ...{ id: "pyranda", facing: "down", at: AT_THE_END.pyranda },
        ...{ mood: "gentle", mouth: "small", tail: TAILS.rests, bag: true },
      },
    ],
  }),
  posed(52, {
    ...{ ...SHUT, covers: firstLines(2) },
    lens: seenAt(-0.55, 10000, { feet: 1600, x: 405 }),
    things: justTheNut,
    who: [listens, cindrake(52)],
  }),
  posed(53, {
    ...SHUT,
    lens: seenAt(2.07, 6300, { feet: 1450, up: 3.4 }),
    things: boxAtTheEnd(9),
    who: [
      { ...pyranda(53), ...withBag(poseIn(PYRANDA_LINES, 53)) },
      { ...mossloth, gaze: "right" },
    ],
  }),
  posed(54, {
    ...{ ...SHUT, covers: firstLines(2) },
    lens: seenAt(-0.5, 11000, { feet: 1500, x: 425 }),
    things: justTheNut,
    who: [listens, cindrake(54)],
  }),
  posed(55, {
    ...{ ...SHUT, covers: firstLines(2) },
    lens: seenAt(0.85, 2750, { feet: 1285 }),
    things: boxAtTheEnd(9),
    who: [
      {
        ...{ id: "pyranda", facing: "right", at: AT_THE_END.pyranda },
        ...{ mood: "worried", mouth: "small", tail: TAILS.low, bag: true },
      },
      { ...mossloth, facing: "right" },
      {
        ...{ id: "voltkit", facing: "right", at: AT_THE_END.voltkit },
        ...{ mood: "surprised", mouth: "small", floured: PATTED },
        ...{ arms: both(FRONT.hangs), tail: TAILS.low },
      },
      cindrake(55),
    ],
  }),
];
