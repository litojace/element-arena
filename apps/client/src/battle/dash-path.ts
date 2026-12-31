import { RULES, blocked, move, type Ability } from "@arena/shared";
import { thinnedLine } from "./thin-line";

type Pt = { x: number; y: number };
/** One straight stretch of a dash. */
export interface DashLeg {
  from: Pt;
  angle: number;
  length: number;
}
/**
 * Half the lane a charge hits in: whoever's body comes within the server's
 * contact gap (10 px, `stepRushes`) of the one that charges.
 */
export const RUSH_LANE = RULES.radius + 10;
/** How far shared movement goes between two looks at the walls. */
const STRIDE = 10;
/** The path is this near the real one, in px. */
const NEAR = 2;

/**
 * The way a dash along `angle` really goes, corner by corner: a server tick at
 * a time through shared movement, so it bounces off a wall while it has
 * bounces left (Shell Ricochet), then slides along it, and stops where a wall
 * faces it. The first point is `from`, the last is where it ends.
 */
export function dashPath(from: Pt, angle: number, ability: Ability): Pt[] {
  const tick = ability.speed / RULES.tick,
    strides = Math.max(1, Math.ceil(tick / STRIDE)),
    at = { x: from.x, y: from.y },
    path: Pt[] = [];
  let vx = Math.cos(angle),
    vy = Math.sin(angle),
    left = ability.ricochet?.bounces ?? 0,
    // Since the last bounce: thinned by itself, for a way back along the way
    // it came would thin out to nothing.
    stretch: Pt[] = [{ ...at }];
  const bounced = () => {
    path.push(...thinnedLine(stretch, NEAR).slice(0, -1));
    stretch = [{ ...at }];
  };
  for (let gone = 0; gone < ability.range; gone += tick) {
    if (left > 0 && blocked(at.x + vx * tick, at.y)) {
      bounced();
      vx = -vx;
      left--;
    }
    if (left > 0 && blocked(at.x, at.y + vy * tick)) {
      bounced();
      vy = -vy;
      left--;
    }
    const stride = Math.min(tick, ability.range - gone) / strides;
    for (let i = 0; i < strides; i++) {
      move(at, vx * stride, vy * stride);
      stretch.push({ ...at });
    }
  }
  path.push(...thinnedLine(stretch, NEAR));
  return path;
}

/** The straight stretches between the corners of `path`. */
export function legsOf(path: readonly Pt[]): DashLeg[] {
  return path.slice(1).flatMap((to, i) => {
    const from = path[i],
      length = Math.hypot(to.x - from.x, to.y - from.y);
    return length > 1
      ? [{ from, angle: Math.atan2(to.y - from.y, to.x - from.x), length }]
      : [];
  });
}

/** The spot `gone` px along `legs`, and the way it goes there. */
export function alongLegs(legs: readonly DashLeg[], gone: number) {
  let left = gone;
  for (const [i, { from, angle, length }] of legs.entries()) {
    if (left <= length || i === legs.length - 1)
      return {
        x: from.x + Math.cos(angle) * Math.min(left, length),
        y: from.y + Math.sin(angle) * Math.min(left, length),
        angle,
      };
    left -= length;
  }
  return undefined;
}

/** The way `legs` go at `gone` px: over a corner it turns within `over` px to
 * each side of it, not at once. */
export function headingAt(
  legs: readonly DashLeg[],
  gone: number,
  over: number,
): number {
  const before = alongLegs(legs, Math.max(0, gone - over)),
    after = alongLegs(legs, Math.max(0, gone + over));
  if (!before || !after) return 0;
  const x = after.x - before.x,
    y = after.y - before.y;
  return x || y ? Math.atan2(y, x) : after.angle;
}

/** `legs`, with the last going on straight for `by` px more. */
export const onward = (legs: readonly DashLeg[], by: number): DashLeg[] =>
  legs.map((leg, i) =>
    i === legs.length - 1 ? { ...leg, length: leg.length + by } : leg,
  );

/** How far along `legs` the spot nearest to `p` is, and how far off `p` lies.
 * They go on straight before the first and past the last. */
export function nearestAlong(legs: readonly DashLeg[], p: Pt) {
  let best = { along: 0, off: Infinity },
    gone = 0;
  for (const [i, { from, angle, length }] of legs.entries()) {
    const cos = Math.cos(angle),
      sin = Math.sin(angle),
      ran = (p.x - from.x) * cos + (p.y - from.y) * sin,
      on = Math.min(
        i === legs.length - 1 ? Infinity : length,
        Math.max(i ? 0 : -Infinity, ran),
      ),
      off = Math.hypot(from.x + cos * on - p.x, from.y + sin * on - p.y);
    if (off < best.off) best = { along: gone + on, off };
    gone += length;
  }
  return best;
}

/** How far along `legs` one first comes within `r` of `spot`: never,
 * `Infinity`. */
export function comesWithin(
  legs: readonly DashLeg[],
  spot: Pt,
  r: number,
): number {
  let gone = 0;
  for (const { from, angle, length } of legs) {
    const dx = from.x - spot.x,
      dy = from.y - spot.y,
      toward = -(dx * Math.cos(angle) + dy * Math.sin(angle)),
      outside = dx * dx + dy * dy - r * r,
      deep = toward * toward - outside;
    if (outside <= 0) return gone;
    const at = toward - Math.sqrt(Math.max(0, deep));
    if (deep >= 0 && at >= 0 && at <= length) return gone + at;
    gone += length;
  }
  return Infinity;
}

/** The corners of `legs` moved `by` px to their right, still sharp. */
function beside(legs: readonly DashLeg[], by: number): Pt[] {
  const corner = (p: Pt, before: number, after: number) => {
    const bend = Math.atan2(Math.sin(after - before), Math.cos(after - before)),
      way = before + bend / 2,
      out = by / Math.max(0.5, Math.cos(bend / 2));
    return { x: p.x - Math.sin(way) * out, y: p.y + Math.cos(way) * out };
  };
  const last = legs[legs.length - 1];
  return [
    ...legs.map((leg, i) =>
      corner(leg.from, legs[Math.max(0, i - 1)].angle, leg.angle),
    ),
    corner(alongLegs(legs, Infinity) ?? last.from, last.angle, last.angle),
  ];
}

/** The right and left edges of a lane along `legs`, `half` px to each side. */
export const laneSides = (legs: readonly DashLeg[], half: number) =>
  legs.length ? [beside(legs, half), beside(legs, -half)] : [];
