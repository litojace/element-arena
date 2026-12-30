/** The chase, from the grab to the burning nut in the air: shots 24 to 28 and
 *  32 to 36. (25b and 29b are in angry-butter.ts; 30, 31 and 33 in pushing.ts;
 *  29 and 37 move by themselves: shots/chase.ts, slam.ts.) */
import { allWhite, sparkDart } from "./spark";
import {
  both,
  arm,
  posesOf,
  SIDE,
  turning,
} from "../../../../engine/arm-poses";
import type { ArmPose } from "../../../../engine/arms";
import type { TailPose } from "../../../../engine/tail-chain";
import { tuckedLegs } from "../../../../engine/legs";
import {
  movedTail,
  tailBetween,
  tailThrough,
} from "../../../../engine/tail-moves";
import { tailOf, TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, mix, unsure } from "../../../../engine/time";
import { CINDRAKE_WITH_THE_BOX } from "../../cast/cindrake-box-poses";
import { poseIn } from "../../cast/line-pose";
import { turnedRound } from "../../cast/turned-round";
import { bows, leansBack, tilts } from "../../cast/leaning";
import { ONE_NUT, PYRANDA_LINES } from "../../cast/pyranda-poses";
import { VOLTKIT_LINES } from "../../cast/voltkit-poses";
import {
  BAG,
  BENCH,
  BOX_FIRST,
  floor,
  LONE_NUT,
  MOSSLOTH,
  onBench,
  PYRANDA_ALONE,
} from "../../kitchen-map";
import type { Place } from "../../kitchen/lens";
import { drawNutTrail } from "../../kitchen/nut-trail";
import { theShot } from "../../plan/timed";
import { LEANS_FROM } from "../../shots/last-door";
import { lobbedNut, NUT_FLIES, nutOverThem, PUSHED } from "../../shots/pushed";
import { linesIn } from "../lines";
import { momentAt, type Moment } from "../moment";
import { pushedThings } from "../../shots/over-flour";
import { nearer, type Change, type Motion } from "../motion";
import { armsThrough, wavers, since, trucked, walks, winksAt } from "../moves";

/** Shot 24: from the box's oven side over its lid to the door side, a grab, and
 *  off. It turns round over the lid. */
const LEAPS = { crouch: 0.16, lands: 0.44, high: 0.62 } as const,
  GRABS = { off: 0.49 } as const,
  BOLTS = { from: 2.5, to: 1.52, end: 1.6 } as const,
  /** The picture goes back with it, so that the leap has room. */
  GOES_BACK = { to: 0.88, by: 0.42 } as const,
  /** Its arms as they lay over the box, and the spoon in its fist. */
  LEANED = turnedRound(poseIn(CINDRAKE_WITH_THE_BOX, 23));
