/** The shadow with the axe, and who throws it: shots 10 to 14. */
import { both, FRONT, posesOf } from "../../../../engine/arm-poses";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, ease, mix, swings } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { tilts } from "../../cast/leaning";
import { BENCH } from "../../kitchen-map";
import type { Motion } from "../motion";
import { armsThrough, shivers, walks } from "../moves";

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
const LINKS = { voltkit: 1.95, mossloth: 2.45 } as const;
const HANGS = FRONT.hangs,
  OUT = FRONT.out;
const chops: Motion = {
  who({ t }) {
    const flinch = Math.max(...CHOPS.map((at) => bump(t, at, at + 0.28))),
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
          shivers(s, t, 0.25 * far);
        };
    const claws = posesOf("mossloth").front.hangs;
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
            upper: mix(HANGS.upper, OUT.upper, first),
            fore: mix(HANGS.fore, OUT.fore, first),
          },
          {
            upper: mix(HANGS.upper, OUT.upper, second),
            fore: mix(HANGS.fore, OUT.fore, second),
          },
        ),
        act: shrinks(1.3),
      },
      mossloth: {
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
};

const whispers: Motion = {
  who: ({ t }) => ({
    voltkit: { act: (s) => shivers(s, t, 0.35) },
    pyranda: { act: (s) => shivers(s, t + 1, 0.5) },
  }),
};

/** Its head goes over to one side, and it knows. */
const squints: Motion = {
  who: ({ t }) => ({
    mossloth: { act: (s) => tilts(s, 11 * (1 - ease(t, 0.35, 0.6))) },
    pyranda: { act: (s) => shivers(s, t, 0.25) },
  }),
};

const SHRINKS = 0.8;
/** The shadow is small all at once, and out comes who threw it. */
const marchesOut: Motion = {
  who({ t }, still) {
    const { at } = still("cindrake");
    if (t < SHRINKS) {
      const k = ease(t, 0, SHRINKS);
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
            ...{ x: mix(0.95, 0.42, k), times: mix(2.6, 0.95, k) },
            lampUp: BENCH.tall + 0.08,
          },
        },
      };
    }
    const { along, act, legs } = walks(
        "cindrake",
        {
          ...{ from: 0.2, to: at.x, facing: "right" },
          ...{ start: SHRINKS - 0.15, end: 1.5, ramp: 0.12 },
        },
        t,
      ),
      forward = ease(along, 0.45, at.x);
    return {
      cindrake: {
        ...{ legs, act },
        at: { ...at, x: along, y: mix(-0.12, at.y, forward) },
      },
    };
  },
  faces: { cindrake: [{ mood: "determined" }] },
};

const RAISED = { upper: 74, fore: 118 } as const,
  LOWER = { upper: 66, fore: 92 } as const;
const waves: Motion = {
  who(m) {
    const { t } = m,
      late = m.says(0) + 0.45,
      asks = m.says(1),
      k = 1 - bump(t, 0.05, 0.35) - bump(t, late - 0.1, late + 0.2);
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
