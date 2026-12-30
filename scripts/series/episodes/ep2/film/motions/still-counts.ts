/** What the bang threw up comes down, and Mossloth's arm goes up: shots 38 to
 *  43. */
import { IN_ITS_ARMS } from "../../cast/pyranda-poses";
import { IN_THE_WOOD, middleOfStuck } from "../../cast/spoon";
import { both, FRONT, posesOf, SIDE } from "../../../../engine/arm-poses";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, jolt, mix } from "../../../../engine/time";
import { bows, tilts } from "../../cast/leaning";
import {
  FLOUR_DRIFT,
  MOSSLOTH,
  PYRANDA_ALONE,
  SPOON_LANDS,
} from "../../kitchen-map";
import type { Place } from "../../kitchen/lens";
import type { InRoom } from "../../kitchen/room";
import { drawBubbleRound } from "../../kitchen/slow-bubble";
import { drawSplinters } from "../../kitchen/splinters";
import { AT_THE_END } from "../../shots/after-slam";
import { bagStays } from "../../shots/bag-stays";
import {
  CAUGHT,
  CINDRAKE_COMES,
  putDown,
  SINKS_TO,
  TURNS,
} from "../../shots/still-counts";
import { HANGS, SLIPS, STUCK, warmLight } from "../../shots/spoon-in-beam";
import type { Motion } from "../motion";
import { armsThrough, walks } from "../moves";

const STICKS = 0.17;
const sticks: Motion = {
  nears: 0,
  scene({ t }, _, { stuck, spoon }) {
    const left = clamp(1 - t / STICKS),
      middle = middleOfStuck(STUCK, HANGS);
    return {
      things: [
        t < STICKS
          ? spoon({ ...middle, up: middle.up - 2.2 * left }, HANGS - 900 * left)
          : stuck(STUCK, HANGS + 12 * jolt(t, STICKS, 46, 3.4)),
        warmLight(),
      ],
    };
  },
  over: (c, t, _, { lens }) => drawSplinters(c, lens, STUCK, t - STICKS, 3),
};

const DOWN = { voltkit: 0.5, box: 1.2 } as const;
const comeDown: Motion = {
  who({ t }, still) {
    const falls = clamp(t / DOWN.voltkit) ** 1.6,
      lands = bump(t, DOWN.voltkit - 0.02, DOWN.voltkit + 0.3),
      caught = t >= DOWN.box,
      weighs = bump(t, DOWN.box, DOWN.box + 0.35);
    return {
      voltkit: {
        lifted: 2.1 * (1 - falls),
        arms: armsThrough(
          [
            { at: -1, arms: both(FRONT.up) },
            {
              ...{ at: DOWN.voltkit, over: 0.3 },
              arms: still("voltkit").arms ?? [],
            },
          ],
          t,
        ),
        act: (s) => s.squash(1 + 0.14 * lands, 1 - 0.18 * lands),
      },
      pyranda: {
        ...(caught ? {} : { box: undefined }),
        act: (s) => s.squash(1 + 0.01 * weighs, 1 - 0.014 * weighs),
      },
    };
  },
  scene({ t }, _, ready) {
    const k = clamp(t / DOWN.box);
    return {
      things: [
        ...bagStays(ready),
        ...(k < 1
          ? [
              ready.tumblingBox(
                {
                  x: PYRANDA_ALONE.x,
                  // (Along the picture that is to the left: into its arms.)
                  y: PYRANDA_ALONE.y + mix(-0.55, 0.38, k),
                  up: 0.36 + 3 * (1 - k * k),
                },
                // (Twice round, and in as it is held.)
                {
                  roll: -24 - 720 * (1 - k),
                  // (Its number comes round to us as it drops.)
                  ...{ stands: mix(0, IN_ITS_ARMS.turned - 90, k) },
                  tilt: mix(-35, 0, k),
                },
              ),
            ]
          : []),
      ],
    };
  },
  over(c, t, { poof }, { lens }) {
    poof(c, lens, { ...FLOUR_DRIFT, up: 0.12 }, t - DOWN.voltkit, {
      ...{ wide: 1.3, lasts: 1.3 },
    });
  },
};