/** One blink, and it isn't afraid any more. */
const WAKES = 0.06;
/** In the middle of the leap, behind a blink. */
const TURNS_OVER_IT = (LEAPS.crouch + LEAPS.lands) / 2;
const bolts: Motion = {
  nears: 0,
  who({ t }, still) {
    const it = still("cindrake"),
      runs = walks(
        "cindrake",
        {
          ...{ ...BOLTS, start: GRABS.off, facing: "left" },
          ...{ pace: "run", ramp: 0.25 },
        },
        t,
      ),
      over = clamp((t - LEAPS.crouch) / (LEAPS.lands - LEAPS.crouch)),
      ready = ease(t, 0, LEAPS.crouch),
      crouches = bump(t, 0, LEAPS.crouch + 0.06),
      grabs = bump(t, LEAPS.lands - 0.03, GRABS.off + 0.1);
    return {
      cindrake:
        t < LEAPS.lands
          ? {
              ...{ anew: true, stares: true, box: undefined },
              flame: mix(LEANED.flame!, it.flame!, ready),
              // (It is angry again when its eyes open.)
              ...(t < WAKES ? { mood: LEANED.mood, mouth: LEANED.mouth } : {}),
              tail: tailBetween(
                tailOf("cindrake", "rests"),
                TAILS.streams,
                ready,
              ),
              facing: over < 0.5 ? "right" : "left",
              at: {
                ...it.at,
                x: mix(LEANS_FROM.x, BOLTS.from, over),
                y: it.at.y + 0.06 * ready,
              },
              lifted: LEAPS.high * 4 * over * (1 - over),
              legs: over > 0 ? tuckedLegs(over < 0.5 ? "right" : "left") : [],
              arms: armsThrough(
                [
                  { at: -1, arms: LEANED.arms! },
                  {
                    ...{ at: 0, over: LEAPS.crouch },
                    arms: both(SIDE.farReaches, SIDE.reaches),
                  },
                ],
                t,
              ),
              // (In the paw toward us, whichever way it looks; it swings round
              //  under its paw, not past its face.)
              spoon: {
                arm: "armR",
                turn:
                  over < 0.5 ? mix(LEANED.spoon!.turn, 60 - 360, ready) : -60,
              },
              act(s) {
                s.shut(winksAt(t, [WAKES, TURNS_OVER_IT]));
                // (From how 23 left it: there is no cut.)
                s.squash(
                  1 + 0.03 * (1 - ready) + 0.1 * crouches,
                  1 - 0.05 * (1 - ready) - 0.14 * crouches,
                );
                bows(s, 12 * (1 - ready));
                leansBack(
                  s,
                  over > 0 ? -16 * (1 - 2 * over) : mix(-4, -16, ready),
                );
              },
            }
          : {
              ...{ stares: true, legs: runs.legs },
              at: { ...it.at, x: runs.along },
              act(s) {
                s.squash(1 + 0.08 * grabs, 1 - 0.1 * grabs);
                s.move(0, -0.4 * Math.abs(Math.sin(t * 16)) * runs.goes);
              },
            },
    };
  },
  scene: ({ t }, still, { box }) => ({
    lens: nearer(
      trucked(still.lens, -0.55 * ease(t, 0.3, 1.5)),
      mix(1, GOES_BACK.to, ease(t, 0, GOES_BACK.by)),
    ),
    things: t < LEAPS.lands ? [box(9, onBench(BOX_FIRST.x))] : [],
  }),
  faces: { cindrake: [{ mood: LEANED.mood! }] },
};

/** Runs with the box; Voltkit runs into the picture behind it, and leaps for the box, arms out:
 *  one short leap at life's speed. It is late: down on both feet, one stumbling
 *  step, and the box is gone. */
const LUNGES = {
    crouches: 0.56,
    off: 0.66,
    down: 1.0,
    stumbles: 1.12,
  } as const,
  STANDS = 1.44;
/** How far each goes in the shot, in units: the box is always just ahead. */
const FLEES = { from: 1.55, to: 1.0 } as const,
  CHASES = { from: 2.7, off: 2.08, down: 1.78, stands: 1.7 } as const,
  LEAP_HIGH = 0.15;
/** The picture goes faster than they do, so that Mossloth, who sits where it
 *  sat, is out of it before the cut. */
const LEAVES_IT = { from: 0.35, to: -0.85 } as const;
const onItsFeet = poseIn(VOLTKIT_LINES, 27);
function lunging(t: number): Change {
  const at = (x: number) => floor(x, 2.1),
    crouch = bump(t, LUNGES.crouches, LUNGES.off + 0.04),
    lands = bump(t, LUNGES.down - 0.03, LUNGES.stumbles + 0.12);
  if (t < LUNGES.off) {
    const runs = walks(
      "voltkit",
      {
        ...{ from: CHASES.from, to: CHASES.off, facing: "left" },
        ...{ start: 0, end: LUNGES.off, pace: "scurry", ramp: 0.02 },
      },
      t,
    );
    return {
      ...{ anew: true, at: at(runs.along), legs: runs.legs },
      act(s) {
        runs.act(s);
        leansBack(s, -4 - 6 * crouch);
        s.squash(1 + 0.12 * crouch, 1 - 0.15 * crouch);
      },
    };
  }
  if (t < LUNGES.down) {
    const k = (t - LUNGES.off) / (LUNGES.down - LUNGES.off);
    return {
      at: at(mix(CHASES.off, CHASES.down, k)),
      lifted: LEAP_HIGH * 4 * k * (1 - k),
      act: (s) => s.spin(-s.side * 0.05 * (k - 0.5)),
    };
  }
  const steps = walks(
    "voltkit",
    {
      ...{ from: CHASES.down, to: CHASES.stands, facing: "left" },
      ...{ start: LUNGES.stumbles, end: STANDS, pace: "tiptoe" },
    },
    t,
  );
  return {
    ...{ anew: true, at: at(steps.along), tail: TAILS.counters },
    legs: t < LUNGES.stumbles ? onItsFeet.legs : steps.legs,
    act(s) {
      s.squash(1 + 0.15 * lands, 1 - 0.18 * lands);
      leansBack(s, -17 + 11 * ease(t, LUNGES.stumbles, STANDS));
      bows(s, 5 * lands);
    },
  };
}
const lunges: Motion = {
  nears: 0,
  who({ t, lasts }, still) {
    const { at } = still("cindrake"),
      flees = walks(
        "cindrake",
        {
          ...{ ...FLEES, facing: "left", ramp: 0.01 },
          ...{ start: -0.4, end: lasts + 0.05, pace: "run" },
        },
        t,
      );
    return {
      cindrake: { at: { ...at, x: flees.along }, legs: flees.legs },
      voltkit: lunging(t),
    };
  },
  scene: ({ t, lasts }, still) => ({
    lens: trucked(still.lens, mix(LEAVES_IT.from, LEAVES_IT.to, t / lasts)),
  }),
};

