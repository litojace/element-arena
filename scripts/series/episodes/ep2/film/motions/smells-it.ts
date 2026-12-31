/** Cindrake rages, until it smells what its fire has done to one chestnut: out
 *  of the bag, a bite, and onto the cake with it. Shots 44 and 45. */
import { fromItsFeet, minus, pawAt, type Aside } from "../../cast/paw-onto";
import { DEEP, overTheIcing } from "../../cast/on-the-icing";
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
import { AS_IN_THE_BAG, nutOnPaw } from "../../cast/held-nut";
import { BITES_FROM } from "../../shots/butter";
import { theShot } from "../../plan/timed";

/** Over the bag: there the smell comes from. */
const OUT_OF_THE_BAG: Place = { ...BAG, up: BENCH.tall + 0.29 };

const RAGES = poseIn(CINDRAKE_LINES, 44),
  OOH = poseIn(CINDRAKE_LINES, 44, 1);
/** Seconds of 44 about the "...ooh", and the turn: its nose pulls it along. */
const SMELLS = { rises: 0.75, sinks: 0.3 } as const,
  FOLLOWS = { turns: 4, side: 4.1, by: 0.28, lasts: 0.75 } as const;
/** It turns outward as its arm comes down: never over its face. */
const SPOON = { up: -30, hangs: -125, side: 118 } as const;
const smellsAt = (m: Moment) => m.says(3) - 0.35;
/** Its nose from its feet, in units: to us, and to the side. */
const NOSE = {
  front: { away: 0.35, up: 0.36 },
  side: { away: 0.37, up: 0.42 },
} as const;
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
      // (The paw is down before the spoon tips: wide of the body it would leave
      // the picture.)
      tips = ease(t, smells + 0.12, smells + 0.12 + SMELLS.sinks),
      opens = t > smells;
    if (t > FOLLOWS.side) {
      const way = goesAfterIt(t);
      return {
        cindrake: {
          ...{ anew: true, facing: "right", mood: "surprised", mouth: "small" },
          ...{ at: { ...COMES_UP, y: -way.along }, legs: way.legs },
          ...{ arms: both(SIDE.farHangs, SIDE.hangs), tail: TAILS.rests },
          ...{ spoon: { arm: "armR", turn: SPOON.side }, flame: 0.85 },
          act(s) {
            // (It gathers itself for the leap that comes in 45.)
            const sinks = ease(t, m.lasts - 0.16, m.lasts);
            way.act?.(s);
            bows(s, mix(-8, 2, sinks));
            s.squash(1 + 0.08 * sinks, 1 - 0.14 * sinks);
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
            mix(SPOON.up, SPOON.hangs, tips) +
            7 * Math.sin(t * 11) * (1 - calm),
        },
        act(s) {
          wavers(s, t, 0.7 * m.effort("cindrake") * (1 - calm));
          s.move(0, -2.4 * Math.abs(Math.sin(t * 7)) * (1 - up));
          // (Its brow opens behind a blink; its nose goes to where it comes
          //  from, sniffs twice, and its head goes along.)
          s.shut(
            Math.max(
              winksAt(t, [smells]),
              shutFrom(t, FOLLOWS.turns, FOLLOWS.side),
            ),
          );
          s.p.head.y -= 1.8 * sniffs + 1.5 * calm;
          tilts(s, 7 * ease(t, smells + 0.1, smells + 0.7));
        },
      },
    };
  },
  over(c, t, _, { lens }) {
    const shot = theShot(44),
      smells = smellsAt(momentAt(shot, linesIn(shot), t)),
      side = t > FOLLOWS.side,
      { away, up } = side ? NOSE.side : NOSE.front;
    drawSweetSmell(c, lens, t, {
      from: OUT_OF_THE_BAG,
      nose: {
        ...{ x: COMES_UP.x, up },
        y: (side ? -goesAfterIt(t).along : COMES_UP.y) - away,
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
/** (From where its nose led it in 44, past the bag and the cake before them;
 *  behind its lids, as it lands, it turns back to them.) */
const LEAPS_UP = {
  ...{ from: { x: 4.9, y: 1.22, up: 0 }, lands: 0.34, high: 0.42 },
  // (Before the small cake's middle, so that its spoon stays on our side of the
  // cake from the leap until it lies there.)
  onto: { x: 3.87, y: 0.23, up: BENCH.tall },
  turns: 0.38,
} as const;
/** Behind the bag, whose rim hides its paw in there; then a step aside, to its
 *  place by the small cake: from there its paw reaches down onto it. */
const BY_THE_BAG = { x: BY_THE_CAKE.x, y: 0.56, up: BENCH.tall } as const;
/** Seconds of 45: the spoon down, and its feet back from under it · over to the bag, a paw in it, the nut out ·
 *  the bite · it chews · stars · from behind, with its paw, the nut goes onto
 *  the cake · it hops round to us where it stands, and is proud of it. */
const EATS = {
  ...{ down: 0.5, lies: 0.62, goes: 0.5, there: 0.8 },
  ...{ dips: 0.74, in: 0.9, out: 0.95, aside: 1.12 },
  ...{ opens: 1.14, bites: 1.32, gone: 1.42 },
  chews: [1.6, 1.92],
  ...{ stars: 2.3, over: 2.76 },
  ...{ reaches: 3.06, touches: 3.4, lands: 3.5 },
  ...{ hops: 3.6, turns: 3.64, round: 3.74, home: 3.88 },
} as const;
/** (Clear of its belly: the paw opens there, and goes back behind it.) */
const LOW = { upper: 68, fore: 60 },
  WAITS = { upper: 50, fore: 118 },
  ON_THE_WAY = { upper: 84, fore: 118 },
  INTO_THE_BAG = { upper: 80, fore: 52 },
  /** Before its nose, and at its mouth: its head comes down to the nut. */
  SMELLED = { upper: 46, fore: 92 },
  AT_THE_MOUTH = { upper: 84, fore: 108 },
  SHOWN = { upper: 40, fore: 92 },
  ONTO_THE_CAKE = { upper: 46, fore: 62 };
/** Before its fingers, so that all of it is seen. */
const NUT = { big: AS_IN_THE_BAG, before: true, out: -7 } as const;
/** On the paw, and let down from it: so deep. */
const SUNK = { held: 0.5, let: 1.25 } as const;
const NUT_LET_GO = { ...NUT, sunk: SUNK.let };
/** The nut's middle at its open mouth, from its feet; and the nut lies on its
 *  side there, tip first, so that the bite is on the mouth's side. */
const AT_ITS_MOUTH: Aside = { right: -0.19, up: 0.34 },
  TIP_FIRST = -85,
  /** As the one on the cake is drawn (props/chestnuts.ts). */
  UPRIGHT = 14;
const nutTurn = (t: number) =>
  t < EATS.gone
    ? TIP_FIRST * ease(t, EATS.opens - 0.06, EATS.bites - 0.05)
    : mix(TIP_FIRST, UPRIGHT, ease(t, EATS.gone, EATS.gone + 0.3));
const near = (bones: ArmPose["bones"]): ArmPose => arm("armR", bones),
  far = arm("armL", SIDE.farBehind);
/** Its feet, at `t`: never through the cake, which it goes round. */
function eatsAt(t: number): Place {
  const { goes, there, out, aside, hops, home } = EATS,
    { from, onto, lands } = LEAPS_UP;
  if (t < lands) {
    const k = clamp((t + 0.02) / (lands + 0.02));
    return {
      x: mix(from.x, onto.x, k),
      y: mix(from.y, onto.y, k),
      up: mix(0, onto.up, k) + 4 * LEAPS_UP.high * k * (1 - k),
    };
  }
  if (t < there) {
    const k = ease(t, goes, there);
    return {
      x: mix(onto.x, BY_THE_BAG.x, clamp(k * 1.7)),
      y: mix(onto.y, BY_THE_BAG.y, clamp(k * 1.7 - 0.7)),
      up: onto.up,
    };
  }
  return {
    x: BY_THE_CAKE.x,
    y: mix(BY_THE_BAG.y, BY_THE_CAKE.y, ease(t, out, aside)),
    up: BY_THE_CAKE.up + 0.1 * bump(t, hops, home),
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
        ...{ at: EATS.over, over: EATS.reaches - EATS.over },
        arms: [far, near(ONTO_THE_CAKE)],
      },
      { at: EATS.lands + 0.03, arms: [far, near(SIDE.hangs)], over: 0.16 },
    ],
    t,
  ).map((it) =>
    it.arm === "armR"
      ? carries(
          {
            ...it,
            // (Before its chin, up at its mouth.)
            layer: t > EATS.there && t < EATS.hops ? "over" : it.layer,
            nut:
              t > EATS.in && t < EATS.reaches
                ? {
                    ...{ ...NUT, bitten: t > EATS.bites },
                    sunk: mix(
                      SUNK.held,
                      SUNK.let,
                      ease(t, EATS.over, EATS.reaches),
                    ),
                    turn: nutTurn(t),
                  }
                : undefined,
          },
          t,
        )
      : it,
  );
/** Its nut on the way onto the cake, from where it goes in: over the icing, and
 *  down onto it. From `over` to `reaches` its paw comes to where that begins. */
const carriedAt = (t: number): Aside => {
  const { reaches, touches } = EATS,
    along = ease(t, reaches, touches - 0.06),
    down = ease(t, reaches + 0.08, touches);
  return { right: -0.03 * (1 - along), up: 0.025 * (1 - down) };
};
/** The near paw goes with the nut, to its mouth and onto the cake. */
function carries(pose: ArmPose, t: number): ArmPose {
  const { nut = NUT_LET_GO } = pose,
    { opens, bites, gone, over, reaches, touches, lands } = EATS,
    holds = nutOnPaw("cindrake", nut);
  if (t < over)
    return pawAt(
      pose,
      minus(AT_ITS_MOUTH, holds),
      ease(t, opens, bites - 0.05) * (1 - ease(t, gone, gone + 0.22)),
    );
  const pressed = DEEP * ease(t, touches, lands),
    { right, up } = carriedAt(t),
    middle = fromItsFeet(
      BITES_FROM,
      BY_THE_CAKE,
      overTheIcing({ right, up: up - pressed }),
    );
  return pawAt(
    pose,
    minus(middle, holds),
    ease(t, over, reaches) * (1 - ease(t, lands + 0.03, lands + 0.16)),
  );
}
const landsAt = (t: number) =>
  bump(t, LEAPS_UP.lands - 0.03, LEAPS_UP.lands + 0.16);
/** Off the floor and over the marble's edge, as it went in 44: to the right. */
const leapsUp = (t: number, at: Place): Change => ({
  ...{ anew: true, facing: "right", mood: "surprised", mouth: "small", at },
  ...{ arms: both(SIDE.farAhead, SIDE.hangs), tail: TAILS.rests },
  spoon: { arm: "armR", turn: SPOON.side },
  act(s) {
    const landed = landsAt(t);
    s.squash(1 + 0.05 * landed, 1 - 0.08 * landed);
    s.shut(shutFrom(t, LEAPS_UP.turns, 9));
  },
});
function eats(t: number): Change {
  const at = eatsAt(t),
    { down, bites, stars, over, turns } = EATS;
  if (t < LEAPS_UP.turns) return leapsUp(t, at);
  if (t < down) {
    const k = ease(t, LEAPS_UP.turns, down - 0.02),
      landed = landsAt(t);
    return {
      ...{ at, mood: "surprised", mouth: "small" },
      // (Its far paw is the one that had the spoon.)
      arms: [
        arm("armL", {
          upper: mix(74, LOW.upper, k),
          fore: mix(112, LOW.fore, k),
        }),
        near(WAITS),
      ],
      spoon: { arm: "armL", turn: mix(-118, -92, k) },
      act(s) {
        bows(s, 9 * k);
        s.squash(1 + 0.05 * landed, 1 - 0.08 * landed);
        s.shut(shutFrom(t, 0, LEAPS_UP.turns));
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
  const chews = Math.max(...EATS.chews.map((it) => bump(t, it, it + 0.3))),
    hears = t < stars,
    // (It stays bent from the spoon to the bag, and comes up once.)
    dips = ease(t, EATS.dips, EATS.in),
    comesUp = ease(t, EATS.out, EATS.opens),
    bitesInto =
      ease(t, EATS.opens, EATS.bites - 0.02) *
      (1 - ease(t, EATS.gone, EATS.gone + 0.2)),
    opens = t > EATS.opens && t < bites,
    hop = bump(t, stars, stars + 0.26),
    lays = ease(t, over, EATS.lands - 0.1);
  return {
    at,
    ...(hears ? { mood: "surprised" } : {}),
    mouth: opens ? "agape" : hears && t > EATS.out ? "small" : "own",
    ...(hears && !opens && t >= bites ? { mouth: "shut" } : {}),
    arms: eatsArms(t),
    flame: 1 + 0.35 * bump(t, stars, over),
    act(s) {
      bows(s, (9 + 5 * dips) * (1 - comesUp) + 27 * bitesInto + 8 * lays);
      leansBack(s, mix(-4 * dips, 4, comesUp) - 6 * bitesInto - 7 * lays);
      s.p.head.y += 1.6 * chews;
      s.squash(1 + 0.03 * chews, 1 - 0.03 * chews);
      s.shut(
        Math.max(
          0.55 * bump(t, EATS.chews[0] - 0.1, stars),
          winksAt(t, [stars]),
          shutFrom(t, turns, EATS.round),
        ),
      );
      s.move(0, -4 * hop);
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
        // (On the cake's side of its paw from here on. In, a little too deep,
        //  and up again: icing gives.)
        ...(t < EATS.reaches
          ? []
          : [
              ready.nutOnCake(
                ease(t, EATS.touches, EATS.lands) +
                  0.3 * bump(t, EATS.lands, EATS.lands + 0.2),
                false,
                t < EATS.touches ? overTheIcing(carriedAt(t)) : undefined,
              ),
            ]),
      ],
    };
  },
  over(c, t, _, { lens }) {
    const at = eatsAt(t);
    const nose = {
      x: at.x,
      y: at.y + NOSE.side.away,
      up: at.up + NOSE.side.up,
    };
    // (Out of the bag until its nose is there, and then from the nut.)
    drawSweetSmell(c, lens, t, {
      ...{ from: OUT_OF_THE_BAG, nose, tip: 1 },
      leaves: ease(t, EATS.goes, EATS.there),
    });
    drawSweetSmell(c, lens, t, {
      from: { x: at.x, y: at.y + 0.3, up: at.up + 0.3 },
      nose: { ...nose, y: nose.y + 0.04 },
      tip: ease(t, EATS.out, EATS.aside),
      leaves: ease(t, EATS.aside, EATS.bites),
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
