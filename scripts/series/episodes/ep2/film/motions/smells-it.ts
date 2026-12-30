/** Cindrake rages, until it smells what its fire has done to one chestnut: out
 *  of the bag, a bite, and onto the cake with it. Shots 44 and 45. */
import type { ArmPose } from "../../../../engine/arms";
import { arm, both, FRONT, SIDE } from "../../../../engine/arm-poses";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../../engine/time";
import { drawGlint } from "../../../../props/glint";
import { CINDRAKE_LINES } from "../../cast/cindrake-poses";
import { bows, leansBack, tilts } from "../../cast/leaning";
import { poseIn } from "../../cast/line-pose";
import { BAG, BENCH } from "../../kitchen-map";
import { lands, type Place } from "../../kitchen/lens";
import { drawSweetSmell } from "../../kitchen/sweet-smell";
import { bagStays } from "../../shots/bag-stays";
import { BY_THE_CAKE, COMES_UP, spoonLies } from "../../shots/butter";
import { linesIn } from "../lines";
import { momentAt, type Moment } from "../moment";
import type { Change, Motion } from "../motion";
import { armsThrough, shutFrom, walks, wavers, winksAt } from "../moves";
import { theShot } from "../../plan/timed";

/** Over the bag: there the smell comes from. */
const OUT_OF_THE_BAG: Place = { ...BAG, up: BENCH.tall + 0.34 };

const RAGES = poseIn(CINDRAKE_LINES, 44),
  OOH = poseIn(CINDRAKE_LINES, 44, 1);
/** Seconds of 44 about the "...ooh", and the turn: its nose pulls it along. */
const SMELLS = { rises: 0.75, sinks: 0.3 } as const,
  FOLLOWS = { turns: 4, side: 4.1, by: 0.62, lasts: 1 } as const;
/** It turns outward as its arm comes down: never over its face. */
const SPOON = { up: -30, hangs: 150 - 360 } as const;
const smellsAt = (m: Moment) => m.says(3) - 0.35;
/** Its nose from its feet, in units: to us, and to the side. */
const NOSE = { front: { y: -0.03, up: 0.47 }, side: { y: -0.27, up: 0.5 } };
/** Where it goes, along the picture. */
const goesAfterIt = (t: number) =>
  walks(
    "cindrake",
    {
      ...{ from: -COMES_UP.y, to: -COMES_UP.y + FOLLOWS.by, facing: "right" },
      ...{ start: FOLLOWS.side, end: FOLLOWS.side + FOLLOWS.lasts },
    },
    t,
  );
const rages: Motion = {
  who(m) {
    const { t } = m,
      guys = m.says(1) - 0.1,
      smells = smellsAt(m),
      up = ease(t, 0, 0.45),
      calm = ease(t, smells - 0.25, smells + 0.4),
      sinks = ease(t, smells, smells + SMELLS.sinks),
      opens = t > smells;
    if (t > FOLLOWS.side) {
      const way = goesAfterIt(t);
      return {
        cindrake: {
          ...{ anew: true, facing: "right", mood: "surprised", mouth: "small" },
          ...{ at: { ...COMES_UP, y: -way.along }, legs: way.legs },
          ...{ arms: both(SIDE.farHangs, SIDE.hangs), tail: TAILS.rests },
          ...{ spoon: { arm: "armR", turn: 150 }, flame: 0.85 },
          act(s) {
            way.act?.(s);
            bows(s, -8);
            s.shut(shutFrom(t, FOLLOWS.turns, FOLLOWS.side));
          },
        },
      };
    }
    const sniffs =
      bump(t, smells + 0.1, smells + 0.26) +
      bump(t, smells + 0.3, smells + 0.46);
    return {
      cindrake: {
        at: { ...COMES_UP, x: mix(COMES_UP.x - 0.4, COMES_UP.x, up) },
        // (Whoever it means sits there, all white.)
        ...(t > guys && t < guys + 0.75 ? { gaze: "right" } : {}),
        ...(opens
          ? { mood: OOH.mood, gaze: "right", mouth: OOH.mouth, tail: OOH.tail }
          : {}),
        flame: mix(mix(0.8, 2 + 0.12 * Math.sin(t * 23), up), 0.8, calm),
        arms: armsThrough(
          [
            { at: -1, arms: RAGES.arms! },
            { at: smells, arms: OOH.arms!, over: SMELLS.sinks },
          ],
          t,
        ),
        spoon: {
          arm: "armL",
          turn:
            mix(SPOON.up, SPOON.hangs, sinks) +
            9 * Math.sin(t * 16) * (1 - calm),
        },
        act(s) {
          wavers(s, t, 0.7 * m.effort("cindrake") * (1 - calm));
          s.move(0, -2.4 * Math.abs(Math.sin(t * 7)) * (1 - up));
          // (Its brow opens behind a blink; its nose goes to where it comes
          //  from, sniffs twice, and its head goes along.)
          s.shut(winksAt(t, [smells, FOLLOWS.turns]));
          s.p.head.y -= 1.8 * sniffs + 1.5 * calm;
          tilts(s, 7 * ease(t, smells + 0.1, smells + 0.7));
          s.p.head.x += 1.5 * calm;
        },
      },
    };
  },
  over(c, t, _, { lens }) {
    const shot = theShot(44),
      smells = smellsAt(momentAt(shot, linesIn(shot), t)),
      side = t > FOLLOWS.side,
      { y, up } = side ? NOSE.side : NOSE.front;
    drawSweetSmell(c, lens, t, {
      from: OUT_OF_THE_BAG,
      nose: {
        ...{ x: COMES_UP.x, up },
        y: (side ? -goesAfterIt(t).along : COMES_UP.y) + y,
      },
      tip: ease(t, smells - SMELLS.rises, smells),
    });
  },
  faces: {
    cindrake: [
      { mood: "determined", gaze: "right" },
      { mood: "surprised", gaze: "right" },
      { mood: "surprised" },
    ],
  },
};