/** Shot 26: afraid of where that box is going. Its face first; then backward,
 *  step by step, away from it, its eyes on it all the way and one nut held to
 *  its chest. Its hip knocks the bag, which drops, and one nut rolls on. */
const FEARS = { from: 0.34, starts: 3.74, ends: 3.94, on: 0.35 } as const,
  STEPS_BACK = { from: 1.72, to: 2.35 } as const,
  BAG_FALLS = {
    /** It starts, both paws fly up, and the bag out of them onto the bench. */
    ...{ starts: 0.1, from: 0.24, to: 0.52, high: 0.12, aside: 0.2 },
    /** Where they had it, ahead of its chest: past its face, never behind
     *  its head. */
    chest: { x: 3.5, y: 1.78, up: 0.1 },
    /** So far up its paws take it before they let go, in rig units. */
    raised: 6,
    /** Its paws are up, and at its chest with the nut it kept. */
    ...{ flung: 0.34, chested: 0.62 },
  } as const,
  /** Mossloth notices that its back leans on nothing any more. */
  ROCKS = { from: 0.15, over: 0.4 } as const;
/** The nut jumps out as the bag lands, goes over the bench's edge between the
 *  two of them, and rolls on along the floor. */
const NUT_JUMPS = {
  ...{ from: 0.52, floor: 0.82, stops: 1.27 },
  top: { x: 3.4, y: 0.9, up: BENCH.tall + 0.24 },
  lands: { x: 3.02, y: 1.95, up: 0 },
  high: 0.13,
} as const;
function jumpingNut(t: number): Place {
  const { top, lands, high } = NUT_JUMPS;
  if (t < NUT_JUMPS.floor) {
    const k = clamp((t - NUT_JUMPS.from) / (NUT_JUMPS.floor - NUT_JUMPS.from));
    return {
      x: mix(top.x, lands.x, k),
      y: mix(top.y, lands.y, k),
      // (Up a little first, and then faster and faster down.)
      up: top.up * (1 - k ** 2) + high * 4 * k * (1 - k),
    };
  }
  const k = clamp((t - NUT_JUMPS.floor) / (NUT_JUMPS.stops - NUT_JUMPS.floor)),
    rolls = 1 - (1 - k) ** 2;
  return {
    x: mix(lands.x, LONE_NUT.x, rolls),
    y: mix(lands.y, LONE_NUT.y, rolls),
    // (One small hop off the boards.)
    up: k < 0.36 ? 0.07 * 4 * (k / 0.36) * (1 - k / 0.36) : 0,
  };
}
const HUGS_IT = [arm("armL", SIDE.farHolds), arm("armR", SIDE.holds)],
  /** Both paws under it, thrown up. */
  UP_WITH_IT = [
    arm("armL", { upper: 68, fore: 104 }),
    arm("armR", { upper: 52, fore: 92 }),
  ],
  LET_GO = [
    arm("armL", { upper: 82, fore: 118 }),
    { ...arm("armR", { upper: 60, fore: 100 }), nut: ONE_NUT },
  ];