/** Half open first; a look at what it holds; then it is asked. */
const opensItsEye: Motion = {
  nears: 0.06,
  who(m) {
    const { t } = m,
      half = ease(t, 0.3, 0.46),
      whole = ease(t, 0.7, 0.85),
      again = bump(t, 1.75, 1.95),
      proud = ease(t, 0.7, 1.4);
    return {
      pyranda: {
        glows: 1 + 0.5 * proud,
        stares: true,
        act(s) {
          s.shut(clamp(1 - 0.5 * half - 0.5 * whole + again));
          bows(s, -7 * (1 - whole));
        },
      },
    };
  },
};

const STEP = { from: 0.08, to: 0.42, turns: 0.46 } as const,
  NODS = { from: 1.7, to: 2.05 } as const,
  /** Cindrake far behind: it looks up for its spoon, then goes that way, and is
   *  still on its way when we cut to the spoon. */
  COMES = { looks: 0.15, from: 0.5, on: 0.5 } as const;
const lastStep: Motion = {
  who(m) {
    const { t } = m,
      k = ease(t, STEP.from, STEP.to),
      says = m.says(0),
      comes = CINDRAKE_COMES,
      { along, legs, arms, act } = walks(
        "cindrake",
        {
          ...{ from: comes.from.x, to: comes.to.x, facing: "right" },
          ...{ start: COMES.from, end: m.lasts + COMES.on, pace: "plod" },
        },
        t,
      ),
      nods =
        bump(t, says - 0.05, says + 0.5) + bump(t, NODS.from, NODS.to) * 0.7,
      // (Something cracks overhead: whoever isn't slow looks up.)
      hears = () => {
        const from = SLIPS.at + 0.08;
        return {
          ...(t > from ? { gaze: "up" as const } : {}),
          act: (s: Parameters<typeof bows>[0]) =>
            bows(s, -9 * ease(t, from, from + 0.15)),
        };
      };
    return {
      mossloth: {
        at: {
          ...AT_THE_END.mossloth,
          x: mix(MOSSLOTH[3].x, MOSSLOTH[4].x, k),
        },
        ...(t < STEP.turns
          ? {
              ...{ anew: true, facing: "down", mouth: "shut" },
              arms: both(posesOf("mossloth").front.hangs),
            }
          : {}),
        act(s) {
          if (t < STEP.turns) {
            const sways = Math.sin((t / STEP.to) * Math.PI * 2);
            tilts(s, 3.5 * sways * (1 - ease(t, STEP.to - 0.15, STEP.to)));
            s.move(0, -1.3 * Math.abs(sways));
          } else {
            bows(s, -10 + 14 * nods);
            s.move(0, -1.2 * bump(t, STEP.turns, STEP.turns + 0.2));
          }
        },
      },
      pyranda: { glows: 1.4, stares: true, ...hears() },
      cindrake: {
        at: { ...comes.to, x: along },
        ...{ facing: "right", legs, arms, tail: TAILS.counters },
        ...{ gaze: t > COMES.looks ? "up" : undefined, stares: true },
        act(s) {
          act(s);
          bows(s, -9 * ease(t, COMES.looks, COMES.looks + 0.25));
        },
      },
    };
  },
  faces: {
    pyranda: [{ mood: "surprised", gaze: "up" }],
    cindrake: [{ mood: "surprised" }],
  },
};

/** It rocks twice, further each time, slides out, and is gone. */
const ROCKS = { from: 0.05, slides: 0.42, out: 0.6 } as const,
  /** Units a second, every second. */
  GRAVITY = 9;
const comesOut: Motion = {
  nears: 0,
  scene({ t }, _, { stuck, spoon, hole }) {
    const rocks = clamp((t - ROCKS.from) / (ROCKS.out - ROCKS.from)),
      turn = HANGS + (5 + 13 * rocks) * Math.sin(rocks * Math.PI * 4),
      pulled =
        SLIPS.by +
        (IN_THE_WOOD - SLIPS.by) * ease(t, ROCKS.slides, ROCKS.out) ** 2,
      falls = Math.max(0, t - ROCKS.out),
      middle = middleOfStuck(STUCK, HANGS, IN_THE_WOOD);
    return {
      things: [
        ...(falls
          ? [
              hole(STUCK),
              spoon(
                { ...middle, up: middle.up - (GRAVITY / 2) * falls ** 2 },
                HANGS - 160 * falls,
              ),
            ]
          : [stuck(STUCK, turn, pulled)]),
        warmLight(),
      ],
    };
  },
  over(c, t, _, { lens }) {
    drawSplinters(c, lens, STUCK, t - ROCKS.slides, 3);
    drawSplinters(c, lens, STUCK, t - ROCKS.out, 5);
  },
};

