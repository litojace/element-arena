/** What the bang threw up comes down, and Mossloth's arm goes up: shots 38 to
 *  43. */
import { IN_ITS_ARMS } from "../../cast/pyranda-poses";
import { IN_THE_WOOD, middleOfStuck } from "../../cast/spoon-in-wood";
import { both, FRONT, posesOf, SIDE } from "../../../../engine/arm-poses";
import { bump, clamp, ease, jolt, mix } from "../../../../engine/time";
import {
  bodyGettingUp,
  legsGettingUp,
  PAWS_BESIDE,
  PAWS_PUSH,
} from "../../cast/getting-up";
import type { Ready } from "../../clips/clip";
import type { InRoom } from "../../kitchen/room";
import { bows, leansBack, tilts } from "../../cast/leaning";
import { DRIFT, FLOUR_DRIFT, MOSSLOTH, PYRANDA_ALONE } from "../../kitchen-map";
import type { Bones } from "../../../../engine/skeleton";
import type { Place } from "../../kitchen/lens";
import { drawBubbleRound } from "../../kitchen/slow-bubble";
import { drawSplinters } from "../../kitchen/splinters";
import { AT_THE_END } from "../../shots/after-slam";
import { bagStays } from "../../shots/bag-stays";
import { afterTheBlast, floorMarks } from "../../shots/over-flour";
import {
  CAUGHT,
  boxBesideIt,
  BY_THE_SACKS,
  SINKS_TO,
  TURNS,
} from "../../shots/still-counts";
import { HANGS, SLIPS, STUCK, warmLight } from "../../shots/spoon-in-beam";
import type { Change, Motion } from "../motion";
import { armsThrough, shutFrom, walks } from "../moves";
import { theShot } from "../../plan/timed";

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

const DOWN = { voltkit: 0.5, box: 1.2 } as const,
  COMES_ALONG = { voltkit: 1.35, box: 2.4 } as const;
/** What the blast blew up of the floor's flour rolls over it toward us, over the
 *  marks in it, and lies down: they are gone. */
const ROLLS_OVER = { from: -0.6, by: 5.2, over: 0.5, clouds: 13 } as const,
  COVERED = 0.26,
  /** So long the wave lies over the bench: what comes down on it does so
   *  under that. */
  SETTLES = 0.7;