const backsAway: Motion = {
  who({ t, lasts }, still) {
    const { at } = still("pyranda"),
      ends = lasts + FEARS.on,
      steps = walks(
        "pyranda",
        {
          ...{ from: FEARS.starts, to: FEARS.ends, facing: "left" },
          // (It goes on past the cut.)
          ...{ start: FEARS.from, end: ends, ramp: 0.15 },
        },
        t,
      ),
      stands = (then: number) => {
        const k = ease(then, FEARS.from, ends);
        return {
          x: mix(FEARS.starts, FEARS.ends, k),
          y: mix(STEPS_BACK.from, STEPS_BACK.to, k),
        };
      },
      throws = ease(t, BAG_FALLS.starts, BAG_FALLS.from),
      lets = bump(t, BAG_FALLS.starts, BAG_FALLS.from + 0.24);
    return {
      pyranda: {
        at: { ...at, x: steps.along, y: stands(t).y },
        ...{ legs: steps.legs, stares: true },
        tail: movedTail([{ at: -1, pose: TAILS.low }], t, { stands }),
        act(s) {
          steps.act(s);
          leansBack(s, 5 * ease(t, 0.12, 0.45) + 3 * lets);
          s.squash(1 - 0.03 * lets, 1 + 0.05 * lets);
          s.p.ears.y -= 1.6 * lets;
        },
        ...(t < BAG_FALLS.from
          ? {
              ...{ bag: true, bagLower: -BAG_FALLS.raised * throws },
              arms: armsThrough(
                [
                  { at: -1, arms: HUGS_IT },
                  {
                    ...{ at: BAG_FALLS.starts, arms: UP_WITH_IT },
                    over: BAG_FALLS.from - BAG_FALLS.starts,
                  },
                ],
                t,
              ),
            }
          : {
              arms: armsThrough(
                [
                  { at: -1, arms: UP_WITH_IT },
                  { at: BAG_FALLS.from, arms: LET_GO, over: 0.08 },
                  {
                    ...{ at: BAG_FALLS.flung, arms: still("pyranda").arms! },
                    over: BAG_FALLS.chested - BAG_FALLS.flung,
                  },
                ],
                t,
              ),
            }),
      },
      mossloth: {
        ...(t > ROCKS.from + 0.3 ? { mood: "surprised", stares: true } : {}),
        // (Back a finger, late and slow, and up again.)
        act: (s) =>
          leansBack(s, 5 * bump(t, ROCKS.from, ROCKS.from + 2 * ROCKS.over)),
      },
    };
  },
  scene({ t }, _, ready) {
    const k = clamp((t - BAG_FALLS.from) / (BAG_FALLS.to - BAG_FALLS.from)),
      { chest, high, aside } = BAG_FALLS,
      stays = { ...BAG, up: BENCH.tall };
    return {
      things: [
        ...(k > 0
          ? [
              ready.bag({
                x: mix(chest.x, stays.x, k) - aside * 4 * k * (1 - k),
                // (Before its paws until it is clear of its face.)
                y: mix(chest.y, stays.y, ease(k, 0.3, 1)),
                up:
                  mix(chest.up, stays.up, k) +
                  high * 4 * k * (1 - k) +
                  0.03 * bump(t, BAG_FALLS.to, BAG_FALLS.to + 0.2),
              }),
            ]
          : []),
        ...(t > NUT_JUMPS.from ? [ready.nut(jumpingNut(t))] : []),
      ],
    };
  },
  faces: { mossloth: [{ mood: "surprised" }] },
};

/** Its eyes to where the call came from, to the cake's box, and back; and only
 *  then its head goes along. */
const LOOKS_AT = { call: 0.2, cake: 0.7, back: 1.1 } as const;
const whichOne: Motion = {
  who({ t }, still) {
    const { act } = still("mossloth"),
      // (One blink, or they hide its looks.)
      blinks = [LOOKS_AT.back],
      asks = ease(t, LOOKS_AT.back, LOOKS_AT.back + 0.4);
    return {
      mossloth: {
        ...{ anew: true, stares: true },
        gaze: since(
          [
            [-1, undefined],
            [LOOKS_AT.call, "left"],
            [LOOKS_AT.cake, "right"],
            [LOOKS_AT.back, "left"],
          ] as const,
          t,
        ),
        arms: armsThrough(
          [
            { at: -1, arms: both(posesOf("mossloth").front.hangs) },
            {
              ...{ at: LOOKS_AT.back, over: 0.5 },
              arms: still("mossloth").arms ?? [],
            },
          ],
          t,
        ),
        act(s) {
          if (asks > 0.02) act?.(s);
          tilts(s, -5 * (1 - asks) * (asks > 0.02 ? 1 : 0));
          s.shut(0.9 * winksAt(t, blinks));
        },
      },
    };
  },
  faces: {
    mossloth: [{ mood: "worried" }, { mood: "worried", gaze: "left" }],
  },
};

