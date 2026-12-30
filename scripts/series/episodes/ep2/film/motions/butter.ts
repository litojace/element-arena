/** Where the butter went, and who asked for a box: shots 44 to 55. */
import { arm, both, FRONT, SIDE } from "../../../../engine/arm-poses";
import { between } from "../../../../engine/skeleton";
import { tailOf, TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { pawsRise } from "../../cast/box-on-paws";
import { bows, tilts } from "../../cast/leaning";
import { PATTED } from "../../cast/voltkit-poses";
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
  HALF_WHITE,
  HOPS_DOWN,
  LOOKS_IN,
  spoonLies,
} from "../../shots/butter";
import { flourLies } from "../../shots/over-flour";
import type { Motion } from "../motion";
import { armsThrough, shutFrom, wavers, walks, winksAt } from "../moves";

/** An ear and a mitt come in at the picture's left edge. */
const COMES_IN = { from: 1.6, by: 0.4 } as const;
const beams: Motion = {
  who(m) {
    const { t } = m,
      says = m.says(0),
      comes = ease(t, COMES_IN.from, COMES_IN.from + 0.4);
    return {
      voltkit: {
        at: { ...LOOKS_IN.at, y: LOOKS_IN.at.y - COMES_IN.by * comes },
        arms: both(FRONT.hangs, FRONT.out),
        // (Its head to that side: the ear first.)
        act: (s) => tilts(s, 14 * comes),
      },
      cindrake: {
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
      wall: ink.first(1, mix(0.72, 0.97, ease(t, 0.8, lasts + 0.6))),
    }),
  }),
};

/** Two, in the pauses of what it says; and what is on it from before. */
const PATS = [1.3, 1.95] as const,
  WALKS_IN = 0.6;
/** Down off the bench's end, feet first, and it looks at the box: oh. */
/** First it takes its spoon along: down to it, and it has it. */
const TAKES = { from: 0.74, has: 1 } as const,
  DOWN_TO_IT = { upper: 24, fore: 8 },
  HANGS_FROM = {
    paw: { upper: 34, fore: 44 },
    spoon: { arm: "armL", turn: -150 },
  } as const;
/** The first of its arms, as it comes from beaming, down to the spoon. */
const freeArms = (t: number) =>
  armsThrough(
    [
      { at: -1, arms: both(FRONT.out) },
      { at: 0, arms: both(FRONT.hip), over: 0.3 },
      { at: TAKES.from, arms: both(DOWN_TO_IT, FRONT.hip), over: 0.2 },
      { at: TAKES.has, arms: both(HANGS_FROM.paw, FRONT.hip), over: 0.24 },
    ],
    t,
  );
