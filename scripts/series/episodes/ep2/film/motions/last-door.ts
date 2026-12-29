/** The last door on the left, and the first knock: shots 15 to 23. */
import { arm, both, FRONT } from "../../../../engine/arm-poses";
import { bump, clamp, ease, jolt, mix } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import type { HeldBox } from "../../cast/held-box";
import { bows, leansBack, tilts } from "../../cast/leaning";
import { floor, MOSSLOTH } from "../../kitchen-map";
import { KNOCKS_AT } from "../../shots/last-door";
import type { Motion } from "../motion";
import { armsThrough, shivers, walks, winksAt } from "../moves";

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
const SETS = { far: 0.32, by: 0.6, turns: 1.05 } as const;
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
          ...{ from: MOSSLOTH[0].x + 0.36, to: MOSSLOTH[0].x, facing: "left" },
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
              ...{ arms: comes.arms, legs: comes.legs, act: comes.act },
            }
          : {
              act: (s) =>
                s.move(0, -1.2 * bump(t, SETS.turns, SETS.turns + 0.25)),
            },
    };
  },
};

/** One door after the other, all the way to the last. */
const COUNTS = [0.2, 0.55, 0.9, 1.25] as const;
const counts: Motion = {
  nears: 0.22,
  who({ t }) {
    const nods = Math.max(...COUNTS.map((at) => bump(t, at, at + 0.28)));
    const [hangs, points] = [FRONT.hangs, { upper: 70, fore: 108 }];
    return {
      pyranda: {
        arms: both(hangs, {
          upper: points.upper + 6 * nods,
          fore: points.fore - 20 * nods,
        }),
        act(s) {
          const done = ease(t, 1.5, 1.7);
          s.squash(1 - 0.02 * done, 1 + 0.04 * done);
        },
      },
    };
  },
};

const isAnOven: Motion = {
  who(m) {
    const { t } = m,
      says = m.says(1);
    return {
      pyranda: {
        gaze: t < says - 0.3 ? undefined : "right",
        act(s) {
          s.shut(winksAt(t, [says - 0.3]));
          shivers(s, t, 0.3);
          tilts(s, 4 * ease(t, says, says + 0.3));
        },
      },
    };
  },
  faces: { pyranda: [{ mood: "worried" }] },
};

const BIG = { upper: 80, fore: 128 } as const;
const bakes: Motion = {
  who(m) {
    const { t } = m,
      baking = m.says(2),
      nods = Math.sin(clamp(t / baking) * Math.PI * 4);
    return {
      cindrake: {
        arms: armsThrough(
          [
            {
              at: -1,
              arms: both({ upper: 74, fore: 104 + 9 * nods }, FRONT.belly),
            },
            { at: baking - 0.1, arms: both(BIG, FRONT.up), over: 0.16 },
          ],
          t,
        ),
        act(s) {
          s.move(0, -3.4 * bump(t, baking, baking + 0.28));
          tilts(s, 3 * nods * (1 - ease(t, baking - 0.2, baking)));
        },
      },
    };
  },
};

const leansIn: Motion = {
  who: ({ t }) => ({
    cindrake: {
      act(s) {
        const far = 1 - ease(t, -0.05, 0.32);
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
  nears: 0.05,
  who({ t }, still) {
    const out = KNOCKS_AT.reduce(
        (sum, at, i) => sum + HARD[i] * bump(t, at - 0.02, at + 0.2),
        0,
      ),
      shakes = KNOCKS_AT.reduce(
        (sum, at, i) => sum + HARD[i] * jolt(t, at, 44, 13),
        0,
      ),
      startled = t > KNOCKS_AT[0] + 0.06,
      cindrake = still("cindrake");
    return {
      cindrake: {
        stares: true,
        box: { ...(cindrake.box as HeldBox), knocked: { side: "right", out } },
        ...(startled ? {} : { mood: "determined", mouth: "forced" }),
        act(s) {
          s.move(-0.5 * shakes, 0);
          if (!startled) bows(s, 4);
        },
      } satisfies Partial<Actor>,
      mossloth: {
        stares: true,
        ...(startled ? {} : { mood: "gentle" }),
        act(s) {
          // (It gets each one in the back.)
          s.move(1.1 * out, 0);
          s.move(0.4 * shakes, 0);
        },
      },
    };
  },
  faces: {
    cindrake: [{ mood: "determined" }],
    mossloth: [{ mood: "gentle" }],
  },
};

const sinksToIt: Motion = {
  nears: 0.08,
  who: ({ t }) => ({
    cindrake: {
      act(s) {
        const far = 1 - ease(t, 0.05, 0.75);
        bows(s, -17 * far);
        leansBack(s, 3 * far);
      },
    },
  }),
};

export const LAST_DOOR_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 15: delivers, 16: jabs, 17: setsItDown, 18: counts, 19: isAnOven },
  ...{ 20: bakes, 21: leansIn, 22: knocks, 23: sinksToIt },
};