const tooLate: Motion = {
  who({ t }, still) {
    const { hangs } = posesOf("mossloth").front;
    return {
      mossloth: {
        at: floor(MOSSLOTH[2].x - 0.12 * (1 - ease(t, 0, 0.3)), MOSSLOTH[2].y),
        arms: armsThrough(
          [
            { at: -1, arms: both(hangs) },
            { at: 0, arms: still("mossloth").arms ?? [], over: 0.75 },
          ],
          t,
        ),
        act: (s) => s.move(0, -1 * bump(t, 0, 0.3)),
      },
    };
  },
};

/** Where the nut leaves its paw, from its feet, in units: before its chest. */
const LETS_GO = { x: -0.36, up: 0.5 } as const;
/** Further back with each "sorry"; in the middle of the third it goes. */
const THROWS = { third: 1.82, goes: 2.02, swings: 0.07, off: 0.1 } as const,
  FURTHER = [0.42, 0.74, 1] as const;
/** Its body once it has let go, in degrees (cast/pyranda-poses.ts). */
const THROWN = { leans: -14, bows: -4 } as const;
/** What its arm's swing still does to it, in seconds after the nut left and in
 *  degrees: its arm stays straight out as the nut left it, then sinks; its trunk goes with it and
 *  comes back; then, its eyes still shut, its head ducks and waits. */
const FOLLOWS = {
  arm: { past: { upper: 98, fore: 98 }, at: 0.1, sinks: 0.55, hangs: 0.95 },
  trunk: { on: -9, at: 0.2, back: 0.7, rests: -3 },
  ducks: { from: 0.42, to: 0.72, by: 34 },
  ears: { lag: 0.3, at: 0.14, back: 0.24, settle: 0.75 },
} as const;
const winds = poseIn(PYRANDA_LINES, 35),
  letsGo = poseIn(PYRANDA_LINES, 35, 1);
/** On the first "sorry" its arm goes straight back to its own tail's flame,
 *  which comes up to meet it: the nut catches there. */
const DIPS = { upper: -74, fore: -84 } as const;
const CATCHES = 0.24;
/** From the first spark to the whole blaze, in seconds: a spark on the shell,
 *  a small flame that licks round one side and twice all but loses it, then
 *  more and more of it. It is whole before its arm winds up. */
const TAKES = {
  for: 0.98,
  /** How much of the blaze the spark is, and in what share of the time. */
  spark: { much: 0.16, by: 0.14 },
  flickers: [
    { from: 0.3, to: 0.46, by: 0.07 },
    { from: 0.6, to: 0.74, by: 0.12 },
  ],
} as const;
/** How much of it burns, 0 to 1, `since` it caught. */
function burning(since: number) {
  const k = clamp(since / TAKES.for),
    { much, by } = TAKES.spark;
  return clamp(
    much * ease(k, 0, by) +
      (1 - much) * k ** 2.1 -
      TAKES.flickers.reduce(
        (sum, it) => sum + it.by * bump(k, it.from, it.to),
        0,
      ),
  );
}
const catchesAt = (m: Moment) => m.says(0) + CATCHES;
const LIGHTS_IT: TailPose = { bends: [-13, 14, 52, 92, 112] };
/** In its paw the flame stands up, a little away from its cheek, and lags
 *  behind each swing: so many degrees. */
const FLAME = { leans: 24, lags: 11, most: 42 } as const;
const burnsInPaw = (m: Moment) => {
  const before = woundUp({ ...m, t: m.t - 0.08 }),
    lags = (FLAME.lags * (woundUp(m) - before)) / 0.08;
  return {
    t: m.t,
    // (The arm swings to the right: the flame stays behind, to the left.)
    leans: FLAME.leans - clamp(lags, -FLAME.most, FLAME.most),
    caught: burning(m.t - catchesAt(m)),
  };
};
const TERRIFIED = { mood: "surprised", afraid: true } as const;
/** Its eyes are on the nut, from here on the oven, and wide on the nut again
 *  while that burns, until it dares: then it squeezes them shut. */
