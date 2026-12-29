/** The chase, from the lunge to the burning nut in the air: shots 25 to 28 and
 *  30 to 36. (24, 29 and 37 move by themselves: shots/chase.ts, slam.ts.) */
import { both, posesOf, SIDE } from "../../../../engine/arm-poses";
import type { ArmPose } from "../../../../engine/arms";
import { tuckedLegs } from "../../../../engine/legs";
import { newCanvas } from "../../../../engine/paint";
import type { TailPose } from "../../../../engine/tail-chain";
import { tailThrough } from "../../../../engine/tail-moves";
import { tailOf, TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, jolt, mix } from "../../../../engine/time";
import { bolt } from "../../../../props/skills";
import { poseIn } from "../../cast/line-pose";
import { bows, leansBack } from "../../cast/leaning";
import { MOSSLOTH_LINES } from "../../cast/mossloth-poses";
import { PYRANDA_LINES } from "../../cast/pyranda-poses";
import { VOLTKIT_LINES } from "../../cast/voltkit-poses";
import {
  BENCH,
  floor,
  LONE_NUT,
  MOSSLOTH,
  onBench,
  PYRANDA_ALONE,
  SACK,
  VOLTKIT_FLOURED,
} from "../../kitchen-map";
import { drawEmbers } from "../../kitchen/embers";
import { drawFlourFalling } from "../../kitchen/flour-burst";
import { lands, type Place } from "../../kitchen/lens";
import { drawNutTrail } from "../../kitchen/nut-trail";
import { theShot } from "../../plan/timed";
import { bagStays } from "../../shots/bag-stays";
import { overFlour } from "../../shots/over-flour";
import {
  AT_THE_HALT,
  BOX_HALTS,
  BY_THE_OVEN,
  darts,
  IN_THE_AIR,
  plowedUp,
  SLIPS_ON,
} from "../../shots/toward-oven";
import { linesIn } from "../lines";
import { momentAt, type Moment } from "../moment";
import type { Motion } from "../motion";
import { armsThrough, shivers, since, trucked, walks, winksAt } from "../moves";

/** Runs with the box; behind it Voltkit takes off, and lands too short: on both
 *  feet, down over them, and up again with its arms still out. */
const LUNGES = { off: 0.35, down: 1.15, up: 1.5 } as const;
const onItsFeet = poseIn(VOLTKIT_LINES, 27);
const lunges: Motion = {
  who({ t, lasts }, still) {
    const { at } = still("cindrake"),
      flees = walks(
        "cindrake",
        {
          ...{ from: at.x + 0.3, to: AT_THE_HALT, facing: "left", ramp: 0.01 },
          ...{ start: -0.4, end: lasts + 0.05, pace: "run" },
        },
        t,
      ),
      k = clamp((t - LUNGES.off) / (LUNGES.down - LUNGES.off)),
      x = mix(1.98, 1.2, ease(t, -0.35, LUNGES.down + 0.15)),
      up = 0.3 * 4 * k * (1 - k),
      landed = t >= LUNGES.down,
      deep =
        ease(t, LUNGES.down - 0.04, LUNGES.down + 0.08) *
        (1 - ease(t, LUNGES.down + 0.1, LUNGES.up)),
      again = jolt(t, LUNGES.up - 0.1, 13, 6);
    return {
      cindrake: { at: { ...at, x: flees.along }, legs: flees.legs },
      voltkit: {
        ...{ at: floor(x, 2.1), lifted: up },
        ...(landed
          ? { anew: true, legs: onItsFeet.legs, tail: TAILS.counters }
          : {}),
        act(s) {
          s.squash(1 + 0.17 * deep, 1 - 0.2 * deep);
          if (landed) {
            leansBack(s, -15 + 9 * ease(t, LUNGES.down, LUNGES.up) + again);
            bows(s, 5 * deep);
          } else s.spin(-s.side * 0.05 * (k - 0.5));
        },
      },
    };
  },
  // (After them, so that the box never leaves the picture.)
  scene: ({ t, lasts }, still) => ({
    lens: trucked(still.lens, -0.47 * ease(t, 0.15, lasts)),
  }),
};

