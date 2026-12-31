/** The shadow with the axe, and who throws it: shots 10 to 14. */
import { both, FRONT, posesOf } from "../../../../engine/arm-poses";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, ease, mix, swings } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { bows, tilts } from "../../cast/leaning";
import { BENCH, CAKE } from "../../kitchen-map";
import { CINDRAKE_LINES } from "../../cast/cindrake-poses";
import { poseIn } from "../../cast/line-pose";
import { dimmed, lampsOut } from "../../kitchen/evening";
import { putDown } from "../../shots/shadow";
import type { Motion } from "../motion";
import { armsThrough, walks, wavers, winksAt } from "../moves";
import { sideSteps } from "../side-steps";

/** When what it swings comes down. */
const CHOPS = [0.3, 1.4, 2.5] as const;
/** How high its arm is: up slowly, down at once. */
const armUp = (t: number) => {
  const last = CHOPS.filter((at) => at - 0.08 <= t).at(-1);
  if (last === undefined) return 1;
  return t < last + 0.06
    ? 1 - ease(t, last - 0.08, last)
    : ease(t, last + 0.15, last + 0.8);
};
/** The shadow is so many times as big after each. */
const GROWS = [2.3, 2.6, 2.9, 3.25] as const;
/** Pyranda puts its bag down, and has them both by what it can get. */
const PUTS_DOWN = { from: 0.04, opens: 0.14, stands: 0.3 } as const;
/** It goes a step to Mossloth, takes its paw, and pulls it in by that; then it
 *  has Voltkit by the tail. */
const LINKS = { mossloth: 0.4, voltkit: 0.98 } as const;
const REACHES = { start: 0.34, end: 0.62, far: 0.24, steps: 1 } as const;
const PULLED = { start: 0.7, end: 1.1, far: 0.26 } as const;
/** Until here Voltkit still has its grin. */
const GRINS = 0.2;
const HOLDS_IT = { facing: "down", mood: "worried" } as const;
const HUGS = FRONT.belly,
  HANGS = FRONT.hangs,
  /** Both paws off the bag's sides: what is before them and what behind can
   *  change there without a hop. */
  CLEAR_OF_IT = { upper: 64, fore: 30 } as const,
  OUT = FRONT.out;