const TO_THE_OVEN = 0.4;
/** Its head, in degrees. */
const AFRAID = -13;
const throwsAt = (m: Moment) => m.says(0) + THROWS.goes,
  daresAt = (m: Moment) => m.says(0) + THROWS.third - 0.1;
const looksAt = (m: Moment) =>
  m.t < TO_THE_OVEN ? "down" : m.t < m.says(0) - 0.05 ? "left" : "right";
/** How far its arm is back, 0 to 1. */
const woundUp = (m: Moment) => {
  const says = [m.says(0), m.says(1), m.says(0) + THROWS.third];
  return FURTHER.reduce(
    (k, to, i) => mix(k, to, ease(m.t, says[i] - 0.06, says[i] + 0.2)),
    0,
  );
};
/** At its side, then back in the flame, then over its shoulder. */
const nutArm = (k: number): ArmPose["bones"] => {
  const { bones } = winds.arms![1],
    [dips] = FURTHER,
    [from, to, share] =
      k < dips
        ? [{ upper: -10, fore: -20 }, DIPS, k / dips]
        : [DIPS, bones, (k - dips) / (1 - dips)];
  return {
    upper: mix(from.upper, to.upper, share),
    fore: mix(from.fore, to.fore, share),
  };
};
/** Where the nut is, `flies` seconds after it left the paw. */
const thrownFrom = (flies: number): Place => ({
  x: PYRANDA_ALONE.x + LETS_GO.x - 4.2 * flies,
  y: PYRANDA_ALONE.y + 0.01,
  up: LETS_GO.up + 3.4 * flies,
});
/** The arm that threw, straight out and then down to its side. */
const swungPast = (it: ArmPose, goesOn: number, hangs: number): ArmPose => {
  const { past } = FOLLOWS.arm,
    [from, rest] = [it.bones!, posesOf("pyranda").side.hangs],
    at = (bone: "upper" | "fore") =>
      mix(mix(from[bone], past[bone], goesOn), rest[bone], hangs);
  return { ...it, bones: { upper: at("upper"), fore: at("fore") } };
};
const throwsIt: Motion = {
  who(m) {
    const { t } = m,
      goes = throwsAt(m),
      off = goes + THROWS.off,
      // (Its arm comes through under its shoulder, and the nut leaves it.)
      swings = ease(t, goes - THROWS.swings, off),
      after = t - off,
      goesOn = ease(after, 0, FOLLOWS.arm.at),
      hangs = ease(after, FOLLOWS.arm.sinks, FOLLOWS.arm.hangs),
      ducks = ease(after, FOLLOWS.ducks.from, FOLLOWS.ducks.to),
      k = woundUp(m),
      quiet = t < m.says(0) - 0.1,
      looks = t < daresAt(m),
      far = { upper: 55, fore: 40 };
    const [ahead, nut] = winds.arms!;
    return {
      pyranda: {
        ...{ anew: true, mouth: quiet ? "eek" : winds.mouth },
        whenQuiet: "eek",
        fire:
          t < off
            ? {
                ...burnsInPaw(m),
                arm: "armR",
                // (Thrown to the left: it lies back to the right.)
                leans: mix(burnsInPaw(m).leans, 95, swings),
              }
            : undefined,
        tail: tailThrough(
          [
            { at: -1, pose: tailOf("pyranda", "rests") },
            { at: m.says(0) - 0.25, over: 0.4, pose: LIGHTS_IT },
            // (It stays against the shell until that has taken.)
            { at: catchesAt(m) + 0.26, over: 0.4, pose: TAILS.counters },
            { at: goes, over: 0.3, pose: TAILS.streams },
            { at: off + 0.26, over: 0.36, pose: TAILS.counters },
            { at: off + 0.62, over: 0.4, pose: TAILS.low },
          ],
          t,
        ),
        ...(looks ? { ...TERRIFIED, gaze: looksAt(m) } : { mood: winds.mood }),
        arms: turning(
          [
            {
              ...ahead,
              bones: {
                upper: mix(far.upper, ahead.bones.upper, k),
                fore: mix(far.fore, ahead.bones.fore, k),
              },
            },
            { ...nut, bones: nutArm(k), nut: undefined },
          ],
          [...letsGo.arms!],
          swings,
        ).map((it, i) =>
          i === 1 && after > 0 ? swungPast(it, goesOn, hangs) : it,
        ),
        act(s) {
          // (A blink before each look, and into the squeeze "hurt" has.)
          if (looks)
            s.shut(
              winksAt(t, [TO_THE_OVEN, m.says(0) - 0.05, daresAt(m) + 0.02]),
            );
          leansBack(
            s,
            mix(2 * k + 1.5 * unsure(t) * k, THROWN.leans, swings) +
              FOLLOWS.trunk.on *
                ease(after, -0.1, FOLLOWS.trunk.at) *
                (1 - ease(after, FOLLOWS.trunk.at, FOLLOWS.trunk.back)) +
              (FOLLOWS.trunk.rests - THROWN.leans) *
                ease(after, FOLLOWS.trunk.at, FOLLOWS.trunk.back),
          );
          // (Its head drawn back in fear, until it dares.)
          bows(
            s,
            AFRAID * (1 - ease(t, m.says(0) - 0.2, m.says(0) + 0.1)) +
              mix(31 * k, THROWN.bows, swings) +
              FOLLOWS.ducks.by * ducks,
          );
          s.squash(1 + 0.03 * ducks, 1 - 0.05 * ducks);
          // (Back in the throw, forward past their place when it stops, then low.)
          const { lag, at, back, settle } = FOLLOWS.ears;
          s.p.ears.rotation -=
            s.side *
            (0.42 +
              lag * bump(after, -0.1, at + 0.06) -
              1.5 * lag * bump(after, at, back + 0.3) +
              1.6 * lag * ease(after, back + 0.2, settle));
          wavers(s, t, quiet ? 0.5 : 0.25);
        },
      },
    };
  },
  scene(m, _, { burningNut }) {
    const off = throwsAt(m) + THROWS.off;
    if (m.t < off) return {};
    return {
      things: [
        burningNut(thrownFrom(m.t - off), {
          t: m.t,
          flies: {
            was: (ago) => thrownFrom(m.t - off - ago),
            since: m.t - off,
          },
          rolls: -500 * (m.t - off),
        }),
      ],
    };
  },
  over(c, t, _, { lens }) {
    const shot = theShot(35),
      off = throwsAt(momentAt(shot, linesIn(shot), t)) + THROWS.off;
    drawNutTrail(c, lens, t, {
      at: (then) => thrownFrom(then - off),
      ...{ from: off, until: 99 },
    });
  },
  faces: {
    pyranda: [
      { ...TERRIFIED, gaze: "down" },
      { ...TERRIFIED, gaze: "left" },
      { ...TERRIFIED, gaze: "right" },
      { mood: "hurt" },
    ],
  },
};

