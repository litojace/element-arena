/** The last door on the left, and the first knock: shots 15 to 23. */
import { arm, both, FRONT, SIDE } from "../../../../engine/arm-poses";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import type { HeldBox } from "../../cast/held-box";
import { bows, leansBack, tilts } from "../../cast/leaning";
import { floor, MOSSLOTH } from "../../kitchen-map";
import { KNOCKS_AT, KNOCKS_NEAR } from "../../shots/last-door";
import type { Motion } from "../motion";
import { crouchesToLeap, standsAlone } from "./over-the-box";
import { armsThrough, wavers, walks, winksAt } from "../moves";

const delivers: Motion = {
  who(m) {
    const { t } = m,
      asks = m.says(1),
      proud = bump(t, 0, 0.35);
    return {
      voltkit: {
        box: { onHead: true, tip: -5 + 4 * Math.sin(t * 3.3) },
        arms: armsThrough(
          [
            { at: -1, arms: both(FRONT.out, FRONT.hip) },
            { at: 0, arms: both(FRONT.up, FRONT.hip), over: 0.2 },
            { at: asks - 0.1, arms: both(FRONT.hip, FRONT.offers) },
          ],
          t,
        ),
        act(s) {
          s.squash(1 - 0.03 * proud, 1 + 0.05 * proud);
          s.move(0, -2 * bump(t, 0.05, 0.3));
          tilts(s, -8 * ease(t, asks - 0.1, asks + 0.2));
        },
      },
    };
  },
};

/** It doesn't look: the spoon does, twice. */
const jabs: Motion = {
  who(m) {
    const { t } = m,
      gimme = m.says(1),
      jab = bump(t, 0.02, 0.32) + 0.8 * bump(t, 0.55, 0.85);
    return {
      cindrake: {
        arms: both(
          {
            upper: FRONT.out.upper + 8 * jab,
            fore: mix(FRONT.out.fore, 100, 0.5 * jab),
          },
          FRONT.hip,
        ).map((it, i) =>
          i
            ? armsThrough(
                [
                  { at: -1, arms: [arm("armR", FRONT.hip)] },
                  { at: gimme - 0.12, arms: [arm("armR", FRONT.offers)] },
                ],
                t,
              )[0]
            : it,
        ),
        act(s) {
          s.move(-2.4 * jab, 0);
          s.move(0, -2 * bump(t, gimme, gimme + 0.25));
        },
      },
    };
  },
};

/** Voltkit pushes the box to where it knocks, Mossloth comes and turns its
 *  back on it. */
const SETS = { far: 0.2, by: 0.4, turns: 1 } as const;
const setsItDown: Motion = {
  who({ t }, still) {
    const { at } = still("voltkit"),
      pushes = walks(
        "voltkit",
        {
          ...{ from: at.x - SETS.far, to: at.x, facing: "right" },
          ...{ start: -0.3, end: SETS.by },
        },
        t,
      ),
      comes = walks(
        "mossloth",
        {
          ...{ from: MOSSLOTH[0].x + 0.32, to: MOSSLOTH[0].x, facing: "left" },
          ...{ start: 0, end: SETS.turns - 0.05 },
        },
        t,
      ),
      rests = ease(t, SETS.by, SETS.by + 0.3);
    return {
      voltkit: {
        ...{ at: { ...at, x: pushes.along }, legs: pushes.legs },
        act(s) {
          pushes.act(s);
          leansBack(s, 4 * rests);
        },
      },
      mossloth:
        t < SETS.turns
          ? {
              ...{
                anew: true,
                facing: "left",
                at: floor(comes.along, MOSSLOTH[0].y),
              },
              ...{ arms: comes.arms, legs: comes.legs },
              act(s) {
                comes.act(s);
                s.shut(winksAt(t, [SETS.turns]));
              },
            }
          : {
              act(s) {
                s.shut(winksAt(t, [SETS.turns]));
                s.move(0, -1.2 * bump(t, SETS.turns, SETS.turns + 0.25));
              },
            },
    };
  },
};

