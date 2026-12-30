/** The shadow with the axe, and who throws it: shots 10 to 14. */
import { both, FRONT, posesOf } from "../../../../engine/arm-poses";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, ease, mix, swings } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { bows, tilts } from "../../cast/leaning";
import { BENCH, CAKE } from "../../kitchen-map";
import { CINDRAKE_LINES } from "../../cast/cindrake-poses";
import { poseIn } from "../../cast/line-pose";
import { withBag } from "../../cast/with-bag";
import { dimmed, lampsOut } from "../../kitchen/evening";
import { LINKED } from "../../shots/linked";
import { BAG_DOWN, putDown } from "../../shots/shadow";
import type { Motion } from "../motion";
import { armsThrough, wavers, walks } from "../moves";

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
const PUTS_DOWN = { from: 0.3, stands: 0.52 } as const;
const LINKS = { voltkit: 0.55, mossloth: 0.65 } as const;
/** Mossloth is pulled in by the paw. */
const PULLED = { from: 0.42, to: 0.75, far: 0.42 } as const;
/** Until here Voltkit still has its grin. */
const GRINS = 0.2;
const HOLDS_IT = {
  facing: "down",
  mood: "worried",
  arms: both(FRONT.hangs),
} as const;
const HUGS = FRONT.belly,
  HANGS = FRONT.hangs,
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
      first = ease(t, LINKS.voltkit, LINKS.voltkit + 0.3),
      second = ease(t, LINKS.mossloth, LINKS.mossloth + 0.3),
      shrinks =
        (far: number): NonNullable<Actor["act"]> =>
        (s) => {
          s.squash(1 + 0.05 * flinch * far, 1 - 0.07 * flinch * far);
          wavers(s, t, 0.25 * far);
        };
    const claws = posesOf("mossloth").front.hangs,
      comes = 1 - ease(t, PULLED.from, PULLED.to),
      letsGo = ease(t, PUTS_DOWN.from, PUTS_DOWN.stands),
      stoops = bump(t, PUTS_DOWN.from - 0.1, PUTS_DOWN.stands + 0.2);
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
        arms: both(FRONT.up, {
          upper: mix(HANGS.upper, OUT.upper, first),
          fore: mix(HANGS.fore, OUT.fore, first),
        }),
        box: { onHead: true, tip: 4 + 5 * swings(t, CHOPS[2], 16, 4) },
        act: shrinks(1),
      },
      pyranda: {
        arms: both(
          {
            // (From round the bag down to its side, and only then out.)
            upper: mix(mix(HUGS.upper, HANGS.upper, letsGo), OUT.upper, first),
            fore: mix(mix(HUGS.fore, HANGS.fore, letsGo), OUT.fore, first),
          },
          {
            upper: mix(HANGS.upper, OUT.upper, second),
            fore: mix(HANGS.fore, OUT.fore, second),
          },
        ),
        act(s) {
          shrinks(1.3)(s);
          s.squash(1 + 0.08 * stoops, 1 - 0.14 * stoops);
        },
        ...(t < PUTS_DOWN.from ? withBag(HOLDS_IT) : {}),
      },
      mossloth: {
        at: { ...at, x: at.x + PULLED.far * comes },
        act: (s) => tilts(s, -7 * bump(t, PULLED.from, PULLED.to + 0.2)),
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
  scene({ t }, _, ready) {
    const k = ease(t, PUTS_DOWN.from, PUTS_DOWN.stands);
    return {
      things:
        t < PUTS_DOWN.from
          ? []
          : putDown(ready, {
              x: mix(LINKED.pyranda, BAG_DOWN.x, k),
              y: mix(2.3, BAG_DOWN.y, k),
              up: 0.12 * k * (1 - k),
            }),
    };
  },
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
  faces: { voltkit: [{ mood: "surprised", gaze: "up-left" }] },
};

/** It turns to the wall, slowly, and it knows. */
const TURNS_TO_IT = 0.22;
const squints: Motion = {
  who: ({ t }) => ({
    mossloth:
      t < TURNS_TO_IT
        ? {
            ...{ anew: true, facing: "down", mouth: "shut" },
            arms: both(posesOf("mossloth").front.hangs),
            act: (s) => tilts(s, -9 * ease(t, 0.02, TURNS_TO_IT)),
          }
        : { act: (s) => bows(s, 9 * (1 - ease(t, TURNS_TO_IT, 0.5))) },
    pyranda: { act: (s) => wavers(s, t, 0.25) },
  }),
};

/** The shadow shrinks, and slips in behind the cake before its owner is out. */
const SHRINKS = 0.66,
  SLIPS_IN = 0.48;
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
        },
      };
    }
    const { along, act, legs } = walks(
        "cindrake",
        {
          ...{ from: -0.1, to: at.x, facing: "right" },
          ...{ start: SHRINKS - 0.05, end: 1.55, ramp: 0.12 },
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
const LAMPS_BACK = 0.9;

/** So long it is still turned to the door, as it came. */
const TURNS_TO_US = 0.12;
const RAISED = { upper: 74, fore: 118 } as const,
  LOWER = { upper: 66, fore: 92 } as const;
const waves: Motion = {
  who(m) {
    const { t } = m,
      late = m.says(0) + 0.45,
      asks = m.says(1),
      k = 1 - bump(t, 0.05, 0.35) - bump(t, late - 0.1, late + 0.2);
    if (t < TURNS_TO_US) {
      const { act, ...came } = poseIn(CINDRAKE_LINES, 13);
      return { cindrake: { anew: true, ...came, flame: 1.1, act } };
    }
    return {
      cindrake: {
        arms: armsThrough(
          [
            { at: -1, arms: both(RAISED, FRONT.hip) },
            { at: asks - 0.1, arms: both(LOWER, FRONT.offers) },
          ],
          t,
        ).map((it, i) =>
          i || t > asks - 0.1
            ? it
            : {
                ...it,
                bones: {
                  upper: mix(LOWER.upper, RAISED.upper, k),
                  fore: mix(LOWER.fore, RAISED.fore, k),
                },
              },
        ),
        act(s) {
          s.move(0, -2.6 * bump(t, late, late + 0.25));
          tilts(s, 6 * ease(t, asks - 0.1, asks + 0.2));
        },
      },
    };
  },
};

export const SHADOW_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 10: chops, 11: whispers, 12: squints, 13: marchesOut, 14: waves },
};