/** The bag falls out of its arms; one nut rolls on by itself. */
const BAG_FALLS = 0.26,
  ROLLS = { from: 0.28, to: 1.2, start: { x: 3.2, y: 2.05 } } as const;
const dropsTheBag: Motion = {
  who({ t }, still) {
    const { at } = still("pyranda"),
      runs = walks(
        "pyranda",
        {
          ...{ from: 3.42, to: 5.1, facing: "right", pace: "run" },
          ...{ start: 0.3, end: 1.95 },
        },
        t,
      );
    return {
      pyranda: {
        ...{ at: { ...at, x: runs.along }, legs: runs.legs },
        ...{ tail: t < 0.4 ? TAILS.stiff : TAILS.streams },
        act(s) {
          // (Upright until it is off.)
          leansBack(s, 14 * (1 - runs.goes));
          bows(s, 8 * (1 - runs.goes));
          s.move(0, 4 * (1 - runs.goes));
          s.move(0, -0.6 * Math.abs(Math.sin(t * 16)) * runs.goes);
        },
      },
    };
  },
  scene({ t }, _, ready) {
    const falls = clamp(t / BAG_FALLS) ** 2,
      rolls =
        1 - (1 - clamp((t - ROLLS.from) / (ROLLS.to - ROLLS.from))) ** 2.2,
      hops = 0.05 * Math.abs(Math.sin(rolls * 9)) * (1 - rolls),
      [bag] = bagStays(ready);
    return {
      things: [
        ready.bag({
          ...bag.at,
          up: bag.at.up + 0.35 * (1 - falls) + 0.03 * bump(t, BAG_FALLS, 0.4),
        }),
        ...(t > ROLLS.from
          ? [
              ready.nut({
                x: mix(ROLLS.start.x, LONE_NUT.x, rolls),
                y: mix(ROLLS.start.y, LONE_NUT.y, rolls),
                up: hops,
              }),
            ]
          : []),
      ],
    };
  },
};

const SPARK = { leaves: 0.22, hits: 0.7 } as const;
/** The picture of the burst, as old as it is at the cut to the white one. */
const CUT_AT = 0.3;
const sparkDart: Motion = {
  who({ t }) {
    const casts = ease(t, SPARK.leaves - 0.1, SPARK.leaves),
      ducks = ease(t, 0.34, 0.48),
      back = jolt(t, SPARK.leaves, 20, 9);
    return {
      voltkit: {
        arms: armsThrough(
          [
            { at: -1, arms: both(SIDE.farReaches, SIDE.runs) },
            {
              ...{ at: SPARK.leaves - 0.12, over: 0.1 },
              arms: both({ upper: 90, fore: 94 }, SIDE.behind),
            },
          ],
          t,
        ),
        act(s) {
          leansBack(s, 14 * (1 - casts) + 2.5 * back);
        },
      },
      cindrake: {
        anew: true,
        flame: mix(1, 0.55, ducks),
        act(s) {
          s.squash(1 + 0.12 * ducks, 1 - 0.2 * ducks);
          s.p.head.y += 5 * ducks;
        },
      },
    };
  },
  over(c, t, { burst }, { lens }) {
    const k = (t - SPARK.leaves) / (SPARK.hits - SPARK.leaves);
    for (const [late, size, seen] of [
      [0, 7, 1],
      [0.14, 4, 0.75],
      [0.27, 2.6, 0.5],
    ] as const) {
      const own = k - late;
      if (own < 0 || k > 1.02) continue;
      const { x, y } = lands(lens, darts(own));
      bolt(
        c,
        x,
        y,
        size,
        1.25 + 0.2 * Math.sin(own * 40),
        seen * ease(own, 0, 0.06),
      );
    }
    burst(c, lens, { ...SACK, up: BENCH.tall + 0.6 }, 0.62 * (t - SPARK.hits));
  },
};
/** Nothing but flour, rolling slowly; then two eyes open in it. */
const WHITE_OUT = { rolls: 0.75, opens: 0.85, blinks: 1.45 } as const;
const allWhite: Motion = {
  nears: 0,
  who: ({ t }) => ({
    voltkit: {
      stares: true,
      act: (s) =>
        s.shut(
          Math.max(
            1 - ease(t, WHITE_OUT.opens, WHITE_OUT.opens + 0.14),
            winksAt(t, [WHITE_OUT.blinks]),
          ),
        ),
    },
  }),
  over(c, t, { burst }, { lens }) {
    const { rolls } = WHITE_OUT,
      thick = 1 - ease(t, rolls - 0.3, rolls);
    if (!thick) return;
    // (All of it is flour, so it billows from the middle, near to us.)
    const flour = newCanvas(c.canvas.width, c.canvas.height);
    flour.c.fillStyle = "#faf9f8";
    flour.c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    burst(
      flour.c,
      { ...lens, focal: lens.focal * 1.5 },
      { ...VOLTKIT_FLOURED, up: BENCH.tall + 0.35 },
      CUT_AT + 0.55 * (t / 1.8) ** 0.6,
    );
    c.save();
    c.globalAlpha = thick;
    c.drawImage(flour.canvas, 0, 0);
    c.restore();
  },
};