/** One door after the other, all the way to the last: the paw taps the air once
 *  for each, every time a little further along, and stays on the fourth. */
const COUNTS = [0.3, 0.7, 1.1, 1.5] as const,
  TAPS = {
    ...{ lifts: 0.2, drops: 0.1 },
    low: { upper: 34, fore: 52 },
    high: { upper: 62, fore: 124 },
    /** Further with each door, in degrees. */
    further: 7,
  } as const,
  /** Voltkit ducks behind the box, and the oven's mouth is free. */
  DUCKS = { from: 1.02, to: 1.32, flat: 0.24 } as const;
const counts: Motion = {
  nears: 0.15,
  who({ t }, still) {
    const lifted = Math.max(
        ...COUNTS.map((at, i) => {
          const last = i === COUNTS.length - 1,
            up = ease(t, at - TAPS.lifts, at);
          return last
            ? up
            : up * (1 - ease(t, at + 0.04, at + 0.04 + TAPS.drops));
        }),
      ),
      doors = COUNTS.reduce((n, at) => n + ease(t, at - TAPS.lifts, at), 0),
      stops = ease(t, COUNTS[3], COUNTS[3] + 0.14),
      ducks = ease(t, DUCKS.from, DUCKS.to),
      along = TAPS.further * (doors - 1);
    return {
      voltkit: {
        lifted: still("voltkit").lifted! * (1 - ducks),
        ...(ducks > 0 ? { sits: ducks } : {}),
        act: (s) =>
          s.squash(1 + 0.5 * DUCKS.flat * ducks, 1 - DUCKS.flat * ducks),
      },
      pyranda: {
        arms: both(FRONT.hangs, {
          upper: mix(TAPS.low.upper, TAPS.high.upper + along, lifted),
          fore: mix(TAPS.low.fore, TAPS.high.fore - along, lifted),
        }),
        act(s) {
          tilts(s, 2.4 * doors);
          s.move(0, -1.2 * lifted * (1 - stops));
          // (There is no fifth.)
          s.p.head.y += 1.6 * stops;
          s.p.ears.rotation -= 0.12 * stops;
          s.p.ears.y += 2.2 * stops;
        },
      },
    };
  },
};

/** Voltkit makes room for the baker: past behind Pyranda, from left to right. */
const MAKES_ROOM = {
  start: 1.1,
  end: 2.5,
  from: 2.2,
  to: 4.9,
  y: 1.8,
} as const;
const isAnOven: Motion = {
  who(m) {
    const { t } = m,
      says = m.says(1),
      { y } = MAKES_ROOM,
      way = walks(
        "voltkit",
        {
          ...{ ...MAKES_ROOM, facing: "right" },
          ...{ pace: "march", ramp: 0.1, swings: 0.5 },
        },
        t,
      );
    return {
      voltkit: {
        ...{ at: floor(way.along, y), legs: way.legs },
        ...{ arms: way.arms, act: way.act },
      },
      pyranda: {
        gaze: t < says - 0.3 ? undefined : "right",
        act(s) {
          s.shut(winksAt(t, [says - 0.3]));
          wavers(s, t, 0.3);
          tilts(s, 4 * ease(t, says, says + 0.3));
        },
      },
    };
  },
  faces: { pyranda: [{ mood: "worried" }] },
};

/** All the arm can: straight out, and the spoon with it. */
const BIG = { upper: 88, fore: 106 } as const;
const bakes: Motion = {
  who(m, still) {
    const { t } = m,
      baking = m.says(2),
      kneels = m.lasts - 0.3;
    if (t > kneels) {
      const k = ease(t, kneels, m.lasts),
        { at } = still("cindrake");
      return {
        cindrake: {
          ...{ anew: true, facing: "right", mood: "happy", mouth: "shut" },
          at: { ...at, x: at.x + 0.22 * k },
          arms: both(SIDE.farReaches, SIDE.reaches),
          ...{ spoon: { arm: "armR", turn: 96 }, tail: TAILS.streams },
          act(s) {
            leansBack(s, -14 * k);
            s.squash(1 + 0.08 * k, 1 - 0.16 * k);
          },
        },
      };
    }
    const nods = Math.sin(clamp(t / baking) * Math.PI * 4);
    return {
      cindrake: {
        arms: armsThrough(
          [
            {
              at: -1,
              arms: both({ upper: 74, fore: 104 + 9 * nods }, FRONT.belly),
            },
            { at: baking - 0.1, arms: both(BIG), over: 0.16 },
          ],
          t,
        ),
        spoon: {
          arm: "armL",
          turn: -40 - 18 * ease(t, baking - 0.1, baking + 0.06),
        },
        act(s) {
          s.move(0, -3.4 * bump(t, baking, baking + 0.28));
          tilts(s, 3 * nods * (1 - ease(t, baking - 0.2, baking)));
        },
      },
    };
  },
};