const HOP = { from: 1.3, lands: 1.64, high: 0.16, sees: 2.75, blinks: 3.1 };
function hopsDown(t: number): Partial<Actor> {
  const { from, to } = HOPS_DOWN,
    k = clamp((t - HOP.from) / (HOP.lands - HOP.from)),
    gives =
      bump(t, HOP.from - 0.2, HOP.from) + bump(t, HOP.lands, HOP.lands + 0.26),
    stoops =
      ease(t, TAKES.from, TAKES.has - 0.04) *
      (1 - ease(t, TAKES.has + 0.02, HOP.from - 0.04));
  return {
    at: {
      x: mix(from.x, to.x, k),
      y: mix(from.y, to.y, k),
      up: mix(from.up, to.up, k * k) + HOP.high * Math.sin(k * Math.PI),
    },
    stares: true,
    ...(t < HOP.sees ? {} : { mood: "surprised", gaze: "down-left" }),
    arms: k > 0 && k < 1 ? both(HANGS_FROM.paw, FRONT.out) : freeArms(t),
    ...(t > TAKES.has
      ? {
          // (Up off the marble as it lay there.)
          spoon: {
            ...HANGS_FROM.spoon,
            turn: mix(-96, HANGS_FROM.spoon.turn, ease(t, TAKES.has, HOP.from)),
          },
        }
      : {}),
    act(s) {
      s.squash(
        1 + 0.05 * gives + 0.13 * stoops,
        1 - 0.09 * gives - 0.23 * stoops,
      );
      tilts(s, -7 * stoops);
      s.shut(winksAt(t, [HOP.blinks]));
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
          ...{ from: -ASKS_FROM.y - 0.12, to: -ASKS_FROM.y },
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
          ...{ floured: HALF_WHITE, tail: tailOf("voltkit", "rests") },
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
            ((HALF_WHITE - PATTED) / PATS.length) *
              ease(t, at + 0.05, at + 0.3),
          HALF_WHITE,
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
  scene: ({ t }, _, ready) => ({
    things: [
      ...bagStays(ready),
      ready.nutOnCake(),
      ...(t < TAKES.has ? [spoonLies(ready)] : []),
    ],
  }),
  faces: { cindrake: [{ mood: "surprised", gaze: "down-left" }] },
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
    turns: 0.5,
    down: 0.68,
    off: 0.78,
    /** One small step to the bag's side, a paw on it, and it has it. */
    beside: 1,
    has: 1.08,
    leaves: 1.3,
    home: 1.95,
  } as const,
  /** How far along the room it stands for the box, and for the bag. */
  BOX_SIDE = 1.5,
  BAG_SIDE = 1.21,
  NEAR_BENCH = 4.42,
  /** In its arms, and lifted on the last step. */
  CARRIES = { x: 40, up: 6, lifts: 20 } as const,
  LIFTED = { upper: 84, fore: 100 },
  /** From behind: on the box, and out to the bag. */
  ON_THE_BOX = { upper: 78, fore: 96 },
  TO_THE_BAG = { upper: 122, fore: 128 };
/** The box from its paws up onto the marble. */
const boxGoesDown = (t: number) => {
  const k = ease(t, FETCH.turns - 0.03, FETCH.down - 0.06);
  return {
    x: mix(4.15, BOX_LAST.x, k),
    y: BOX_LAST.y,
    up: BENCH.tall + 0.14 * (1 - ease(t, FETCH.turns + 0.04, FETCH.down)),
  };
};
/** The bag from beside the box into its arm. */
const bagComes = (t: number) => {
  const k = ease(t, FETCH.has, FETCH.leaves);
  return {
    x: mix(BAG.x, 4.1, k),
    y: mix(BAG.y, BAG_SIDE - 0.36, k),
    up: BENCH.tall + 0.06 * bump(t, FETCH.has, FETCH.leaves),
  };
};
const setsItThere: Motion = {
  who({ t }, still) {
    const it = still("pyranda"),
      lids = Math.max(
        shutFrom(t, FETCH.turns - 0.05, FETCH.turns + 0.05),
        shutFrom(t, FETCH.leaves - 0.05, FETCH.leaves + 0.05),
        shutFrom(t, FETCH.home - 0.05, FETCH.home + 0.05),
      );
    if (t < FETCH.turns) {
      const way = walks(
        "pyranda",
        {
          ...{ from: -it.at.y, to: -BOX_SIDE, facing: "right" },
          ...{ start: 0, end: FETCH.turns, ramp: 0.08 },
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
            mixBones(SIDE.farAhead, LIFTED, high),
            mixBones(SIDE.reaches, LIFTED, high),
          ),
          act(s) {
            way.act?.(s);
            s.shut(lids);
          },
        },
      };
    }
    if (t < FETCH.leaves) {
      const aside = ease(t, FETCH.off, FETCH.beside),
        reaches = ease(t, FETCH.off, FETCH.has),
        sinks = bump(t, FETCH.turns + 0.05, FETCH.off);
      return {
        pyranda: {
          ...{ anew: true, bag: undefined, facing: "up", mood: "normal" },
          at: floor(NEAR_BENCH, mix(BOX_SIDE, BAG_SIDE, aside)),
          tail: TAILS.low,
          arms: [
            arm(
              "armL",
              mixBones(ON_THE_BOX, FRONT.hangs, ease(t, FETCH.down, FETCH.off)),
            ),
            {
              ...arm("armR", mixBones(ON_THE_BOX, TO_THE_BAG, reaches)),
              // (Out past its head, not behind it.)
              ...(t > FETCH.off ? { layer: "over" as const } : {}),
            },
          ],
          act(s) {
            s.squash(1 + 0.03 * sinks, 1 - 0.05 * sinks);
            // (On its toes, to the bag.)
            const tiptoes = reaches * (1 - ease(t, FETCH.has, FETCH.leaves));
            s.squash(1 - 0.04 * tiptoes, 1 + 0.08 * tiptoes);
            tilts(s, 13 * tiptoes);
          },
        },
      };
    }
    if (t >= FETCH.home)
      return {
        pyranda: {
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
        at: floor(mix(NEAR_BENCH, it.at.x, way.goes), -way.along),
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
const mixBones = (
  a: { upper: number; fore: number },
  b: { upper: number; fore: number },
  k: number,
) => ({ upper: mix(a.upper, b.upper, k), fore: mix(a.fore, b.fore, k) });

/** Jaws going round between what it says. */
const chews = (t: number, k: number) => (s: Parameters<typeof bows>[0]) => {
  s.p.head.y += 0.9 * k * Math.sin(t * 15);
};
const munches: Motion = {
  who: (m) => ({
    cindrake: {
      act(s) {
        chews(m.t, 1 - Math.min(1, 2 * m.effort("cindrake")))(s);
        tilts(s, 3 * ease(m.t, m.says(1), m.says(1) + 0.4));
      },
    },
  }),
};
const small: Motion = {
  nears: 0.07,
  who: ({ t }) => ({ pyranda: { act: (s) => wavers(s, t, 0.35) } }),
};
/** (Slowly nearer, until it has stopped chewing.) */
const wayTooMany: Motion = {
  nears: 0.09,
  who: (m) => ({
    cindrake: {
      act: chews(m.t, 1 - Math.min(1, 2 * m.effort("cindrake"))),
      spoon: {
        arm: "armL",
        cake: "bitten",
        turn: -24 + 12 * bump(m.t, m.says(1), m.says(1) + 0.4),
      },
    },
  }),
};

const POINTS = 0.14,
  TURN = { voltkit: 0.5, pyranda: 0.64, mossloth: 0.86 } as const;
const threeHeads: Motion = {
  who({ t }) {
    const waits = (id: keyof typeof TURN) => ({
      ...(t < TURN[id] ? ({ facing: "down" } as const) : {}),
      act(s: Parameters<typeof bows>[0]) {
        s.shut(winksAt(t, [TURN[id]]));
        s.move(0, -1.5 * bump(t, TURN[id], TURN[id] + 0.18));
      },
    });
    return {
      cindrake: {
        arms: armsThrough(
          [
            { at: -1, arms: both(SIDE.farHangs, { upper: 30, fore: 60 }) },
            { at: POINTS, arms: both(SIDE.farHangs, SIDE.points), over: 0.2 },
          ],
          t,
        ),
      },
      ...{ voltkit: waits("voltkit"), pyranda: waits("pyranda") },
      mossloth: waits("mossloth"),
    };
  },
};

export const BUTTER_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 46: beams, 47: patsItself, 48: ordered },
  ...{ 49: glares, 50: hides, 51: setsItThere, 52: munches, 53: small },
  ...{ 54: wayTooMany, 55: threeHeads },
};
