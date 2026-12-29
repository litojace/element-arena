/** Where the butter went, and who asked for a box: shots 44 to 55. */
import { arm, both, FRONT, SIDE } from "../../../../engine/arm-poses";
import { between } from "../../../../engine/skeleton";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { pawsRise } from "../../cast/box-on-paws";
import { CINDRAKE_LINES } from "../../cast/cindrake-poses";
import { bows, tilts } from "../../cast/leaning";
import { ON_THE_ICING } from "../../cast/nut-on-cake";
import { PATTED } from "../../cast/voltkit-poses";
import { poseIn } from "../../cast/line-pose";
import {
  BARE_CAKE,
  BENCH,
  BOX_LAST,
  BOX_LAST_STANDS,
  floor,
} from "../../kitchen-map";
import { bagStays } from "../../shots/bag-stays";
import { ASKS_FROM, HOPS_DOWN, spoonLies } from "../../shots/butter";
import { flourLies } from "../../shots/over-flour";
import type { Motion } from "../motion";
import { armsThrough, shivers, walks, winksAt } from "../moves";

const ooh = poseIn(CINDRAKE_LINES, 44, 1);
const rages: Motion = {
  who(m) {
    const { t } = m,
      guys = m.says(1) - 0.1,
      sniffs = m.says(3) - 0.35,
      up = ease(t, 0, 0.45),
      angry = 1 - ease(t, sniffs - 0.15, sniffs);
    if (t < sniffs)
      return {
        cindrake: {
          at: { x: mix(4.5, 4.9, up), y: 0.9, up: 0 },
          // (Whoever it means sits there, all white.)
          ...(t > guys && t < guys + 0.75 ? { gaze: "right" } : {}),
          flame: mix(0.8, 2 + 0.12 * Math.sin(t * 23), Math.min(up, angry)),
          spoon: { arm: "armL", turn: -30 + 9 * Math.sin(t * 16) * angry },
          act(s) {
            shivers(s, t, 0.7 * m.effort("cindrake") * angry);
            s.move(0, -2.4 * Math.abs(Math.sin(t * 7)) * (1 - up));
          },
        },
      };
    const sniff = bump(t, sniffs + 0.08, sniffs + 0.26);
    return {
      cindrake: {
        ...{ anew: true, ...ooh },
        spoon: { arm: "armL", turn: 150 },
        act(s) {
          ooh.act?.(s);
          s.p.head.y -= 2.2 * sniff + 1.5 * ease(t, sniffs, sniffs + 0.4);
        },
      },
    };
  },
  faces: {
    cindrake: [
      { mood: "surprised", gaze: "up-right" },
      { mood: "determined", gaze: "right" },
    ],
  },
};

const PUTS_DOWN = 0.3,
  TOSS = { off: 1.2, lands: 1.7 } as const,
  BITES = [0.46, 0.74] as const;
const likeACherry: Motion = {
  who({ t }, still) {
    const it = still("cindrake"),
      [far, near] = it.arms!;
    if (t < PUTS_DOWN) {
      const k = ease(t, 0, PUTS_DOWN - 0.04);
      return {
        cindrake: {
          arms: [
            far,
            arm("armR", { upper: mix(64, 56, k), fore: mix(112, 66, k) }),
          ],
          spoon: { arm: "armR", turn: mix(-38, -92, k) },
          act: (s) => bows(s, 6 * k),
        },
      };
    }
    const chews = Math.max(...BITES.map((at) => bump(t, at, at + 0.24))),
      eats = { ...near, bones: { upper: 62, fore: 142 } },
      tosses = bump(t, TOSS.off - 0.2, TOSS.off + 0.1);
    const arms = armsThrough(
      [
        { at: -1, arms: [far, eats] },
        { at: 0.92, arms: [far, near], over: 0.2 },
        {
          ...{ at: TOSS.off - 0.08, over: 0.1 },
          arms: [far, { ...near, bones: { upper: 58, fore: 96 } }],
        },
      ],
      t,
    ).map((own, i) =>
      i ? { ...own, nut: t < TOSS.off ? near.nut : undefined } : own,
    );
    return {
      cindrake: {
        arms,
        act(s) {
          s.p.head.y += 1.6 * chews;
          bows(s, -3 * chews);
          s.move(0, -1.6 * tosses);
          s.move(0, -2 * bump(t, TOSS.lands + 0.05, TOSS.lands + 0.3));
        },
      },
    };
  },
  scene({ t }, _, ready) {
    const k = clamp((t - TOSS.off) / (TOSS.lands - TOSS.off));
    return {
      things: [
        ...bagStays(ready),
        ...(t < PUTS_DOWN ? [] : [spoonLies(ready)]),
        ...(t < TOSS.off
          ? []
          : k < 1
            ? [
                ready.nut({
                  x: BARE_CAKE.x,
                  y: mix(BARE_CAKE.y - 0.08, BARE_CAKE.y, k),
                  up: mix(0.62, ON_THE_ICING.up, k) + 1.2 * k * (1 - k),
                }),
              ]
            : // (In, a little too deep, and up again: icing gives.)
              [
                ready.nutOnCake(
                  ease(t, TOSS.lands - 0.02, TOSS.lands + 0.09) +
                    0.35 * bump(t, TOSS.lands + 0.04, TOSS.lands + 0.24),
                ),
              ]),
      ],
    };
  },
};