/** Cindrake's far horn, against the game's: whole, its tip stands in a gap
 *  between two tongues of its flame, a crumb. */
const BEHIND_ITS_FLAME = 0.74;
const leansIn: Motion = {
  nears: KNOCKS_NEAR,
  who: ({ t }) => ({
    cindrake: {
      farEar: BEHIND_ITS_FLAME,
      act(s) {
        const far = 1 - ease(t, -0.05, 0.32);
        // (As the first knock finds it.)
        bows(s, -4);
        leansBack(s, 5 * far);
        bows(s, -7 * far);
        s.squash(1 + 0.03 * bump(t, 0.2, 0.5), 1 - 0.04 * bump(t, 0.2, 0.5));
      },
    },
  }),
};

/** Each knock drives the plank out, the next one less. */
const HARD = [1, 0.8, 0.5, 0.32] as const;
const knocks: Motion = {
  nears: KNOCKS_NEAR,
  who({ t }, still) {
    const out = KNOCKS_AT.reduce(
        (sum, at, i) => sum + HARD[i] * bump(t, at - 0.02, at + 0.2),
        0,
      ),
      startled = t > KNOCKS_AT[0] + 0.06,
      starts = ease(t, KNOCKS_AT[0] + 0.02, KNOCKS_AT[0] + 0.14),
      cindrake = still("cindrake");
    return {
      cindrake: {
        ...{ stares: true, farEar: BEHIND_ITS_FLAME },
        box: { ...(cindrake.box as HeldBox), knocked: { side: "right", out } },
        ...(startled ? {} : { mood: "determined", mouth: "forced" }),
        // (Its flame as high as in 21, until it starts.)
        flame: mix(1, cindrake.flame!, starts),
        act(s) {
          s.move(-0.35 * out, 0);
          bows(s, 4 * (1 - starts));
        },
      } satisfies Partial<Actor>,
      mossloth: {
        stares: true,
        ...(startled ? {} : { mood: "gentle" }),
        act(s) {
          // (It gets each one in the back.)
          s.move(1.1 * out, 0);
        },
      },
    };
  },
  faces: {
    cindrake: [{ mood: "determined" }],
    mossloth: [{ mood: "gentle" }],
  },
};

/** (From where 22 leaves it: there is no cut.) */
const sinksToIt: Motion = {
  nears: KNOCKS_NEAR,
  who: (m) => ({
    cindrake: {
      ...(crouchesToLeap(m.t - m.lasts) ?? {
        // (Its jaw stays down from the fright until it speaks.)
        whenQuiet: m.t < m.says(0) ? "small" : "shut",
        act(s) {
          const far = 1 - ease(m.t, 0.1, 0.6);
          bows(s, -16 * far);
          s.squash(1 - 0.03 * far, 1 + 0.053 * far);
        },
      }),
      farEar: BEHIND_ITS_FLAME,
    },
    mossloth: { stares: true },
    voltkit: { stares: true },
  }),
  scene: standsAlone,
  faces: { cindrake: [{ mood: "determined" }] },
};

export const LAST_DOOR_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 15: delivers, 16: jabs, 17: setsItDown, 18: counts, 19: isAnOven },
  ...{ 20: bakes, 21: leansIn, 22: knocks, 23: sinksToIt },
};