/** Up onto the bench's end from the floor before it, in the first pictures. */
const LEAPS_UP = { from: { x: 4.45, y: 0.36, up: 0 }, lands: 0.2 } as const;
/** Behind the small cake: from there it gets into the bag. */
const BY_THE_BAG = { x: 3.61, y: 0.5, up: BENCH.tall } as const;
/** Seconds of 45: the spoon down · over to the bag, a paw in it, the nut out ·
 *  the bite · it chews · stars: a hop back to its place · with its paw the nut
 *  goes onto the cake · and it is proud of it. */
const EATS = {
  ...{ down: 0.34, lies: 0.43, goes: 0.42, there: 0.66 },
  ...{ dips: 0.6, in: 0.8, out: 0.86, smells: 1.04 },
  ...{ opens: 1.12, bites: 1.3, gone: 1.42 },
  chews: [1.56, 1.82, 2.08],
  ...{ stars: 2.3, hops: 2.34, home: 2.64 },
  ...{ over: 2.84, lands: 3.5, turns: 3.66, round: 3.74 },
} as const;
const LOW = { upper: 34, fore: 44 },
  WAITS = { upper: 50, fore: 118 },
  ON_THE_WAY = { upper: 84, fore: 118 },
  INTO_THE_BAG = { upper: 88, fore: 58 },
  /** Before its nose, and at its mouth. */
  SMELLED = { upper: 58, fore: 118 },
  AT_THE_MOUTH = { upper: 62, fore: 142 },
  SHOWN = { upper: 52, fore: 100 },
  ONTO_THE_CAKE = { upper: 58, fore: 40 };
const NUT = { big: 1, sunk: 0.3 } as const;
const near = (bones: ArmPose["bones"]): ArmPose => arm("armR", bones),
  far = arm("armL", SIDE.farBehind);
/** Its feet, at `t`: never through the cake, which it goes round. */
function eatsAt(t: number): Place {
  const { goes, there, hops, home } = EATS;
  if (t < LEAPS_UP.lands) {
    const k = clamp((t + 0.03) / LEAPS_UP.lands),
      { from } = LEAPS_UP;
    return {
      x: mix(from.x, BY_THE_CAKE.x, k),
      y: mix(from.y, BY_THE_CAKE.y, k),
      up: mix(0, BY_THE_CAKE.up, k) + 0.5 * k * (1 - k),
    };
  }
  const [k, up] =
    t < hops
      ? [ease(t, goes, there), 0]
      : [1 - clamp((t - hops) / (home - hops)), 0.2 * bump(t, hops, home)];
  return {
    x: mix(BY_THE_CAKE.x, BY_THE_BAG.x, clamp(k * 1.7)),
    y: mix(BY_THE_CAKE.y, BY_THE_BAG.y, clamp(k * 1.7 - 0.7)),
    up: BY_THE_CAKE.up + up,
  };
}
const eatsArms = (t: number) =>
  armsThrough(
    [
      { at: -1, arms: [arm("armL", LOW), near(WAITS)] },
      { at: EATS.down, arms: [far, near(ON_THE_WAY)], over: 0.24 },
      { at: EATS.dips, arms: [far, near(INTO_THE_BAG)], over: 0.18 },
      { at: EATS.out, arms: [far, near(SMELLED)], over: 0.18 },
      { at: EATS.opens, arms: [far, near(AT_THE_MOUTH)], over: 0.16 },
      { at: EATS.gone, arms: [far, near(SHOWN)], over: 0.22 },
      {
        ...{ at: EATS.over, over: EATS.lands - EATS.over - 0.06 },
        arms: [far, near(ONTO_THE_CAKE)],
      },
      { at: EATS.lands + 0.04, arms: [far, near(SIDE.hangs)], over: 0.2 },
    ],
    t,
  ).map((it) =>
    it.arm === "armR" && t > EATS.in && t < EATS.lands
      ? { ...it, nut: { ...NUT, bitten: t > EATS.bites } }
      : it,
  );