const chops: Motion = {
  who({ t }, still) {
    const { at } = still("mossloth"),
      flinch = Math.max(...CHOPS.map((at) => bump(t, at, at + 0.28))),
      grown = CHOPS.reduce<number>(
        (times, at, i) =>
          times + (GROWS[i + 1] - GROWS[i]) * ease(t, at, at + 0.5),
        GROWS[0],
      ),
      first = ease(t, LINKS.voltkit, LINKS.voltkit + 0.26),
      second = ease(t, LINKS.mossloth, LINKS.mossloth + 0.24),
      shrinks =
        (far: number): NonNullable<Actor["act"]> =>
        (s) => {
          s.squash(1 + 0.05 * flinch * far, 1 - 0.07 * flinch * far);
          wavers(s, t, 0.25 * far);
        };
    const claws = posesOf("mossloth").front.hangs,
      { x: own } = still("pyranda").at,
      goes =
        t < PULLED.start
          ? sideSteps({ ...REACHES, from: own, to: own + REACHES.far }, t)
          : sideSteps(
              { ...PULLED, steps: 1, from: own + REACHES.far, to: own },
              t,
            ),
      comes = sideSteps(
        { ...PULLED, steps: 2, from: at.x + PULLED.far, to: at.x },
        t,
      ),
      stands = t >= PUTS_DOWN.stands,
      letsGo = ease(t, PUTS_DOWN.stands, PUTS_DOWN.stands + 0.2),
      opens = ease(t, PUTS_DOWN.opens, PUTS_DOWN.stands - 0.02),
      // (Up again as it stands: else its nuts are before a mouth.)
      stoops = bump(t, PUTS_DOWN.from, PUTS_DOWN.stands),
      // (And a little taller than it is: its chin is off the nuts by then.)
      rises = bump(t, PUTS_DOWN.opens, 2 * PUTS_DOWN.stands - PUTS_DOWN.opens);
    // (Off the bag to both sides, down beside it, and only then out.)
    const downTo = {
      upper: mix(CLEAR_OF_IT.upper, HANGS.upper, letsGo),
      fore: mix(CLEAR_OF_IT.fore, HANGS.fore, letsGo),
    };
    return {
      cindrake: {
        arms: both(FRONT.hip, {
          upper: mix(52, 84, armUp(t)),
          fore: mix(52, 124, armUp(t)),
        }),
        spoon: { arm: "armR", turn: mix(84, 30, armUp(t)) },
        onWall: { x: 1.2, times: grown, lampUp: BENCH.tall + 0.08 },
      },
      voltkit: {
        ...(t < GRINS ? ({ mood: "normal", mouth: "own" } as const) : {}),
        // (Out as it was in its last shot: it stands there as it was.)
        arms: both(FRONT.up, OUT),
        box: { onHead: true, tip: 4 + 5 * swings(t, CHOPS[2], 16, 4) },
        act: shrinks(1),
      },
      pyranda: {
        ...{ at: { ...still("pyranda").at, x: goes.along }, legs: goes.legs },
        arms: both(
          {
            upper: mix(downTo.upper, OUT.upper, first),
            fore: mix(downTo.fore, OUT.fore, first),
          },
          {
            upper: mix(downTo.upper, OUT.upper, second),
            fore: mix(downTo.fore, OUT.fore, second),
          },
        ),
        act(s) {
          shrinks(1.3)(s);
          s.squash(
            1 + 0.02 * stoops - 0.02 * rises,
            1 - 0.045 * stoops + 0.06 * rises,
          );
          s.move(0, -0.7 * goes.steps);
          // (Over to it, and back with it.)
          tilts(
            s,
            6 * bump(t, REACHES.start, PULLED.start + 0.1) -
              4 * bump(t, PULLED.start, PULLED.end + 0.1),
          );
        },
        // (Both paws are round it until it stands: its foot is by theirs already.)
        ...(stands
          ? {}
          : {
              ...{ ...HOLDS_IT, bag: true, bagLoose: 2 * opens },
              // (Up to where it will stand, its nuts as high as the chin.)
              bagLower: -1.6 * opens,
              arms: both({
                upper: mix(HUGS.upper, CLEAR_OF_IT.upper, opens),
                fore: mix(HUGS.fore, CLEAR_OF_IT.fore, opens),
              }),
            }),
      },
      mossloth: {
        ...{ at: { ...at, x: comes.along }, legs: comes.legs },
        act(s) {
          tilts(s, -8 * bump(t, PULLED.start, PULLED.end + 0.2));
        },
        arms: both(
          {
            upper: mix(claws.upper, OUT.upper, second),
            fore: mix(claws.fore, OUT.fore, second),
          },
          claws,
        ),
      },
    };
  },
  scene: ({ t }, _, ready) => ({
    things: t < PUTS_DOWN.stands ? [] : putDown(ready),
  }),
  faces: { voltkit: [{ mood: "normal" }] },
};

/** From the corner of its eye, over its shoulder, and ahead again. */
const PEEPS = { from: 0.16, to: 0.5 } as const;
const whispers: Motion = {
  who: ({ t }) => ({
    voltkit: {
      gaze: t > PEEPS.from && t < PEEPS.to ? "up-left" : undefined,
      act: (s) => wavers(s, t, 0.35),
    },
    pyranda: { act: (s) => wavers(s, t + 1, 0.5) },
  }),
  faces: { voltkit: [{ mood: "worried", gaze: "up-left" }] },
};

/** It turns to the wall, slowly and behind a blink, and it knows. */
const TURNS_TO_IT = 0.22;
/** Its nose is long from the side: so much farther off, clear of a cheek. */
const NOSE_ROOM = 0.014;
const shutsToTurn = (t: number) => winksAt(t, [TURNS_TO_IT]);
const squints: Motion = {
  who: ({ t }, still) => ({
    mossloth:
      t < TURNS_TO_IT
        ? {
            ...{ anew: true, facing: "down", mouth: "shut" },
            arms: both(OUT, posesOf("mossloth").front.hangs),
            act(s) {
              tilts(s, -9 * ease(t, 0.02, TURNS_TO_IT));
              s.shut(shutsToTurn(t));
            },
          }
        : {
            at: {
              ...still("mossloth").at,
              x: still("mossloth").at.x + NOSE_ROOM,
            },
            act(s) {
              bows(s, 9 * (1 - ease(t, TURNS_TO_IT, 0.5)));
              s.shut(shutsToTurn(t));
            },
          },
    pyranda: {
      act(s) {
        wavers(s, t, 0.25);
        // (Out of the way of the nose that comes round.)
        tilts(s, -11 * ease(t, 0.08, TURNS_TO_IT + 0.1));
      },
    },
  }),
};

/** The shadow shrinks, and slips in behind the cake before its owner is out. */
const SHRINKS = 0.52,
  SLIPS_IN = 0.36;