const LEAP = { off: 0.08, lands: 0.62, shoves: 0.86 } as const;
/** From the floor behind the cake's end up onto the bench. */
const leapsAt =
  (to: Place) =>
  (t: number): Place => {
    const k = clamp((t - LEAP.off) / (LEAP.lands - LEAP.off));
    return {
      x: mix(to.x + 0.75, to.x, k),
      y: mix(2.1, to.y, k),
      up: mix(0, to.up, k) + 0.95 * 4 * k * (1 - k) * (1 - 0.25 * k),
    };
  };
const magmaLeap: Motion = {
  who({ t }, still) {
    const it = still("cindrake");
    if (t < LEAP.lands) {
      const now = leapsAt(it.at)(t),
        ground = now.y > BENCH.front ? 0 : BENCH.tall,
        dives = ease(t, 0.3, LEAP.lands);
      return {
        cindrake: {
          ...{ anew: true, box: undefined, mouth: "agape", flame: 1.6 },
          ...{
            at: { ...now, up: ground },
            lifted: Math.max(0, now.up - ground),
          },
          ...{ legs: t > LEAP.off ? tuckedLegs("left") : undefined },
          arms: both({ upper: 84, fore: 118 }, { upper: 74, fore: 108 }),
          tail: TAILS.streams,
          act(s) {
            leansBack(s, mix(10, -16, dives));
            const crouches = 1 - ease(t, 0, LEAP.off + 0.06);
            s.squash(0.95 + 0.12 * crouches, 1.08 - 0.2 * crouches);
          },
        },
      };
    }
    const hits = bump(t, LEAP.lands - 0.02, LEAP.lands + 0.22),
      shoves = ease(t, LEAP.shoves - 0.08, LEAP.shoves + 0.08);
    return {
      cindrake: {
        box: t < LEAP.shoves ? it.box : undefined,
        act(s) {
          s.squash(1 + 0.12 * hits, 1 - 0.16 * hits);
          leansBack(s, 7 * (1 - shoves) - 3 * shoves);
          bows(s, -5 * (1 - shoves));
        },
      },
    };
  },
  scene({ t }, still, { box }) {
    const free = t < LEAP.lands || t >= LEAP.shoves,
      own = Math.max(0, t - LEAP.shoves);
    return {
      things: free ? [box(9, onBench(BOX_HALTS - 1.5 * own))] : [],
    };
  },
  over(c, t, _, { lens }) {
    drawEmbers(c, lens, t, {
      at: leapsAt(onBench(AT_THE_HALT)),
      ...{ from: LEAP.off, until: LEAP.lands },
    });
    drawFlourFalling(c, t + 1, 0.35);
  },
  faces: { cindrake: [{ mood: "determined" }] },
};

