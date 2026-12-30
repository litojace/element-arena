/** Cindrake's leap from the box's oven side over its lid to the door side, and
 *  off with the box: the end of shot 23 and shot 24. There is no cut between
 *  them, so one function moves it through both: `t` counts from 24's start and
 *  is below 0 in 23. */
import { both, FRONT, SIDE, turning } from "../../../../engine/arm-poses";
import { hangingLegs, legsBetween, tuckedLegs } from "../../../../engine/legs";
import { tailBetween } from "../../../../engine/tail-moves";
import { tailOf, TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { CINDRAKE_WITH_THE_BOX } from "../../cast/cindrake-box-poses";
import type { HeldBox } from "../../cast/held-box";
import { bows, leansBack } from "../../cast/leaning";
import { poseIn } from "../../cast/line-pose";
import { turnedRound } from "../../cast/turned-round";
import { BENCH, BOX_FIRST, onBench } from "../../kitchen-map";
import { LEANS_FROM } from "../../shots/last-door";
import { nearer, type Change, type Motion } from "../motion";
import { armsThrough, shutFrom, trucked, walks, winksAt } from "../moves";

/** It crouches and draws its arms off the lid, leaps, turns over the lid by way
 *  of us, lands, finds the box with its paws, and is off. */
const LEAPS = { crouches: -0.25, off: 0, lands: 0.36, high: 0.62 } as const,
  /** Its eyes are shut while it turns. */
  TURNS = { toUs: 0.13, on: 0.23 } as const,
  /** Its paws are on the box; it is off; it has torn the box round. */
  GRABS = { has: 0.46, off: 0.49, round: 0.72 } as const,
  BOLTS = { from: 2.5, to: 1.52, end: 1.6 } as const,
  /** The picture goes back with it, so that the leap has room. */
  GOES_BACK = { to: 0.88, by: 0.42 } as const,
  /** Its arms as they lay over the box, and the spoon in its fist. */
  LEANED = turnedRound(poseIn(CINDRAKE_WITH_THE_BOX, 23)),
  BOLTING = poseIn(CINDRAKE_WITH_THE_BOX, 24);
/** One blink, and it isn't afraid any more. */
const WAKES = -0.17;
/** The spoon points to the oven all the way: behind it at first, and ahead when
 *  it has turned. So it never swings past its face or through the bench. */
const SPOON = { crouched: -84, toUs: -76 } as const;
const REACHES = both(SIDE.farReaches, SIDE.reaches),
  TO_US = both({ upper: 62, fore: 84 }, FRONT.belly);

/** How it is held from its first touch until it has been torn round. */
const boxComes = (t: number): HeldBox => {
  const box = BOLTING.box as HeldBox,
    k = ease(t, GRABS.has, GRABS.round);
  return { ...box, tip: box.tip! * k, turned: box.turned! * k };
};
const facingAt = (t: number): Actor["facing"] =>
  t < TURNS.toUs ? "right" : t < TURNS.on ? "down" : "left";

/** From the crouch until its feet are on the bench again. */
function flies(t: number): Change {
  const { crouches, off, lands, high } = LEAPS,
    over = clamp((t - off) / (lands - off)),
    ready = ease(t, crouches, off),
    down = ease(t, off, off + 0.1),
    crouched = ready * (1 - down),
    facing = facingAt(t),
    awake = t > WAKES,
    stands = walks(
      "cindrake",
      { ...BOLTS, start: GRABS.off, facing: "left", pace: "run", ramp: 0.25 },
      t,
    ).legs;
  return {
    ...{ anew: true, stares: true, box: undefined, facing },
    ...{ mood: awake ? BOLTING.mood : LEANED.mood, whenQuiet: "shut" },
    flame: mix(LEANED.flame!, BOLTING.flame!, ready),
    tail:
      facing === "down"
        ? tailOf("cindrake", "rests")
        : tailBetween(tailOf("cindrake", "rests"), TAILS.streams, ready),
    at: {
      ...onBench(mix(LEANS_FROM.x, BOLTS.from, over)),
      // (A hand's breadth nearer us while it is over the box.)
      y: LEANS_FROM.y + 0.06 * ready * (1 - over ** 2),
    },
    lifted: high * 4 * over * (1 - over),
    legs:
      over === 0
        ? []
        : facing === "down"
          ? hangingLegs(0, 1)
          : facing === "right"
            ? tuckedLegs("right")
            : legsBetween(tuckedLegs("left"), stands, ease(over, 0.72, 1)),
    arms:
      facing === "down"
        ? TO_US
        : facing === "left"
          ? REACHES
          : armsThrough(
              [
                { at: -9, arms: LEANED.arms! },
                { at: crouches, over: off - crouches, arms: REACHES },
              ],
              t,
            ),
    spoon:
      facing === "down"
        ? { arm: "armL", turn: SPOON.toUs }
        : {
            arm: "armR",
            turn:
              facing === "right"
                ? mix(LEANED.spoon!.turn, SPOON.crouched, ready)
                : mix(SPOON.toUs, BOLTING.spoon!.turn, ease(over, 0.6, 1)),
          },
    act(s) {
      s.shut(Math.max(winksAt(t, [WAKES]), shutFrom(t, TURNS.toUs, TURNS.on)));
      // (From how 23 has it: a little lower than at rest.)
      s.squash(
        1 + 0.03 * (1 - ready) + 0.13 * crouched - 0.04 * bump(t, off, lands),
        1 - 0.05 * (1 - ready) - 0.19 * crouched + 0.06 * bump(t, off, lands),
      );
      bows(s, 12 * (1 - ready));
      if (facing !== "down")
        leansBack(s, over > 0 ? -16 * (1 - 2 * over) : mix(-4, -16, ready));
    },
  };
}
/** Its feet hit, its body goes down over them and its paws come onto the lid:
 *  then it is up, and pushes. */
function landsAndBolts(t: number): Change {
  const { lands } = LEAPS,
    runs = walks(
      "cindrake",
      { ...BOLTS, start: GRABS.off, facing: "left", pace: "run", ramp: 0.25 },
      t,
    ),
    sinks = bump(t, lands - 0.02, lands + 0.22),
    pushes = ease(t, lands, GRABS.off + 0.1);
  return {
    ...{ anew: true, stares: true, legs: runs.legs },
    at: { ...onBench(runs.along), y: LEANS_FROM.y },
    arms: turning(REACHES, [...BOLTING.arms!], ease(t, lands, GRABS.has)),
    box: t < GRABS.has ? undefined : boxComes(t),
    act(s) {
      s.squash(1 + 0.12 * sinks, 1 - 0.16 * sinks);
      leansBack(s, mix(16, -17, pushes));
      bows(s, -36 * pushes);
      s.move(-3.5 * pushes, 0.2 * pushes);
      s.move(0, -0.4 * Math.abs(Math.sin(t * 16)) * runs.goes);
    },
  };
}
/** The box stands on the bench by itself while nobody has it, just where it is
 *  drawn at its paws: that one's foot is a hair higher in the picture. */
const ALONE = { ...onBench(BOX_FIRST.x), up: BENCH.tall + 0.0055 };
const nobodyHasIt = (t: number) => t >= LEAPS.crouches && t < GRABS.has;

/** The end of 23, `t` seconds before its last: none before it crouches. */
export const crouchesToLeap = (t: number): Change | undefined =>
  t < LEAPS.crouches ? undefined : flies(t);
export const standsAlone: NonNullable<Motion["scene"]> = (
  { t, lasts },
  _,
  { box },
) => ({
  things: nobodyHasIt(t - lasts) ? [box(9, ALONE)] : [],
});

export const bolts: Motion = {
  nears: 0,
  who: ({ t }) => ({
    cindrake: t < LEAPS.lands ? flies(t) : landsAndBolts(t),
  }),
  scene: ({ t }, still, { box }) => ({
    lens: nearer(
      trucked(still.lens, -0.55 * ease(t, 0.3, 1.5)),
      mix(1, GOES_BACK.to, ease(t, 0, GOES_BACK.by)),
    ),
    things: nobodyHasIt(t) ? [box(9, ALONE)] : [],
  }),
  faces: { cindrake: [{ mood: LEANED.mood! }] },
};
