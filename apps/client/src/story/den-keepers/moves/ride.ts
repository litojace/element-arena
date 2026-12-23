/**
 * A trip's legs as movement (docs/den-keepers.md, "How they get about"):
 * where its body is, which way it faces and how far it has gone, moment by
 * moment. It starts and stops gently, and steps keep time with the way gone,
 * so no foot slides. Pure numbers; ../puppet.ts plays them.
 */
import type { BodyId } from "../who";
import { SPEED, type Way } from "./gaits";
import type { Leg, Point } from "./paths";

export interface Sample {
  /** 0 to 1 through the stretch. */
  t: number;
  x: number;
  y: number;
  /** The way it heads, degrees from straight up, never a jump of a turn. */
  heading: number;
  /** Units gone since the stretch began. */
  gone: number;
}
/** The legs one after the other that are gone in one way. */
export interface Stretch {
  way: Way;
  ms: number;
  length: number;
  samples: readonly Sample[];
}

/** It takes this far to be at full speed, and to stop. */
const RAMP = 24;
/** Between two samples, units. */
const STEP: Partial<Record<Way, number>> = { bounce: 6 };
const DEG = 180 / Math.PI;

const far = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const headingOf = (a: Point, b: Point) =>
  Math.atan2(b[0] - a[0], a[1] - b[1]) * DEG;
/** From `a` to `b` degrees, the short way round. */
const turnTo = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;

type Trace = { at: Point; heading: number }[];

/** Along the points as they are. */
function straight(points: readonly Point[], step: number): Trace {
  const trace: Trace = [];
  let heading = headingOf(points[0], points[1]);
  points.slice(1).forEach((b, i) => {
    const a = points[i],
      n = Math.max(1, Math.round(far(a, b) / step));
    heading += turnTo(heading, headingOf(a, b));
    for (let k = i ? 1 : 0; k <= n; k++)
      trace.push({
        at: [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n],
        heading,
      });
  });
  return trace;
}

/** Fliers go in a low arc: up over the line, or `bow` times that under it. */
export function arc(from: Point, to: Point, step: number, bow = 1): Trace {
  const length = far(from, to),
    lift = Math.min(26, length * 0.14) * bow,
    n = Math.max(2, Math.round(length / step));
  return Array.from({ length: n + 1 }, (_, k) => {
    const t = k / n;
    return {
      at: [
        from[0] + (to[0] - from[0]) * t,
        from[1] + (to[1] - from[1]) * t - Math.sin(Math.PI * t) * lift,
      ] as Point,
      heading: headingOf(from, to),
    };
  });
}

/** When it is `gone` units along, 0 to 1: slow at both ends. */
function when(gone: number, length: number) {
  const ramp = Math.min(RAMP, length / 3),
    all = length + 2 * ramp;
  if (gone <= ramp) return (2 * Math.sqrt(gone * ramp)) / all;
  if (gone >= length - ramp)
    return 1 - (2 * Math.sqrt(Math.max(0, length - gone) * ramp)) / all;
  return (gone + ramp) / all;
}

function stretchOf(way: Way, trace: Trace, speed: number): Stretch {
  let gone = 0;
  const run = trace.map(({ at, heading }, i) => {
    if (i) gone += far(trace[i - 1].at, at);
    return { x: at[0], y: at[1], heading, gone };
  });
  const length = Math.max(gone, 0.01);
  return {
    way,
    length,
    ms: Math.round(((length + 2 * Math.min(RAMP, length / 3)) / speed) * 1000),
    samples: run.map((s) => ({ ...s, t: when(s.gone, length) })),
  };
}

/** Whoever looks where it goes stops to turn; a stain has no way it looks. */
const turnsBack = (way: Way, points: readonly Point[], to: Point) => {
  if (way === "seep") return false;
  const [a, b] = points.slice(-2);
  return (b[0] - a[0]) * (to[0] - b[0]) < 0;
};

/**
 * So far from both ends of its way it may turn back: past the hop from its
 * place, and short of the turn at the other end.
 */
export const CLEAR_OF_ENDS = 50;

/** The whole trip. */
export function rideOf(id: BodyId, legs: readonly Leg[]): Stretch[] {
  const runs: {
    way: Way;
    ms: number;
    points: Point[];
    bow?: number;
    haste?: number;
  }[] = [];
  for (const { way, from, to, ms, bow, haste } of legs) {
    const last = runs[runs.length - 1];
    if (
      last?.way === way &&
      way !== "mount" &&
      !turnsBack(way, last.points, to)
    )
      last.points.push(to);
    else runs.push({ way, ms, points: [from, to], bow, haste });
  }
  return runs.map(({ way, ms, points, bow, haste = 1 }) => {
    const step = STEP[way] ?? 12;
    if (way === "mount") {
      const { samples, length } = stretchOf(way, straight(points, step), 1);
      return { way, ms, length, samples };
    }
    const trace =
      way === "fly" && points.length === 2
        ? arc(points[0], points[1], step, bow)
        : straight(points, step);
    return stretchOf(way, trace, SPEED[id][way]! * haste);
  });
}
/** How long a trip takes, ms. */
export const rideMs = (id: BodyId, legs: readonly Leg[]) =>
  rideOf(id, legs).reduce((sum, s) => sum + s.ms, 0);