function eats(t: number): Change {
  const at = eatsAt(t),
    { down, bites, stars, home, over, turns } = EATS;
  if (t < down) {
    const k = ease(t, 0.08, down - 0.02),
      landed = bump(t, LEAPS_UP.lands - 0.03, LEAPS_UP.lands + 0.12);
    return {
      at,
      // (Its far paw is the one that had the spoon.)
      arms: [
        arm("armL", {
          upper: mix(74, LOW.upper, k),
          fore: mix(112, LOW.fore, k),
        }),
        near(WAITS),
      ],
      spoon: { arm: "armL", turn: mix(-38, -92, k) },
      act(s) {
        bows(s, 9 * k);
        s.squash(1 + 0.05 * landed, 1 - 0.08 * landed);
      },
    };
  }
  if (t > EATS.round) {
    const { act, ...proud } = poseIn(CINDRAKE_LINES, 46);
    return {
      ...{ anew: true, ...proud, at, mouth: "own" },
      arms: armsThrough(
        [
          { at: -1, arms: both(FRONT.hangs) },
          { at: EATS.round, arms: both(FRONT.out), over: 0.22 },
        ],
        t,
      ),
      act(s) {
        act?.(s);
        s.shut(shutFrom(t, turns, EATS.round));
      },
    };
  }
  const chews = Math.max(...EATS.chews.map((it) => bump(t, it, it + 0.22))),
    hears = t < stars,
    dips = bump(t, EATS.dips, EATS.out + 0.1),
    opens = t > EATS.opens && t < bites,
    lands = bump(t, home - 0.03, home + 0.18),
    lays = ease(t, over, EATS.lands - 0.1) * (1 - ease(t, EATS.lands, turns)),
    beams = ease(t, stars, stars + 0.12);
  return {
    at,
    ...(hears ? { mood: "surprised" } : {}),
    mouth: opens ? "agape" : hears && t > EATS.out ? "small" : "own",
    ...(hears && !opens && t > EATS.gone ? { mouth: "shut" } : {}),
    arms: eatsArms(t),
    flame: 1 + 0.35 * bump(t, stars, over),
    act(s) {
      bows(
        s,
        9 * (1 - ease(t, down, 0.55)) +
          7 * dips -
          5 * bump(t, EATS.opens, EATS.gone) +
          7 * lays,
      );
      leansBack(s, 4 - 9 * dips - 13 * lays);
      s.p.head.y += 1.6 * chews;
      s.squash(1 + 0.03 * chews + 0.08 * lands, 1 - 0.03 * chews - 0.1 * lands);
      s.shut(
        Math.max(
          0.55 * bump(t, EATS.chews[0] - 0.1, stars),
          winksAt(t, [stars]),
          shutFrom(t, turns, EATS.round),
        ),
      );
      s.move(0, -1.4 * beams * bump(t, EATS.lands, EATS.lands + 0.2));
    },
  };
}
const oneBite: Motion = {
  nears: 0.05,
  who: ({ t }) => ({ cindrake: eats(t) }),
  scene({ t }, _, ready) {
    return {
      things: [
        ...bagStays(ready),
        ...(t < EATS.down
          ? []
          : [spoonLies(ready, 1 - ease(t, EATS.down, EATS.lies))]),
        // (In, a little too deep, and up again: icing gives.)
        ...(t < EATS.lands
          ? []
          : [
              ready.nutOnCake(
                ease(t, EATS.lands - 0.05, EATS.lands + 0.08) +
                  0.3 * bump(t, EATS.lands + 0.04, EATS.lands + 0.24),
              ),
            ]),
      ],
    };
  },
  over(c, t, _, { lens }) {
    const at = eatsAt(t);
    // (Out of the bag until the nut is, and then from that.)
    drawSweetSmell(c, lens, t, {
      from: OUT_OF_THE_BAG,
      nose: { x: at.x, y: at.y + 0.27, up: at.up + 0.5 },
      tip: 1,
      leaves: ease(t, EATS.out - 0.1, EATS.out + 0.3),
    });
    const { x, y, size } = lands(lens, { ...at, up: at.up + 0.6 });
    for (const [late, away, up] of [
      [0, 0.42, 0.12],
      [0.14, -0.4, 0.2],
    ] as const)
      drawGlint(c, t, EATS.stars + late, {
        ...{ x: x + away * size, y: y - up * size, size: size / 260 },
      });
  },
  faces: { cindrake: [{ mood: "surprised" }] },
};

export const SMELLS_IT_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 44: rages, 45: oneBite },
};