/** Down past the lamps, and into the bubble. */
const FALLS = { high: 1.9, caught: 0.5, ends: 1.5 } as const;
/** How far it still sinks in a second, once it is caught. */
const CREEPS = 0.12;
function spoonCaught(t: number): { at: Place; turn: number } {
  const k = clamp(t / FALLS.caught),
    slow = Math.max(0, t - FALLS.caught),
    round = slow / (FALLS.ends - FALLS.caught);
  return {
    at: {
      ...CAUGHT,
      up: CAUGHT.up + FALLS.high * (1 - k ** 1.6) - CREEPS * slow,
    },
    turn: mix(TURNS.caught, TURNS.on, round) + 130 * (1 - k),
  };
}
const catchesIt: Motion = {
  nears: 0.05,
  who({ t }, still) {
    return {
      mossloth: {
        // (It has been at it since 34.)
        arms: armsThrough(
          [
            { at: -1, arms: both(SIDE.farHangs, SIDE.hangs) },
            { at: -0.4, over: 0.8, arms: still("mossloth").arms ?? [] },
          ],
          t,
        ),
      },
    };
  },
  scene({ t }, _, ready) {
    const { at, turn } = spoonCaught(t);
    return { things: [...putDown(ready), ready.spoon(at, turn)] };
  },
  over: (c, t, _, { lens }) =>
    drawBubbleRound(c, lens, t, spoonCaught(t).at, { caught: FALLS.caught }),
};

/** The bubble lets go a hand's width over the floor. */
const LETS_GO = 1.88,
  CLONK = 2;
/** On its way down in the bubble, and out of it, until it lies. */
function spoonSinks(t: number): { at: Place; turn: number } {
  const k = clamp(t / LETS_GO),
    drops = clamp((t - LETS_GO) / (CLONK - LETS_GO)) ** 2,
    hops = 0.07 * bump(t, CLONK, CLONK + 0.18),
    starts = CAUGHT.up - CREEPS * (FALLS.ends - FALLS.caught);
  return {
    at: {
      ...SINKS_TO,
      up: mix(mix(starts, SINKS_TO.up, k), 0.05, drops) + hops,
    },
    turn:
      mix(mix(TURNS.on, TURNS.last, k), TURNS.lies, drops) +
      4 * jolt(t, CLONK, 40, 12),
  };
}
/** It waits for it on the floor, larger the nearer it is: `near` 0 to 1. */
const shadowOfSpoon = (near: number): InRoom => ({
  ...{ at: { ...SPOON_LANDS, up: 0 }, shadow: [48 * near, 20 * near] },
  ...{ surfaces: () => [], lights: [] },
});
const sinks: Motion = {
  who({ t }) {
    const k = clamp(t / CLONK),
      follows = (late: number) => mix(-5, 1.5, clamp(k - late)),
      jumps = bump(t, CLONK, CLONK + 0.22);
    const looks = (late: number) => ({
      stares: true,
      act(s: Parameters<typeof bows>[0]) {
        s.p.head.y += follows(late);
        s.move(0, -1.6 * jumps);
        // (A flinch, no more: no face is lost.)
        s.shut(0.05 * bump(t, CLONK + 0.02, CLONK + 0.2));
      },
    });
    return {
      ...{ pyranda: looks(0), mossloth: looks(0.09) },
      ...{ voltkit: looks(0.03), cindrake: looks(0.05) },
    };
  },
  scene({ t }, _, ready) {
    const { at, turn } = spoonSinks(t);
    return {
      things: [
        ...putDown(ready),
        shadowOfSpoon(clamp(1 - at.up / CAUGHT.up)),
        ready.spoon(at, turn),
      ],
    };
  },
  over: (c, t, _, { lens }) =>
    drawBubbleRound(c, lens, t, spoonSinks(t).at, { ends: LETS_GO }),
};

export const STILL_COUNTS_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 38: sticks, 39: comeDown, 40: opensItsEye, 41: lastStep },
  ...{ 42: comesOut, 42.5: catchesIt, 43: sinks },
};
