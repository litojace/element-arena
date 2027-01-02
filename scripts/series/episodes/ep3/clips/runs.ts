/** Shots 25 and 26: Voltkit runs for it, and our eye runs along. */
import { alive } from "../../../engine/acting";
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import type { LegPose } from "../../../engine/legs";
import { swaying, TAILS } from "../../../engine/tail-poses";
import { clamp, ease, mix, swings } from "../../../engine/time";
import type { Actor } from "../cast/roof-actors";
import { RUNS, strideAt } from "../plan/gallop-lands";
import { LANDS_RUNNING, POPS_OFF } from "../plan/moments";
import { HOLDS } from "../props/pulling-tail";
import { spotOnTail } from "../props/spot-on-tail";
import { COILEMUR_AT } from "../shots/before-coilemur";
import { coilemurPulls } from "../shots/hangs-on-tail";
import {
  alongTheRoof,
  RUNS_FOR_IT,
  wireBetween,
  wireOn,
} from "../shots/runs-for-it";
import { shotOf, type Clip } from "./clip";
import { gallop } from "./gallop";
import { swungTail } from "./swinging";

/** With both feet against the tail, off, and down running; faster than that the
 *  eye can't follow. */
const OFF = { far: 0.16, from: 7.62, pace: 3.9 } as const,
  /** It comes nearer to us than its friends, past them. */
  NEARER = { y: 0.6, at: [0.55, 1] } as const,
  /** Our eye: before the tail first, then a little ahead of the runner. */
  EYE = { from: 7.45, ahead: 0.88, goes: [0.24, 0.85] } as const;
const runsTo = (t: number) =>
  OFF.from -
  OFF.far * ease(t, 0.04, POPS_OFF) -
  OFF.pace * Math.max(0, t - POPS_OFF);
/** Its feet on the tail behind it, its knees bent, and then long. */
const pushesWith = (k: number): LegPose[] =>
  [true, false].map((near) => ({
    leg: near ? "legR" : "legL",
    hip: { x: near ? 5 : -2, y: -9 },
    foot: { x: (near ? 10 : 7) + 6 * k, y: near ? -5 : -9 },
    toes: -1,
    sole: -1.2,
    near,
  }));
function getsOff(still: Actor, t: number): Actor {
  const x = runsTo(t),
    y = mix(still.at.y, NEARER.y, ease(t, ...NEARER.at));
  if (t < POPS_OFF)
    return {
      ...{ ...still, at: { ...still.at, x }, mouth: "strained" },
      legs: pushesWith(ease(t, 0.03, POPS_OFF)),
      tail: { bends: [-30, -60, -80, -60, -30], edge: 0 },
    };
  const k = clamp((t - POPS_OFF) / (LANDS_RUNNING - POPS_OFF)),
    { up, legs } = gallop(strideAt(RUNS.along, Math.max(0, t - LANDS_RUNNING)));
  return {
    ...{ ...still, legs },
    at: { x, y, up: mix(still.at.up + 0.16 * Math.sin(Math.PI * k), up, k) },
    tail: swaying(TAILS.streams, t * 5, 9),
  };
}
/** Pyranda runs ahead, waves it on with its whole arm, and is passed. */
const HURRIES = { from: 6.3, pace: 2, y: 0.1 } as const;
function hurries(still: Actor, t: number): Actor {
  const { up, legs } = gallop(strideAt(RUNS.hurries, t)),
    waves = Math.sin(t * 15);
  return {
    ...{ ...still, legs },
    at: {
      x: HURRIES.from - HURRIES.pace * t,
      y: mix(still.at.y, HURRIES.y, ease(t, 0.5, 1.4)),
      up: 0.8 * up,
    },
    tail: { ...swaying(TAILS.streams, t * 7, 10), fire: 1.5 },
    arms: [
      arm("armL", SIDE.farReaches),
      arm("armR", { upper: 64 + 8 * waves, fore: 92 + 22 * waves }),
    ],
  };
}
const ALONG_THE_ROOF: Clip = {
  shot: shotOf(RUNS_FOR_IT, 25),
  seconds: 1.7,
  faces: { coilemur: [{ from: 0, mood: "happy", gaze: "left" }] },
  moves(t, { who: [voltkit, , pyranda, mossloth] }, { metal }) {
    const runner = getsOff(voltkit, t),
      free = t >= POPS_OFF,
      // (Bent after it, and back when it lets go.)
      tail = swungTail(HOLDS, {
        right:
          -0.05 * ease(t, 0.04, POPS_OFF) * (free ? 0 : 1) +
          0.12 * swings(t, POPS_OFF, 13, 3),
        up: 0,
      }),
      eye = mix(EYE.from, runner.at.x + EYE.ahead, ease(t, ...EYE.goes));
    return {
      lens: alongTheRoof(eye),
      ...(free
        ? wireBetween(
            spotOnTail({ x: COILEMUR_AT, y: runner.at.y, up: 0 }, tail, 1),
            runner,
          )
        : {}),
      who: [
        runner,
        coilemurPulls(
          metal,
          {
            ...{ mood: "happy", gaze: "left", arms: both(FRONT.shows) },
            mouth: free ? "agape" : "open",
            act: (s) => alive(s, t, 2.1, 0.8),
          },
          tail,
        ),
        hurries(pyranda, t),
        {
          ...mossloth,
          // (It looks after them; no more.)
          ...{ facing: t < 0.9 ? "right" : "left" },
          act: (s) => alive(s, t, 1.1, 1),
        },
      ],
    };
  },
};

const TAUT = { gains: 0.05, loses: 0.09 } as const,
  /** From where shot 25 left it, up to the door. */
  COMES = { until: 0.3, x: 0.62, y: 0.35 } as const;
/** Its tail whips until the wire has it. */
const WHIPS_UNTIL = 0.62;
const HAIR_FROM_THE_HANDLE: Clip = {
  shot: shotOf(RUNS_FOR_IT, 26),
  seconds: 1.2,
  moves(t, { who: [voltkit] }) {
    // A little nearer, a little nearer; then the wire takes it back.
    const comes = 1 - ease(t, -0.1, COMES.until),
      x =
        voltkit.at.x +
        COMES.x * comes +
        TAUT.gains * (1 - ease(t, 0, 0.75)) +
        TAUT.loses * ease(t, 0.95, 1.2),
      at = { ...voltkit.at, x, y: voltkit.at.y + COMES.y * comes };
    return {
      ...wireOn({ at }, 1.6, -0.05),
      who: [
        {
          ...{ ...voltkit, at, legs: gallop(strideAt(RUNS.onTheSpot, t)).legs },
          // Left and right behind it; then pulled straight back with the wire.
          tail: swaying(
            TAILS.streams,
            t * 11,
            22 * (1 - ease(t, WHIPS_UNTIL, WHIPS_UNTIL + 0.25)),
          ),
        },
      ],
    };
  },
};

export const RUNS_CLIPS: readonly Clip[] = [
  ALONG_THE_ROOF,
  HAIR_FROM_THE_HANDLE,
];