const NUT_IN_SIGHT = [
  [-1, "right"],
  [0.16, "up-right"],
  [0.42, "up"],
  [0.84, "up-left"],
] as const;
/** Over everybody's heads, into the fire. */
const overThemAll: Motion = {
  nears: 0.1,
  // Voltkit's eyes go with it, up and over.
  who: ({ t }) => ({
    voltkit: {
      ...{ mood: "worried", afraid: true, mouth: "shout" },
      ...{ stares: true, gaze: since(NUT_IN_SIGHT, t) },
      // (Its head goes down between its shoulders as it passes over.)
      act(s) {
        s.p.head.y += 3.5 * ease(t, 0.3, 0.6);
      },
    },
  }),
  faces: {
    voltkit: NUT_IN_SIGHT.map(([, gaze]) => ({
      ...{ mood: "worried", afraid: true, gaze },
    })),
  },
  scene: ({ t }, _, ready) => ({
    things: [
      ready.box(9, onBench(PUSHED[33])),
      ...pushedThings(ready, PUSHED[33]),
      ready.burningNut(...lobbedNut(t)),
    ],
  }),
  over: (c, t, _, { lens }) =>
    drawNutTrail(c, lens, t, {
      at: (then) => nutOverThem(then / NUT_FLIES),
      ...{ from: 0, until: 99 },
    }),
};

export const CHASE_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 24: bolts, 25: lunges, 26: backsAway, 27: sparkDart, 28: allWhite },
  ...{ 32: whichOne, 34: tooLate, 35: throwsIt, 36: overThemAll },
};