/** Heels in the flour; Mossloth goes by, one step on. */
const PLOWS = { from: 2.1, to: 0.95, still: 1.75 } as const;
const plowsX = (t: number, lasts: number) =>
  mix(PLOWS.from, PLOWS.to, t / lasts);
const stopTheBox: Motion = {
  who({ t, lasts }) {
    const steps = walks(
      "mossloth",
      {
        ...{ from: MOSSLOTH[0].x, to: MOSSLOTH[1].x, facing: "right" },
        ...{ start: 1.0, end: 1.6 },
      },
      t,
    );
    return {
      voltkit: {
        at: onBench(plowsX(t, lasts), 1),
        sways: { t, by: (then) => 7 * Math.sin(then * 21) },
        act(s) {
          s.move(0.5 * Math.sin(t * 39), 0.45 * Math.sin(t * 31));
          bows(s, 3 * Math.sin(t * 15));
        },
      },
      mossloth: {
        at: floor(steps.along, MOSSLOTH[1].y),
        ...{ legs: steps.legs, arms: steps.arms, act: steps.act },
      },
    };
  },
  scene({ t, lasts }, still, ready) {
    const x = plowsX(t, lasts);
    return {
      lens: trucked(still.lens, 0.75 * (x - PLOWS.still) + 0.05),
      things: [...bagStays(ready), plowedUp(ready, x, t)],
      covers: overFlour({ tracks: [x + 0.1, 4] }).covers(ready),
    };
  },
  over: (c, t) => drawFlourFalling(c, t, 0.5),
};

const LOOKS_AT = { cake: 0.55, back: 1.05, us: 1.48 } as const;
const whichOne: Motion = {
  who({ t }) {
    const left = { anew: true, gaze: undefined, ...poseIn(MOSSLOTH_LINES, 32) },
      turns = Object.values(LOOKS_AT);
    const { act, ...pose } =
      since<typeof left | { act?: undefined }>(
        [
          [-1, left],
          [LOOKS_AT.cake, { ...left, facing: "right" }],
          [LOOKS_AT.back, left],
          [LOOKS_AT.us, {}],
        ],
        t,
      ) ?? {};
    return {
      mossloth: {
        ...pose,
        act(s) {
          act?.(s);
          s.shut(0.9 * winksAt(t, turns));
        },
      },
    };
  },
  faces: { mossloth: [{ mood: "gentle" }] },
};