const beams: Motion = {
  who(m) {
    const { t } = m,
      says = m.says(0);
    return {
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
  HALF_WHITE = 0.6;
/** Down off the bench's end, feet first, and it looks at the box: oh. */
const HOP = { from: 1.3, lands: 1.64, high: 0.16, sees: 2.75, blinks: 3.1 };
function hopsDown(t: number): Partial<Actor> {
  const { from, to } = HOPS_DOWN,
    k = clamp((t - HOP.from) / (HOP.lands - HOP.from)),
    gives =
      bump(t, HOP.from - 0.2, HOP.from) + bump(t, HOP.lands, HOP.lands + 0.26);
  return {
    at: {
      x: mix(from.x, to.x, k),
      y: mix(from.y, to.y, k),
      up: mix(from.up, to.up, k * k) + HOP.high * Math.sin(k * Math.PI),
    },
    stares: true,
    ...(t < HOP.sees ? {} : { mood: "surprised", gaze: "down-left" }),
    ...(k > 0 && k < 1 ? { arms: both(FRONT.out) } : {}),
    act(s) {
      s.squash(1 + 0.05 * gives, 1 - 0.09 * gives);
      s.shut(winksAt(t, [HOP.blinks]));
    },
  };
}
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
          s.move(1.1 * (right - left), 0);
          tilts(s, 5 * ease(t, m.says(2) - 0.1, m.says(2) + 0.3));
        },
      },
    };
  },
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
            { at: -1, arms: both({ upper: 82, fore: 78 }, FRONT.hip) },
            { at: 0.02, arms: still("cindrake").arms ?? [], over: 0.34 },
          ],
          t,
        ),
        spoon: { arm: "armL", turn: mix(-98, -34, lifts) + 16 * shakes },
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
      sinks = ease(t, 0.4, 0.8) + 0.5 * ease(t, 1.9, 2.1),
      bones = between(LIFTS.from, LIFTS.to, k);
    return {
      pyranda: {
        box: { ...box, up: box.up - pawsRise("pyranda", bones, LIFTS.to) },
        arms: both(bones),
        act(s) {
          s.squash(1 + 0.05 * sinks, 1 - 0.08 * sinks);
          shivers(s, t, 0.3);
        },
      },
    };
  },
};

/** Sets the box down, goes for its bag, and comes back with it. */
const FETCH = {
    down: 0.58,
    off: 0.66,
    there: 1.02,
    back: 1.12,
    home: 1.92,
  } as const,
  BAG_SIDE = 0.85,
  BOX_SIDE = 1.3;
const setsItThere: Motion = {
  who({ t }, still) {
    const it = still("pyranda"),
      near = 4.42;
    if (t < FETCH.off)
      return {
        pyranda: {
          ...{ anew: true, bag: undefined, facing: "up", mood: "normal" },
          ...{ at: floor(near, BOX_SIDE), tail: TAILS.low },
          arms: both(
            mixBones({ upper: 78, fore: 96 }, FRONT.hangs, ease(t, 0.4, 0.62)),
          ),
          act: (s) =>
            s.squash(
              1 + 0.03 * bump(t, 0.2, FETCH.down),
              1 - 0.05 * bump(t, 0.2, FETCH.down),
            ),
        },
      };
    if (t >= FETCH.home)
      return {
        pyranda: {
          act: (s) => s.move(0, -1.2 * bump(t, FETCH.home, FETCH.home + 0.2)),
        },
      };
    const goes = t < FETCH.back;
    // (Along the picture: to the right the room's own y gets less.)
    const way = goes
      ? walks(
          "pyranda",
          {
            ...{ from: -BOX_SIDE, to: -BAG_SIDE, facing: "right" },
            ...{ start: FETCH.off, end: FETCH.there },
          },
          t,
        )
      : walks(
          "pyranda",
          {
            ...{ from: -BAG_SIDE, to: -it.at.y, facing: "left" },
            ...{ start: FETCH.back - 0.05, end: FETCH.home, swings: 0 },
          },
          t,
        );
    return {
      pyranda: {
        ...{ anew: true, mood: "worried", tail: TAILS.low, legs: way.legs },
        ...{ facing: goes ? "right" : "left", act: way.act },
        at: floor(goes ? near : mix(near, it.at.x, way.goes), -way.along),
        ...(goes
          ? { bag: undefined, arms: both(SIDE.farAhead, SIDE.reaches) }
          : { bag: true, arms: [arm("armL", SIDE.farHangs)] }),
      },
    };
  },
  scene({ t }, _, ready) {
    const lower = 0.14 * (1 - ease(t, 0, FETCH.down));
    return {
      things: [
        ready.nutOnCake(),
        ready.box(9, { ...BOX_LAST, up: BENCH.tall + lower }, BOX_LAST_STANDS),
        ...(t < FETCH.back ? bagStays(ready) : []),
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
  who: ({ t }) => ({ pyranda: { act: (s) => shivers(s, t, 0.35) } }),
};
/** (Slowly nearer, until it has stopped chewing.) */
const wayTooMany: Motion = {
  nears: 0.09,
  who: (m) => ({
    cindrake: {
      act: chews(m.t, 1 - Math.min(1, 2 * m.effort("cindrake"))),
      spoon: {
        arm: "armL",
        bite: true,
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
  ...{ 44: rages, 45: likeACherry, 46: beams, 47: patsItself, 48: ordered },
  ...{ 49: glares, 50: hides, 51: setsItThere, 52: munches, 53: small },
  ...{ 54: wayTooMany, 55: threeHeads },
};