/** Behind the cake until the whole of it is past the cake's edge, its tail's
 *  end last, at so far along; only then does it come forward: before, the cake
 *  would be behind it from one picture to the next. */
const PAST_THE_CAKE = CAKE.x + CAKE.wide / 2 + 0.44,
  BEHIND_THE_CAKE = [-0.12, CAKE.y - 0.1] as const;
/** The shadow is small all at once, and out comes who threw it. */
const marchesOut: Motion = {
  who({ t }, still) {
    const { at } = still("cindrake");
    if (t < SHRINKS) {
      const k = ease(t, 0, SHRINKS),
        gone = ease(t, SLIPS_IN, SHRINKS);
      return {
        cindrake: {
          ...{
            anew: true,
            facing: "down",
            mood: "determined",
            tail: TAILS.low,
          },
          at: { ...at, x: 0.4, y: -0.3 },
          arms: both(FRONT.hip, { upper: 80, fore: 112 }),
          spoon: { arm: "armR", turn: 46 },
          onWall: {
            ...{
              x: mix(mix(0.95, 0.42, k), -0.15, gone),
              times: mix(2.6, 0.95, k),
            },
            lampUp: BENCH.tall + 0.08,
          },
          // (It turns behind the cake: nobody sees that.)
          act: (s) => s.shut(winksAt(t, [SHRINKS])),
        },
      };
    }
    const { along, act, legs } = walks(
        "cindrake",
        {
          ...{ from: 0, to: at.x, facing: "right", pace: "march" },
          ...{ start: SHRINKS - 0.05, end: 1.33, ramp: 0.12 },
        },
        t,
      ),
      aside = ease(along, 0.3, PAST_THE_CAKE),
      forward = ease(along, PAST_THE_CAKE, at.x);
    return {
      cindrake: {
        ...{ legs, act },
        at: {
          ...at,
          x: along,
          y: mix(mix(...BEHIND_THE_CAKE, aside), at.y, forward),
        },
      },
    };
  },
  scene: ({ t }, still) => ({
    // (All seems well: the two by the door are back.)
    evening: dimmed(
      lampsOut(2 * (1 - ease(t, LAMPS_BACK, LAMPS_BACK + 0.35))),
      mix(0.68, 0.8, ease(t, 0, SHRINKS)),
    ),
    lens: still.lens,
  }),
  faces: { cindrake: [{ mood: "determined" }] },
};
const LAMPS_BACK = 0.75;

/** So long it is still turned to the door, as it came. */
const TURNS_TO_US = 0.12;
const RAISED = { upper: 74, fore: 118 } as const,
  LOWER = { upper: 66, fore: 92 } as const,
  STABS = { upper: 58, fore: 66 } as const;
const waves: Motion = {
  who(m) {
    const { t } = m,
      late = m.says(0) + 0.45,
      asks = m.says(1),
      // (One stab on "LATE": up, down at once, and slowly back.)
      up = bump(t, late - 0.2, late + 0.02),
      k = 1 - ease(t, late - 0.08, late + 0.03) + ease(t, late + 0.2, asks);
    if (t < TURNS_TO_US) {
      const { act, ...came } = poseIn(CINDRAKE_LINES, 13);
      return {
        cindrake: {
          ...{ anew: true, ...came, flame: 1.1 },
          act(s) {
            act?.(s);
            s.shut(winksAt(t, [TURNS_TO_US]));
          },
        },
      };
    }
    return {
      cindrake: {
        arms: armsThrough(
          [
            { at: -1, arms: both(RAISED, FRONT.hip) },
            { at: asks - 0.1, arms: both(LOWER, FRONT.offers), over: 0.36 },
          ],
          t,
        ).map((it, i) =>
          i || t > asks - 0.1
            ? it
            : {
                ...it,
                bones: {
                  upper: mix(STABS.upper, RAISED.upper, k) + 14 * up,
                  fore: mix(STABS.fore, RAISED.fore, k) + 16 * up,
                },
              },
        ),
        // (Its spoon goes with it: over its shoulder, and at us.)
        spoon: { arm: "armL", turn: -34 + 22 * up - 40 * (1 - k) },
        act(s) {
          s.shut(winksAt(t, [TURNS_TO_US]));
          s.move(0, -2.6 * bump(t, late - 0.04, late + 0.38));
          tilts(s, 6 * ease(t, asks - 0.1, asks + 0.2));
        },
      },
    };
  },
};

export const SHADOW_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 10: chops, 11: whispers, 12: squints, 13: marchesOut, 14: waves },
};