/** Its heels hardly slow it: from x to x. */
const SLIPS = { from: SLIPS_ON + 0.24, to: SLIPS_ON - 0.24 } as const;
const onlyOne: Motion = {
  nears: 0.1,
  who({ t, lasts }) {
    return {
      voltkit: {
        at: onBench(mix(SLIPS.from, SLIPS.to, t / lasts), 1),
        sways: { t, by: (then) => 7 * Math.sin(then * 21) },
        act(s) {
          s.move(0.6 * Math.sin(t * 37), 0.4 * Math.sin(t * 29));
          bows(s, 3 * Math.sin(t * 15));
        },
      },
    };
  },
  scene({ t, lasts }, still, ready) {
    const x = mix(SLIPS.from, SLIPS.to, t / lasts);
    return {
      lens: trucked(still.lens, x - SLIPS_ON),
      things: [plowedUp(ready, x, t)],
      covers: overFlour({ tracks: [x + 0.1, 1] }).covers(ready),
    };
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
            { at: 0.28, arms: still("mossloth").arms ?? [], over: 0.5 },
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
const THROWS = { third: 1.82, goes: 2.02, off: 0.1 } as const,
  FURTHER = [0.42, 0.74, 1] as const;
const winds = poseIn(PYRANDA_LINES, 35),
  letsGo = poseIn(PYRANDA_LINES, 35, 1);
/** On the first "sorry" its arm goes straight back to its own tail's flame,
 *  which comes up to meet it: the nut catches there. */
const DIPS = { upper: -92, fore: -84 } as const;
const CATCHES = 0.24;
const catchesAt = (m: Moment) => m.says(0) + CATCHES;
const LIGHTS_IT: TailPose = { bends: [-13, 6, 35, 72, 94] };
/** In its paw the flame stands up, a little away from its cheek, and lags
 *  behind each swing; thrown, it lies back along its path. */
const FLAME_LIES = { held: 16, flies: 122, lags: 5 } as const;
const burnsInPaw = (m: Moment) => {
  const before = woundUp({ ...m, t: m.t - 0.06 });
  return {
    t: m.t,
    turn: FLAME_LIES.held,
    // (The arm swings to the right: its tips stay behind, to the left.)
    bends: (-FLAME_LIES.lags * (woundUp(m) - before)) / 0.06,
    caught: ease(m.t, catchesAt(m), catchesAt(m) + 0.16),
  };
};
const throwsAt = (m: Moment) => m.says(0) + THROWS.goes;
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
const throwsIt: Motion = {
  who(m) {
    const { t } = m,
      goes = throwsAt(m);
    if (t >= goes + 0.06)
      return {
        pyranda: {
          ...{ anew: true, ...letsGo },
          fire:
            t < goes + THROWS.off
              ? { ...burnsInPaw(m), arm: "armR", turn: FLAME_LIES.flies }
              : undefined,
          act(s) {
            letsGo.act?.(s);
            leansBack(s, -4 * bump(t, goes, goes + 0.4));
          },
        },
      };
    const k = woundUp(m),
      looks = t < m.says(0) - 0.1,
      far = { upper: 55, fore: 40 };
    const [ahead, nut] = winds.arms!;
    return {
      pyranda: {
        ...{ anew: true, mouth: looks ? "flat" : winds.mouth },
        fire: { ...burnsInPaw(m), arm: "armR" },
        tail: tailThrough(
          [
            { at: -1, pose: tailOf("pyranda", "rests") },
            { at: m.says(0) - 0.25, over: 0.4, pose: LIGHTS_IT },
            { at: catchesAt(m) + 0.14, over: 0.4, pose: TAILS.counters },
          ],
          t,
        ),
        mood: looks ? "worried" : winds.mood,
        arms: [
          {
            ...ahead,
            bones: {
              upper: mix(far.upper, ahead.bones.upper, k),
              fore: mix(far.fore, ahead.bones.fore, k),
            },
          },
          {
            ...{ ...nut, bones: nutArm(k) },
            nut: undefined,
          },
        ],
        act(s) {
          s.shut(ease(t, m.says(0) - 0.25, m.says(0) - 0.1));
          leansBack(s, 14 * k + 1.5 * Math.sin(t * 9) * k);
          bows(s, -4 * k);
          s.p.ears.rotation -= s.side * 0.3;
          shivers(s, t, looks ? 0.5 : 0.25);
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
          ...{
            t: m.t,
            turn: FLAME_LIES.flies,
            fast: ease(m.t, off, off + 0.3),
          },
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
  faces: { pyranda: [{ mood: "worried" }, { mood: "hurt" }] },
};

/** Over everybody's heads, toward the fire. */
const overThemAll: Motion = {
  nears: 0.1,
  scene({ t, lasts }, _, ready) {
    const k = t / lasts,
      at = {
        x: mix(10.6, 0.5, k ** 0.85),
        y: mix(IN_THE_AIR.y + 0.05, 1.3, k),
        up: 1.62 + 1.35 * Math.sin(Math.PI * (0.12 + 0.62 * k)) - 0.75 * k,
      };
    return {
      things: [
        ...bagStays(ready),
        ready.box(9, onBench(BY_THE_OVEN.box - 0.25 * k)),
        ready.burningNut(at, { t, turn: mix(30, 55, k), fast: 1 }),
      ],
    };
  },
};

export const CHASE_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 25: lunges, 26: dropsTheBag, 27: sparkDart, 28: allWhite },
  ...{ 30: magmaLeap, 31: stopTheBox, 32: whichOne, 33: onlyOne },
  ...{ 34: tooLate, 35: throwsIt, 36: overThemAll },
};