const comeDown: Motion = {
  who({ t }, still) {
    const falls = clamp(t / DOWN.voltkit) ** 1.6,
      lands = bump(t, DOWN.voltkit - 0.02, DOWN.voltkit + 0.3),
      caught = t >= DOWN.box,
      weighs = bump(t, DOWN.box - 0.03, DOWN.box + 0.24);
    return {
      // (Blown out along the bench: it comes toward us as it falls.)
      voltkit: {
        at: {
          ...FLOUR_DRIFT,
          ...{ x: FLOUR_DRIFT.x - COMES_ALONG.voltkit * (1 - falls), up: 0 },
        },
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
        // (Dazed.)
        mouth: "eek",
        act: (s) => s.squash(1 + 0.14 * lands, 1 - 0.18 * lands),
      },
      // (One slow step more, while all that comes down.)
      mossloth: {
        at: {
          ...MOSSLOTH[3],
          ...{ x: MOSSLOTH[3].x - 0.25 * (1 - ease(t, 0.45, 0.9)), up: 0 },
        },
        act(s) {
          const lifts = bump(t, 0.45, 0.92);
          tilts(s, 3 * lifts);
          s.move(0, -1.2 * lifts);
        },
      },
      pyranda: {
        // (It sinks under it, a little further than it stays.)
        box: caught
          ? { ...IN_ITS_ARMS, tip: IN_ITS_ARMS.tip + 4 * weighs }
          : undefined,
        act: (s) => s.squash(1 + 0.08 * weighs, 1 - 0.12 * weighs),
      },
    };
  },
  scene({ t }, _, ready) {
    const k = clamp(t / DOWN.box);
    return {
      covers: afterTheBlast(
        ready,
        t < COVERED ? { floor: floorMarks(ready.flour) } : {},
        ease(t, 0, SETTLES),
      ),
      things: [
        // (Cindrake's drift goes with the marks.)
        ...(t < COVERED
          ? [ready.drift({ ...DRIFT, up: 0 }, "torn" as const)]
          : []),
        ...bagStays(ready),
        ...(k < 1
          ? [
              ready.tumblingBox(
                {
                  x: PYRANDA_ALONE.x - COMES_ALONG.box * (1 - k),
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
    const { from, by, over, clouds } = ROLLS_OVER,
      rolls = clamp(t / over),
      thick = 0.36 * (1 - ease(t, 0.55 * over, 1.4 * over));
    c.save();
    c.filter = "blur(16px)";
    // (Along the floor before the bench, a low wave with a ragged front.)
    for (let i = 0; i < clouds; i++)
      poof(
        ...([c, lens] as const),
        {
          x: from + by * rolls + 0.6 * Math.sin(i * 2.4),
          ...{ y: 0.9 + 0.3 * i, up: 0.12 },
        },
        t + 0.05,
        { wide: 0.95 + 0.3 * Math.sin(i * 1.7), lasts: 1.1, thick },
      );
    c.restore();
    poof(c, lens, { ...FLOUR_DRIFT, up: 0.12 }, t - DOWN.voltkit, {
      ...{ wide: 1.3, lasts: 0.9, thick: 0.6 },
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

/** Its head well back, its whole face to its spoon over there. */
const looksUpAtIt: Change = {
  stares: true,
  act(s) {
    s.p.head.y -= 2.5;
    tilts(s, 11);
  },
};
const STEP = { from: 0.08, to: 0.42, turns: 0.46 } as const,
  NODS = { from: 1.7, to: 2.05 } as const;
const lastStep: Motion = {
  who(m) {
    const { t } = m,
      k = ease(t, STEP.from, STEP.to),
      says = m.says(0),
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
      cindrake: looksUpAtIt,
    };
  },
  faces: {
    pyranda: [{ mood: "surprised", gaze: "up" }],
  },
};

/** It rocks twice, further each time, slides out, and is gone. */
const ROCKS = { from: 0.05, slides: 0.42, out: 0.6 } as const,
  /** Units a second, every second. */
  GRAVITY = 9;
/** The bubble has it: how high over where it hangs then, and in how many
 *  seconds the honey takes its speed. */
const SOAKS = { by: 0.15, in: 0.05 } as const;
const OUT_OF = middleOfStuck(STUCK, HANGS, IN_THE_WOOD);
/** From the beam to the bubble, in seconds. */
const FALLS_FOR = Math.sqrt((2 * (OUT_OF.up - CAUGHT.up - SOAKS.by)) / GRAVITY);
/** Free in the air, `age` seconds after it is out: faster and faster, over 42
 *  and 42b alike, once round on its way. */
const spoonFalls = (age: number): { at: Place; turn: number } => {
  const k = age / FALLS_FOR;
  return {
    at: {
      x: mix(OUT_OF.x, CAUGHT.x, k),
      y: mix(OUT_OF.y, CAUGHT.y, k),
      up: OUT_OF.up - (GRAVITY / 2) * age ** 2,
    },
    turn: mix(HANGS, TURNS.caught - 360, k),
  };
};
const comesOut: Motion = {
  nears: 0,
  scene({ t }, _, { stuck, spoon, hole }) {
    const rocks = clamp((t - ROCKS.from) / (ROCKS.out - ROCKS.from)),
      turn = HANGS + (5 + 13 * rocks) * Math.sin(rocks * Math.PI * 4),
      pulled =
        SLIPS.by +
        (IN_THE_WOOD - SLIPS.by) * ease(t, ROCKS.slides, ROCKS.out) ** 2,
      falls = Math.max(0, t - ROCKS.out),
      { at, turn: turned } = spoonFalls(falls);
    return {
      things: [
        ...(falls
          ? [hole(STUCK), spoon(at, turned)]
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

/** On from where 42 left it, down past the lamps, and into the bubble. */
const BEFORE_42B = theShot(42).lasts - ROCKS.out;
const FALLS = {
  caught: FALLS_FOR - BEFORE_42B,
  ends: theShot(42.5).lasts,
} as const;
/** How far it still sinks in a second, once it is caught. */
const CREEPS = 0.12;
function spoonCaught(t: number): { at: Place; turn: number } {
  if (t < FALLS.caught) return spoonFalls(BEFORE_42B + t);
  const slow = t - FALLS.caught,
    round = slow / (FALLS.ends - FALLS.caught);
  return {
    at: {
      ...CAUGHT,
      up: CAUGHT.up + SOAKS.by * Math.exp(-slow / SOAKS.in) - CREEPS * slow,
    },
    turn: mix(TURNS.caught, TURNS.on, round),
  };
}
/** Its paws toward the bubble while that is over it. */
const higher = ({ upper, fore }: Bones): Bones => ({
    upper: upper + 34,
    fore: fore + 40,
  }),
  { farReaches, reaches } = posesOf("mossloth").side,
  UP_TO_IT = both(higher(farReaches), higher(reaches));
/** (43 goes on in the same picture: the camera stands still in both.) */
const catchesIt: Motion = {
  nears: 0,
  who({ t }) {
    return {
      mossloth: {
        arms: armsThrough(
          [
            { at: -1, arms: both(SIDE.farHangs, SIDE.hangs) },
            { at: 0.1, over: 0.45, arms: UP_TO_IT },
          ],
          t,
        ),
      },
    };
  },
  scene({ t }, _, ready) {
    const { at, turn } = spoonCaught(t);
    return {
      things: [...bagStays(ready), boxBesideIt(ready), ready.spoon(at, turn)],
    };
  },
  over: (c, t, _, { lens }) =>
    drawBubbleRound(c, lens, t, spoonCaught(t).at, { caught: FALLS.caught }),
};

/** So far to the side the bubble goes on its way down, in units. */
const PASSES = 0.09;
/** The bubble lets go a hand's width over the floor. */
const LETS_GO = 1.48,
  CLONK = 1.6;
/** On its way down in the bubble, and out of it, until it lies. */
function spoonSinks(t: number): { at: Place; turn: number } {
  const k = clamp(t / LETS_GO),
    drops = clamp((t - LETS_GO) / (CLONK - LETS_GO)) ** 2,
    hops = 0.07 * bump(t, CLONK, CLONK + 0.18),
    starts = CAUGHT.up - CREEPS * (FALLS.ends - FALLS.caught);
  return {
    at: {
      ...SINKS_TO,
      // (Past Mossloth's nose and paws, not over them.)
      y: SINKS_TO.y - PASSES * ease(k, 0, 0.7),
      up: mix(mix(starts, SINKS_TO.up, k), 0.05, drops) + hops,
    },
    turn:
      mix(mix(TURNS.on, TURNS.last, k), TURNS.lies, drops) +
      4 * jolt(t, CLONK, 40, 12),
  };
}
/** In the air it comes round from upright to lying; then it lies as a spoon
 *  does, once it has hopped. */
function spoonComesDown(t: number, { spoon, spoonLying }: Ready): InRoom {
  const { at, turn } = spoonSinks(t);
  if (t < CLONK) return spoon(at, turn, -80 * ease(t, LETS_GO, CLONK));
  return spoonLying(
    { ...at, up: at.up - 0.05 },
    0,
    1,
    4 * jolt(t, CLONK, 40, 12),
  );
}
/** Eyes that go down with the spoon, from either side of it. */
const FOLLOWS = {
  right: [
    [0, "up-right"],
    [0.55, "right"],
    [1.05, "down-right"],
  ],
  left: [
    [0, "up-left"],
    [0.55, "left"],
    [1.05, "down-left"],
  ],
} as const;
const gazeAt = <Side extends keyof typeof FOLLOWS>(side: Side, t: number) =>
  FOLLOWS[side].findLast(([from]) => t >= from)![1];
const followsWith = (side: keyof typeof FOLLOWS) =>
  FOLLOWS[side].map(([, gaze]) => ({ mood: "surprised" as const, gaze }));
/** As it lies there Cindrake gets up, on its own spot, and is off to it;
 *  Voltkit, who sits by it, sees that. */
const GETS_UP = {
    /** It sees its spoon come down, and its brows come down too. */
    sees: 1.62,
    /** It leans on its paws; pushes itself up; and stands. */
    ...{ leans: 1.66, pushes: 1.82, up: 2.06 },
    /** It turns to the spoon behind its lids, and goes there. */
    ...{ shuts: 2.04, turns: 2.14, goes: 2.18 },
    /** Units a second, to the picture's right. */
    pace: 0.62,
  } as const,
  SEES_IT = 2.12;
const GLARES = { mood: "determined", gaze: "down-right" } as const,
  CROSS = { mood: "determined", gaze: undefined } as const;
const shutInTurn = (t: number) => shutFrom(t, GETS_UP.shuts, GETS_UP.turns);
/** Up off its seat, its face to us and its eyes on its spoon. */
function getsUp(t: number): Change {
  const { leans, pushes, up: stands } = GETS_UP,
    leant = ease(t, leans, pushes),
    up = ease(t, pushes, stands),
    lands = bump(t, stands - 0.03, stands + 0.12);
  return {
    ...{ ...GLARES, anew: true, mouth: "flat", stares: true },
    ...{ legs: legsGettingUp(up), sits: up < 1 ? 1 - up : undefined },
    arms: armsThrough(
      [
        { at: -1, arms: PAWS_BESIDE },
        { at: leans, over: pushes - leans, arms: PAWS_PUSH },
        { at: pushes + 0.06, over: 0.16, arms: both(FRONT.hangs) },
      ],
      t,
    ),
    act(s) {
      bodyGettingUp(s, "cindrake", up);
      const weighs = leant * (1 - up);
      s.squash(
        1 + 0.05 * weighs + 0.03 * lands,
        1 - 0.1 * weighs - 0.05 * lands,
      );
      s.p.head.y += HEADS_SINK + 3 * weighs - HEADS_SINK * up;
      s.shut(shutInTurn(t));
    },
  };
}
/** Off to its spoon along its own floor line, the way it faces. */
function goesToIt(t: number): Change {
  const { goes, pace, turns } = GETS_UP,
    lasts = 1.6,
    from = -BY_THE_SACKS.y,
    way = walks(
      "cindrake",
      {
        ...{ from, to: from + pace * lasts, facing: "right", pace: "walk" },
        ...{ start: goes, end: goes + lasts, ramp: 0.08 },
      },
      t,
    );
  return {
    ...{ ...CROSS, anew: true, facing: "right", sits: undefined },
    ...{ mouth: "flat", stares: true, arms: way.arms },
    legs: t < goes ? undefined : way.legs,
    at: { ...BY_THE_SACKS, y: -way.along },
    act(s) {
      way.act(s);
      leansBack(s, -5 * ease(t, turns, goes + 0.1));
      s.shut(shutInTurn(t));
    },
  };
}
/** Heads go down with the spoon, from as they were at the end of 42b. */
const HEADS_SINK = 2.5;
const sinks: Motion = {
  nears: 0,
  who({ t }, still) {
    const k = clamp(t / CLONK),
      follows = (late: number) => HEADS_SINK * clamp(k - late),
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
    const waits = looks(0.05),
      cindrake: Change =
        t < GETS_UP.leans
          ? {
              ...waits,
              ...(t < GETS_UP.sees ? { gaze: gazeAt("right", t) } : GLARES),
            }
          : t < GETS_UP.turns
            ? getsUp(t)
            : goesToIt(t);
    return {
      pyranda: { ...looks(0), gaze: gazeAt("right", t) },
      mossloth: {
        ...looks(0.09),
        // (Its paws let go with the bubble.)
        arms: armsThrough(
          [
            { at: -1, arms: UP_TO_IT },
            { at: 0.1, over: 1, arms: still("mossloth").arms ?? [] },
            {
              ...{ at: LETS_GO, over: 0.45 },
              arms: both(SIDE.farHangs, SIDE.hangs),
            },
          ],
          t,
        ),
      },
      voltkit:
        t < SEES_IT
          ? { ...looks(0.03), gaze: gazeAt("left", t) }
          : {
              // (Whose fault was it again? It shrinks and makes room.)
              ...{ mood: "worried", afraid: true, gaze: "left" },
              ...{ mouth: "flat", stares: true },
              at: {
                ...FLOUR_DRIFT,
                ...{
                  y: FLOUR_DRIFT.y - 0.1 * ease(t, SEES_IT, SEES_IT + 0.25),
                  up: 0,
                },
              },
              act(s) {
                s.p.head.y += mix(
                  HEADS_SINK,
                  4,
                  ease(t, SEES_IT, SEES_IT + 0.14),
                );
                // (All of its head in one, ears too.)
                tilts(s, 5 * ease(t, SEES_IT, SEES_IT + 0.25));
              },
            },
      cindrake,
    };
  },
  scene({ t }, _, ready) {
    return {
      things: [
        ...bagStays(ready),
        boxBesideIt(ready),
        spoonComesDown(t, ready),
      ],
    };
  },
  faces: {
    pyranda: followsWith("right"),
    cindrake: [...followsWith("right"), ...[GLARES, CROSS]],
    voltkit: [
      ...followsWith("left"),
      { mood: "worried", afraid: true, gaze: "left" },
    ],
  },
  over: (c, t, _, { lens }) =>
    drawBubbleRound(c, lens, t, spoonSinks(t).at, { ends: LETS_GO }),
};

export const STILL_COUNTS_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 38: sticks, 39: comeDown, 40: opensItsEye, 41: lastStep },
  ...{ 42: comesOut, 42.5: catchesIt, 43: sinks },
};
