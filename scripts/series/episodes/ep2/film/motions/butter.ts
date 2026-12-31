/** Where the butter went, and who asked for a box: shots 44 to 55. */
import { arm, both, FRONT, SIDE, turning } from "../../../../engine/arm-poses";
import type { ArmPose } from "../../../../engine/arms";
import { between } from "../../../../engine/skeleton";
import { tailBetween } from "../../../../engine/tail-moves";
import { tailOf, TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { pawsRise } from "../../cast/box-on-paws";
import { fromItsFeet, pawAt, spotOf } from "../../cast/paw-onto";
import { gripLying } from "../../cast/spoon-lying";
import { bows, tilts } from "../../cast/leaning";
import { CINDRAKE_LINES, SHRUNK, SPOON_HANGS } from "../../cast/cindrake-poses";
import { poseIn } from "../../cast/line-pose";
import { PYRANDA_LINES } from "../../cast/pyranda-poses";
import { PATTED, WHITE } from "../../cast/voltkit-poses";
import {
  BAG,
  BENCH,
  BOX_LAST,
  BOX_LAST_STANDS,
  floor,
} from "../../kitchen-map";
import { bagStays } from "../../shots/bag-stays";
import {
  ASKS_FROM,
  AS_IT_LIES,
  BY_THE_CAKE,
  HOPS_DOWN,
  IS_PROUD_FROM,
  SPOON_BY_THE_CAKE,
  shadowUnderTheSpoon,
  spoonLies,
  TAKES_IT_FROM,
} from "../../shots/butter";
import { flourLies } from "../../shots/over-flour";
import { CM } from "../../kitchen/surfaces";
import { eatsFromSpoon, type Bite } from "../eats-from-spoon";
import type { Motion } from "../motion";
import {
  armsThrough,
  lensBetween,
  shutFrom,
  wavers,
  walks,
  winksAt,
} from "../moves";
import { theShot } from "../../plan/timed";

const IS_PROUD = poseIn(CINDRAKE_LINES, 46);
/** So far down the wall the ink is in 46; 47 takes it on from there. */
const inkIn46 = (t: number, lasts: number) =>
    mix(0.72, 0.97, ease(t, 0.8, lasts + 0.6)),
  INK_AFTER_46 = inkIn46(theShot(46).lasts, theShot(46).lasts);
const beams: Motion = {
  who(m) {
    const { t } = m,
      says = m.says(0);
    return {
      cindrake: {
        // (Out to its sides, as 45 leaves them.)
        arms: armsThrough(
          [
            { at: -1, arms: both(FRONT.out) },
            { at: 0, arms: IS_PROUD.arms ?? [], over: 0.25 },
          ],
          t,
        ),
        flame: 1.15 + 0.25 * bump(t, says, says + 0.7),
        act(s) {
          s.move(0, -5 * bump(t, says, says + 0.3));
          s.move(0, -3 * bump(t, says + 0.34, says + 0.6));
          tilts(s, 3 * Math.sin(t * 5));
        },
      },
    };
  },
  scene: ({ t, lasts }, _, { flour, ink }) => ({
    covers: flourLies(flour, {
      wall: ink.first(1, inkIn46(t, lasts)),
    }),
  }),
};

/** Two, in the pauses of what it says; and what is on it from before. */
const PATS = [1.3, 1.95] as const,
  WALKS_IN = 0.8,
  /** From past the picture's left edge. */
  COMES_FROM = ASKS_FROM.y + 1;
/** Down off the bench's end, feet first, and it looks at the box: oh. */
/** First it takes its spoon along: a hop to it, down, and it has it. */
const TAKES = {
    ...{ hops: 0.4, there: 0.66, from: 0.74, on: 0.94, has: 1 },
    /** Up with it, and it hangs from the paw. */
    up: 1.24,
  } as const,
  /** (Off its hip and out first: straight down it would cross its flank.) */
  OUT_TO_IT = { upper: 60, fore: 12 },
  HANGS_FROM = {
    paw: { upper: 34, fore: 44 },
    spoon: { arm: "armL", turn: -150 },
  } as const;
/** Where its spoon's grip lies, from its feet. */
const THE_GRIP = fromItsFeet(
  TAKES_IT_FROM,
  HOPS_DOWN.from,
  gripLying(SPOON_BY_THE_CAKE, -1),
);
/** The spoon it reaches for: still on the marble, under its paw, and from
 *  `TAKES.has` in it. */
const itsSpoon = (t: number) =>
  t < TAKES.has
    ? { ...HANGS_FROM.spoon, ...AS_IT_LIES, lies: spotOf(THE_GRIP) }
    : {
        ...HANGS_FROM.spoon,
        turn: mix(
          AS_IT_LIES.turn,
          HANGS_FROM.spoon.turn,
          ease(t, TAKES.has, HOP.from),
        ),
        // (It lay with its open side up.)
        roll: AS_IT_LIES.roll * (1 - ease(t, TAKES.has, TAKES.has + 0.2)),
      };
/** Its paw goes down onto the handle, closes, and only then comes up with it. */
const ontoTheHandle = (pose: ArmPose, t: number) =>
  pose.arm === HANGS_FROM.spoon.arm
    ? pawAt(
        pose,
        THE_GRIP,
        ease(t, TAKES.from, TAKES.on) * (1 - ease(t, TAKES.has, TAKES.up)),
      )
    : pose;
/** Still proud of its cake, until it notices who is there. */
const NOTICES = 0.6;
const HOP = { from: 1.3, lands: 1.64, high: 0.16, sees: 2.75, blinks: 3.1 };
/** Its free arm goes out as it hops, and back to its hip when it has landed. */
const offItsHip = (t: number) =>
  between(
    FRONT.hip,
    FRONT.out,
    ease(t, HOP.from - 0.1, HOP.from + 0.08) *
      (1 - ease(t, HOP.lands - 0.04, HOP.lands + 0.2)),
  );
/** The first of its arms, as it comes from beaming, down to the spoon. */
const freeArms = (t: number) =>
  armsThrough(
    [
      { at: -1, arms: IS_PROUD.arms ?? [] },
      { at: 0.3, arms: both(FRONT.hip), over: 0.3 },
      { at: 0.56, arms: both(OUT_TO_IT, FRONT.hip), over: 0.18 },
      { at: TAKES.has, arms: both(HANGS_FROM.paw, offItsHip(t)), over: 0.24 },
    ],
    t,
  ).map((pose) => ontoTheHandle(pose, t));
function hopsDown(t: number): Partial<Actor> {
  const { from: by, to } = HOPS_DOWN,
    near = clamp((t - TAKES.hops) / (TAKES.there - TAKES.hops)),
    from = {
      x: mix(BY_THE_CAKE.x, by.x, near),
      y: mix(BY_THE_CAKE.y, by.y, near),
      up: by.up + 0.07 * Math.sin(near * Math.PI),
    },
    k = clamp((t - HOP.from) / (HOP.lands - HOP.from)),
    gives =
      bump(t, HOP.from - 0.2, HOP.from) +
      bump(t, HOP.lands, HOP.lands + 0.26) +
      0.6 * bump(t, TAKES.there, TAKES.there + 0.16),
    stoops =
      ease(t, TAKES.from - 0.04, TAKES.on) *
      (1 - ease(t, TAKES.has + 0.02, HOP.from - 0.04));
  return {
    at: {
      x: mix(from.x, to.x, k),
      y: mix(from.y, to.y, k),
      up: mix(from.up, to.up, k * k) + HOP.high * Math.sin(k * Math.PI),
    },
    stares: true,
    tail: tailBetween(TAILS.pleased, TAILS.rests, ease(t, 0, 0.7)),
    flame: mix(1.15, 1, ease(t, 0, 0.7)),
    ...(t < NOTICES ? { mood: "happy", gaze: undefined, mouth: "own" } : {}),
    ...(t < HOP.sees ? {} : { mood: "surprised", gaze: "down-left" }),
    arms: freeArms(t),
    ...(t >= TAKES.from ? { spoon: itsSpoon(t) } : {}),
    act(s) {
      s.squash(
        1 + 0.05 * gives + 0.2 * stoops,
        1 - 0.09 * gives - 0.36 * stoops,
      );
      tilts(s, -7 * stoops);
      s.shut(winksAt(t, [NOTICES, HOP.blinks]));
    },
  };
}
/** Voltkit turns from it to us behind its lids. */
const turnsRound = (t: number) => shutFrom(t, WALKS_IN - 0.05, WALKS_IN + 0.05);
const patsItself: Motion = {
  who(m, still) {
    const { t } = m,
      done = PATS[1] + 0.35,
      [left, right] = PATS.map((at) => bump(t, at - 0.08, at + 0.26));
    const wide = { upper: 40, fore: 72 },
      { belly } = FRONT,
      to = (k: number) => ({
        upper: mix(wide.upper, belly.upper, k),
        fore: mix(wide.fore, belly.fore, k),
      });
    if (t < WALKS_IN) {
      const way = walks(
        "voltkit",
        {
          ...{ from: -COMES_FROM, to: -ASKS_FROM.y },
          ...{ facing: "right", start: 0, end: WALKS_IN },
        },
        t,
      );
      return {
        cindrake: hopsDown(t),
        voltkit: {
          ...{ anew: true, facing: "right", mood: "gentle", mouth: "small" },
          ...{ at: { ...ASKS_FROM, y: -way.along }, legs: way.legs },
          // (Its tail up in its curl: lying, the picture's edge would cut it.)
          ...{ floured: WHITE, tail: tailOf("voltkit", "rests") },
          arms: both(SIDE.farHangs, SIDE.hangs),
          act(s) {
            way.act?.(s);
            s.shut(turnsRound(t));
          },
        },
      };
    }
    return {
      cindrake: hopsDown(t),
      voltkit: {
        floured: PATS.reduce<number>(
          (much, at) =>
            much -
            ((WHITE - PATTED) / PATS.length) * ease(t, at + 0.05, at + 0.3),
          WHITE,
        ),
        arms: armsThrough(
          [
            { at: -1, arms: both(to(left), to(right)) },
            { at: done, arms: still("voltkit").arms ?? [] },
          ],
          t,
        ),
        act(s) {
          s.shut(turnsRound(t));
          s.move(1.1 * (right - left), 0);
          tilts(s, 5 * ease(t, m.says(2) - 0.1, m.says(2) + 0.3));
        },
      },
    };
  },
  scene: ({ t, lasts }, still, ready) => ({
    lens: lensBetween(IS_PROUD_FROM, still.lens, ease(t, 0, WALKS_IN)),
    // (On from where it was in 46.)
    covers: flourLies(ready.flour, {
      wall: ready.ink.first(1, mix(INK_AFTER_46, 1, ease(t, 0, lasts))),
    }),
    things: [
      ...bagStays(ready),
      ready.nutOnCake(),
      // (Its shadow goes as it comes off the marble.)
      ...(t < TAKES.from
        ? [spoonLies(ready)]
        : t < TAKES.up
          ? [shadowUnderTheSpoon(ready, ease(t, TAKES.has, TAKES.up))]
          : []),
    ],
  }),
  faces: {
    cindrake: [{ mood: "happy" }, { mood: "surprised", gaze: "down-left" }],
  },
  over(c, t, { poof }, { lens }) {
    const { x, y } = ASKS_FROM;
    PATS.forEach((at, i) =>
      poof(
        c,
        lens,
        { x: x + 0.05, y: y + (i % 2 ? -0.16 : 0.16), up: 0.17 },
        t - at - 0.08,
        { wide: 0.38 },
      ),
    );
  },
};

const ordered: Motion = {
  who(m, still) {
    const { t } = m,
      month = m.says(1),
      shakes =
        bump(t, month, month + 0.3) + 0.7 * bump(t, month + 0.35, month + 0.6);
    // (From the bench beside it: its spoon is back in its paw, in sight.)
    const lifts = ease(t, 0.02, 0.36);
    return {
      cindrake: {
        arms: armsThrough(
          [
            { at: -1, arms: both(HANGS_FROM.paw, FRONT.hip) },
            { at: 0.02, arms: still("cindrake").arms ?? [], over: 0.34 },
          ],
          t,
        ),
        spoon: {
          arm: "armL",
          turn: mix(HANGS_FROM.spoon.turn, -34, lifts) + 16 * shakes,
        },
        flame: 1 + 0.35 * shakes,
        act: (s) => s.move(0, -2.5 * shakes),
      },
    };
  },
};

/** First its eyes go over to Pyranda, then its lids come half down, and then,
 *  slowly, comes its head. Its stars stay: they go out only where it has no
 *  answer, in 9. */
const GLARE = { eyes: 0.2, lids: 0.25, head: 0.42, there: 1.2, half: 0.42 };
const glares: Motion = {
  nears: 0.08,
  who({ t }) {
    const lids = GLARE.half * ease(t, GLARE.lids, GLARE.head - 0.1),
      wink = winksAt(t, [GLARE.eyes, GLARE.head]);
    if (t < GLARE.head)
      return {
        voltkit: {
          ...{ facing: "down", gaze: t < GLARE.eyes ? undefined : "left" },
          ...{ arms: both(FRONT.hangs), stares: true },
          act(s) {
            s.shut(Math.max(lids, wink));
            tilts(s, -4 * ease(t, GLARE.eyes, GLARE.head));
          },
        },
      };
    return {
      voltkit: {
        stares: true,
        act(s) {
          s.shut(Math.max(lids, wink));
          bows(s, 9 * (1 - ease(t, GLARE.head, GLARE.there)));
        },
      },
    };
  },
  faces: {
    voltkit: [{ mood: "listening" }, { mood: "listening", gaze: "left" }],
  },
};

/** Its paws under the box from the first picture on, forearms level: one that
 *  slants would come out of the box's front. */
const LIFTS = {
  from: { upper: 14, fore: 92 },
  to: { upper: 84, fore: 104 },
} as const;
const hides: Motion = {
  who(m, still) {
    const { t } = m,
      k = ease(t, 0.1, 0.5),
      box = still("pyranda").box as Extract<Actor["box"], { x: number }>,
      lower = ease(t, 1.9, 2.1),
      sinks = ease(t, 0.4, 0.8) + 0.5 * lower,
      bones = between(LIFTS.from, LIFTS.to, k);
    return {
      pyranda: {
        // (And down with its paws as it makes itself smaller still.)
        box: {
          ...box,
          up: box.up - pawsRise("pyranda", bones, LIFTS.to) - 1.4 * lower,
        },
        arms: both(bones),
        act(s) {
          s.squash(1 + 0.05 * sinks, 1 - 0.08 * sinks);
          wavers(s, t, 0.3);
        },
      },
    };
  },
};

/** Carries the box to the bench's end, sets it down, reaches for the bag beside
 *  it, and goes back with it. */
const FETCH = {
    /** From where 50 left it, to the bench; it turns to it behind its lids. */
    sets: 0.2,
    turns: 0.62,
    /** Round behind the box, its back to us, and it is before its chest. */
    round: 0.8,
    down: 0.96,
    off: 1,
    /** One small step to the bag's side, a paw on it, and it has it. */
    beside: 1.17,
    has: 1.23,
    leaves: 1.5,
    /** Clear of Voltkit, its tail too. */
    past: 1.78,
    home: 2.1,
  } as const,
  NEAR_BENCH = 4.42,
  /** In its arms, and lifted on the last step. */
  CARRIES = { x: 40, up: 6, lifts: 28 } as const,
  /** Where along the room it stands as it turns, the box ahead of it; then right
   *  before the box, and before the bag. */
  /** It comes and stands in the lane; the box goes down a little behind it. */
  TURNS_AT = BENCH.lane + CARRIES.x / CM,
  BAG_SIDE = BAG.y,
  LIFTED = { upper: 84, fore: 100 },
  /** From behind: still on the box at its side as it turns. Before it, its paws
   *  reach forward, and its own back hides them (FRONT.belly). */
  ON_THE_BOX = { upper: 70, fore: 88 };
/** The box from where its paws had it, over the bench's edge as it comes round
 *  behind it, and down on the marble: held all the way, its body before it. */
const boxGoesDown = (t: number) => {
  const { turns, round, down } = FETCH,
    clears = BENCH.tall + 0.1;
  return {
    x: mix(NEAR_BENCH, BOX_LAST.x, ease(t, turns, round + 0.06)),
    y: mix(BENCH.lane, BOX_LAST.y, ease(t, turns, round + 0.06)),
    up: mix(
      mix(CARRIES.lifts / CM, clears, ease(t, turns - 0.05, turns + 0.1)),
      BENCH.tall,
      ease(t, down - 0.12, down),
    ),
  };
};
/** The bag off the bench and before its chest, where its back hides it: when it
 *  turns, it has it there. */
const bagComes = (t: number) => {
  const { has, leaves } = FETCH,
    k = ease(t, has + 0.04, leaves - 0.04);
  return {
    x: mix(BAG.x, NEAR_BENCH - 0.2, k),
    y: mix(BAG.y, BAG_SIDE, k),
    up:
      mix(BENCH.tall, 0.2, ease(t, leaves - 0.16, leaves)) +
      0.1 * bump(t, has, leaves),
  };
};
/** Down from before its face, whose shut eyes come out over it. */
const BEFORE_ITS_BELLY = { upper: 6, fore: 62 } as const;
/** Before its face, as in 50. */
const HELD_UP = poseIn(PYRANDA_LINES, 50).box as Extract<
  Actor["box"],
  { x: number }
>;
const setsItThere: Motion = {
  who({ t }, still) {
    const it = still("pyranda"),
      lids = Math.max(
        shutFrom(t, 0, FETCH.sets + 0.04),
        shutFrom(t, FETCH.turns - 0.05, FETCH.turns + 0.05),
        shutFrom(t, FETCH.leaves - 0.05, FETCH.leaves + 0.05),
      );
    // (As 50 left it: the box comes down from before its face first.)
    if (t < FETCH.sets) {
      const k = ease(t, -0.04, FETCH.sets),
        bones = between(LIFTS.to, BEFORE_ITS_BELLY, k);
      return {
        pyranda: {
          ...{ bag: undefined, mood: "worried", tail: TAILS.low },
          arms: both(bones),
          box: {
            ...HELD_UP,
            up: mix(HELD_UP.up - 1.4, CARRIES.up, k),
          },
          act: (s) => s.shut(shutFrom(t, 0.02, 9)),
        },
      };
    }
    if (t < FETCH.turns) {
      const way = walks(
        "pyranda",
        {
          ...{ from: -it.at.y, to: -TURNS_AT, facing: "right" },
          ...{ start: FETCH.sets, end: FETCH.turns, ramp: 0.06 },
        },
        t,
      );
      const high = ease(t, FETCH.turns - 0.2, FETCH.turns),
        box = { x: CARRIES.x, up: mix(CARRIES.up, CARRIES.lifts, high) };
      return {
        pyranda: {
          ...{ anew: true, bag: undefined, facing: "right", mood: "worried" },
          at: floor(mix(it.at.x, NEAR_BENCH, way.goes), -way.along),
          ...{ tail: TAILS.low, legs: way.legs, box },
          arms: both(
            between(SIDE.farAhead, LIFTED, high),
            between(SIDE.reaches, LIFTED, high),
          ),
          act(s) {
            way.act?.(s);
            s.shut(lids);
          },
        },
      };
    }
    if (t < FETCH.leaves) {
      const comes = ease(t, FETCH.turns - 0.03, FETCH.round),
        aside = ease(t, FETCH.off, FETCH.beside),
        // (On its toes, over the bench: for the bag.)
        reaches =
          ease(t, FETCH.beside - 0.08, FETCH.has) *
          (1 - ease(t, FETCH.has + 0.06, FETCH.leaves - 0.04)),
        sinks = bump(t, FETCH.round, FETCH.off);
      return {
        pyranda: {
          ...{ anew: true, bag: undefined, facing: "up", mood: "normal" },
          at: floor(
            NEAR_BENCH,
            mix(mix(TURNS_AT, BENCH.lane, comes), BAG_SIDE, aside),
          ),
          tail: TAILS.low,
          arms: [
            arm("armL", FRONT.belly),
            arm("armR", between(ON_THE_BOX, FRONT.belly, comes)),
          ],
          act(s) {
            s.squash(1 + 0.03 * sinks, 1 - 0.05 * sinks);
            s.squash(1 - 0.04 * reaches, 1 + 0.09 * reaches);
          },
        },
      };
    }
    if (t >= FETCH.home)
      return {
        pyranda: {
          // (Its worry is the joke: no blink into the cut.)
          stares: true,
          act(s) {
            s.shut(lids);
            s.move(0, -1.2 * bump(t, FETCH.home, FETCH.home + 0.2));
          },
        },
      };
    // (Along the picture: to the right the room's own y gets less.)
    const way = walks(
      "pyranda",
      {
        ...{ from: -BAG_SIDE, to: -it.at.y, facing: "left" },
        ...{ start: FETCH.leaves - 0.03, end: FETCH.home, swings: 0 },
      },
      t,
    );
    return {
      pyranda: {
        ...{ anew: true, mood: "worried", tail: TAILS.low, legs: way.legs },
        ...{ facing: "left", bag: true, arms: [arm("armL", SIDE.farHangs)] },
        // (Nearer us than Voltkit until it is past it.)
        at: floor(
          mix(NEAR_BENCH, it.at.x, ease(t, FETCH.past, FETCH.home)),
          -way.along,
        ),
        act(s) {
          way.act?.(s);
          s.shut(lids);
        },
      },
    };
  },
  scene({ t }, _, ready) {
    return {
      things: [
        ready.nutOnCake(),
        ...(t < FETCH.turns
          ? []
          : [ready.box(9, boxGoesDown(t), BOX_LAST_STANDS)]),
        ...(t < FETCH.leaves ? [ready.bag(bagComes(t))] : []),
      ],
    };
  },
  faces: { pyranda: [{ mood: "worried" }, { mood: "normal" }] },
};

/** Jaws going round between what it says. */
const chews = (t: number, k: number) => (s: Parameters<typeof bows>[0]) => {
  s.p.head.y += 0.9 * k * Math.sin(t * 15);
};
/** Seconds of 52: the spoon comes from the bench beside it with cream on it,
 *  and it takes a bite before it says anything. */
const FIRST_BITE: Bite = {
    ...{ up: -0.06, there: 0.17, closes: 0.27 },
    ...{ leaves: 0.44, back: 0.66 },
  },
  THREAD_BREAKS = 0.1,
  FROM_THE_CAKE = {
    arms: both({ upper: 48, fore: 52 }, FRONT.belly),
    turn: -44,
  };
/** Its head goes over to Cindrake as it speaks, and it blinks. */
const listensIn = (t: number, says: number): Partial<Actor> => ({
  act(s) {
    tilts(s, 3 * ease(t, says + 0.1, says + 0.5));
    s.shut(winksAt(t, [says + 0.9]));
  },
});
/** Its tail from 52 to 55, right down on the floor: `low` stays a finger over it, and
 *  what shadow it has there is behind its foot. */
const DOWN_ON_THE_FLOOR = { bends: [-29, -10, 2, 12, 58] };
const munches: Motion = {
  who(m, still) {
    const { t } = m,
      { arms = [], spoon } = still("cindrake"),
      { near, ...eats } = eatsFromSpoon(
        t,
        FIRST_BITE,
        { ...FROM_THE_CAKE, cake: t < THREAD_BREAKS ? "scooped" : "whole" },
        { arms, turn: spoon!.turn, cake: "bitten" },
      );
    return {
      voltkit: listensIn(t, m.says(0)),
      cindrake: {
        ...eats,
        tail: DOWN_ON_THE_FLOOR,
        act(s) {
          if (t > FIRST_BITE.leaves)
            chews(t, 1 - Math.min(1, 2 * m.effort("cindrake")))(s);
          tilts(s, -4 * near + 3 * ease(t, m.says(1), m.says(1) + 0.4));
        },
      },
    };
  },
};
const small: Motion = {
  nears: 0.07,
  who: ({ t }) => ({ pyranda: { act: (s) => wavers(s, t, 0.35) } }),
};
/** Seconds of 54: the last bite · it chews · its eyes leave Pyranda, go right
 *  and up · the chewing stops half way, its brows go up, its head follows and
 *  its spoon sinks. */
const LAST_BITE = {
  bite: {
    ...{ up: 2.98, there: 3.24, closes: 3.32 },
    ...{ leaves: 3.5, back: 3.76 },
  } satisfies Bite,
  chews: [
    [3.6, 0.26],
    [3.88, 0.26],
    [4.15, 0.56],
  ],
  ...{ right: 3.95, high: 4.18, stops: 4.42, still: 4.8 },
} as const;
const wayTooMany: Motion = {
  // (Slowly nearer, until it has stopped chewing.)
  nears: 0.09,
  who(m, still) {
    const { t } = m,
      at = LAST_BITE,
      { arms = [], spoon } = still("cindrake"),
      rest = spoon!.turn,
      { near, ...eats } = eatsFromSpoon(
        t,
        at.bite,
        { arms, turn: rest, cake: "bitten" },
        { arms, turn: rest, cake: "dab" },
      ),
      sinks = ease(t, at.stops + 0.08, at.still),
      stunned = t > at.stops,
      jaw = Math.max(
        ...at.chews.map(([from, lasts]) =>
          bump(Math.min(t, at.stops), from, from + lasts),
        ),
      );
    return {
      voltkit: listensIn(t, m.says(0)),
      cindrake: {
        tail: DOWN_ON_THE_FLOOR,
        ...(t > at.right ? { gaze: t > at.high ? "up-right" : "right" } : {}),
        ...(stunned ? { mood: "surprised", mouth: "small" } : {}),
        ...(t > at.bite.up && !stunned ? eats : {}),
        flame: mix(1, SHRUNK, sinks),
        arms: turning(eats.arms, SPOON_HANGS.arms, sinks),
        spoon: {
          ...eats.spoon,
          turn: mix(
            eats.spoon.turn + 12 * bump(t, m.says(1), m.says(1) + 0.4),
            SPOON_HANGS.spoon.turn,
            sinks,
          ),
        },
        act(s) {
          if (t < at.bite.up)
            chews(t, 1 - Math.min(1, 2 * m.effort("cindrake")))(s);
          s.p.head.y += 1.6 * jaw;
          tilts(s, -4 * near + 6 * sinks);
          s.shut(winksAt(t, [at.stops]));
        },
      },
    };
  },
  faces: {
    cindrake: [
      { mood: "gentle", gaze: "right" },
      { mood: "gentle", gaze: "up-right" },
      { mood: "surprised", gaze: "up-right" },
    ],
  },
};

/** They read it in its face: each turns when it has seen the one before turn.
 *  Then it gulps. */
const TURN = { voltkit: 0.3, pyranda: 0.7, mossloth: 1.05 } as const,
  GULPS = 1.6;
const threeHeads: Motion = {
  who({ t }) {
    const waits = (id: keyof typeof TURN, slow = 1) => ({
      ...(t < TURN[id] ? ({ facing: "down", gaze: "right" } as const) : {}),
      stares: true,
      act(s: Parameters<typeof bows>[0]) {
        s.shut(winksAt(t, [TURN[id]]));
        // (Up to what is up there.)
        bows(s, -9 * ease(t, TURN[id] + 0.05, TURN[id] + 0.3 * slow));
      },
    });
    return {
      cindrake: {
        tail: DOWN_ON_THE_FLOOR,
        act(s) {
          const gulps = bump(t, GULPS - 0.1, GULPS + 0.14);
          s.p.head.y += 1.8 * gulps;
          tilts(s, 6);
        },
      },
      ...{ voltkit: waits("voltkit"), pyranda: waits("pyranda") },
      mossloth: waits("mossloth", 1.6),
    };
  },
  faces: {
    voltkit: [{ mood: "surprised", gaze: "right" }],
    pyranda: [{ mood: "worried", gaze: "right" }],
    mossloth: [{ mood: "normal", gaze: "right" }],
  },
};

export const BUTTER_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 46: beams, 47: patsItself, 48: ordered },
  ...{ 49: glares, 50: hides, 51: setsItThere, 52: munches, 53: small },
  ...{ 54: wayTooMany, 55: threeHeads },
};
