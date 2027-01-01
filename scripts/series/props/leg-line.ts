/**
 * How thick the line round a leg over its own body is, all along its edge. It
 * is drawn from the middle of the sole both ways, and each way it ends thin:
 * over the toes, the shin and the thigh, where it goes over into its body; and
 * under the heel. So nothing cuts it, however near its hip an ankle comes (the
 * owner, 1 Jan: the line at the knee, from picture to picture).
 *
 * In the body's own art units, from the hip's joint.
 */
import type { Point } from "../engine/arms";
import { clamp } from "../engine/time";
import type { Swells } from "./one-line";

/** How far along an edge its points are from each other. */
export const STEP = 0.5;
/** Over its body it ends under the sole, before the heel turns up: so far past
 *  the middle of that sole, toward the heel, and is whole up to there. */
const SOLE = { whole: -14, ends: -4 } as const;
/** So far from there the other way its toes begin. */
const TOES_BEGIN = 9;
/** At its other end it has all its thickness no sooner than so far along. */
const THIN_FOR = 12;
/** An arm over that leg, from one joint to the next: half as wide as that. */
export interface ArmOver {
  from: Point;
  to: Point;
  half: number;
}
/** Two lines side by side are one dark one. So a stretch of a leg's line that
 *  only looks out from under an arm isn't there while the furthest of it is
 *  nearer than `none` past that arm's edge, and is whole from `all` on. */
const LOOKS_OUT = { none: 3, all: 8 } as const;
/** How far in under that edge nobody can tell one stretch from the next. */
const UNDER_IT = 2;

export const smooth = (from: number, to: number, at: number) => {
  const k = clamp((at - from) / (to - from));
  return k * k * (3 - 2 * k);
};
/** How far a place is from the middle of that arm. */
export function farFromMiddle(at: Point, { from, to }: ArmOver) {
  const way = { x: to.x - from.x, y: to.y - from.y },
    long = way.x ** 2 + way.y ** 2 || 1,
    k = clamp(((at.x - from.x) * way.x + (at.y - from.y) * way.y) / long);
  return Math.hypot(at.x - from.x - way.x * k, at.y - from.y - way.y * k);
}
/** How far a place is out past the edge of the nearest of them. */
const pastArms = (at: Point, arms: readonly ArmOver[]) =>
  Math.min(...arms.map((arm) => farFromMiddle(at, arm) - arm.half));
/** How much there is of a line along those points, for the arms over it: as
 *  much all along each stretch that is seen. */
function besideArms(line: readonly Point[], arms: readonly ArmOver[]) {
  const past = line.map((at) => pastArms(at, arms)),
    seen = past.map((it) => smooth(LOOKS_OUT.none, LOOKS_OUT.all, it)),
    goesOn = past.map((it) => smooth(-UNDER_IT, 0, it)),
    // Each stretch takes what its furthest point has, both ways along it.
    takes = (i: number, from: number) => {
      seen[i] = Math.max(
        seen[i],
        Math.min(seen[from], goesOn[i], goesOn[from]),
      );
    };
  for (let i = 1; i < line.length; i++) takes(i, i - 1);
  for (let i = line.length - 2; i >= 0; i--) takes(i, i + 1);
  return seen;
}

/** Where it is seen it gets all of its thickness over no less than so far. */
const ENDS_OVER = 6;
/** Takes off what is too much for its ends, both ways round. */
function thinToItsEnds(thick: number[], covered: readonly boolean[]) {
  const { length } = thick,
    more = STEP / ENDS_OVER;
  const from = (before: number, at: number) => {
    if (!covered[before] && !covered[at])
      thick[at] = Math.min(thick[at], thick[before] + more);
  };
  // (Twice round, for an end near where that starts.)
  for (let n = 1; n < length * 2; n++) {
    from((n - 1) % length, n % length);
    from((length * 2 - n) % length, (length * 2 - n - 1) % length);
  }
}

interface Asked {
  /** Its edge in even steps, clockwise from the middle of its sole. */
  edge: readonly Point[];
  /** Where its toes are, 1 to the picture's right. */
  ahead: 1 | -1;
  /** Where it comes out of its body. */
  swells: Swells;
  /** How much of it goes over into its body: 1, or 0 for a line all round. */
  melts: number;
  arms: readonly ArmOver[];
}
/** A leg's edge, and how thick the line along it is over its own body and out
 *  past that body. */
export interface LegLine {
  edge: readonly Point[];
  over: readonly number[];
  past: readonly number[];
  /** How far it has gone over into its body there, whatever lies over it: 1
   *  where no line parts the two. */
  joined: readonly number[];
  /** Where an arm lies over it, so nobody sees it. */
  covered: readonly boolean[];
}
/** How thick it is at each point, from nothing, 0, to all of it, 1: over its
 *  body, and out past that body, where it is the edge of them both and whole
 *  beside an arm too. */
export function thicknessOf({
  edge,
  ahead,
  swells,
  melts,
  arms,
}: Asked): Omit<LegLine, "edge"> {
  const count = edge.length,
    { way, from, to } = swells,
    /** Points from its sole over its toes: the edge itself is clockwise. */
    at = (n: number) => (ahead > 0 ? (count - n) % count : n),
    along = (i: number) => edge[i].x * way.x + edge[i].y * way.y;
  let ends = 0;
  while (ends < count && along(at(ends)) > from) ends++;
  const past = new Array<number>(count).fill(1),
    inside = new Array<number>(count).fill(1 - melts);
  const ofSole = (toHeel: number) => 1 - smooth(SOLE.whole, SOLE.ends, toHeel);
  for (let n = 0; n < ends; n++) {
    const i = at(n),
      k = clamp((along(i) - from) / (to - from)),
      left = melts ? smooth(0, THIN_FOR, (ends - n) * STEP) : 1;
    past[i] = Math.min(k * k * (3 - 2 * k), left);
    inside[i] = Math.max(inside[i], Math.min(past[i], ofSole(-n * STEP)));
  }
  for (let n = 1; n * STEP < SOLE.ends; n++) {
    const i = at(count - n);
    inside[i] = Math.max(inside[i], ofSole(n * STEP));
  }
  const joined = inside.map((it) => 1 - it);
  // (Its sole is a line of its own: what is seen of that says nothing of the
  // thigh, on the other side of an arm.)
  const order = edge.map((_, n) => at(n)),
    toes = Math.round(TOES_BEGIN / STEP);
  for (const some of [order.slice(0, toes), order.slice(toes)]) {
    const seen = besideArms(
      some.map((i) => edge[i]),
      arms,
    );
    some.forEach((i, n) => (inside[i] *= seen[n]));
  }
  const covered = edge.map((it) => pastArms(it, arms) < 0);
  thinToItsEnds(inside, covered);
  return { over: inside, past, joined, covered };
}
