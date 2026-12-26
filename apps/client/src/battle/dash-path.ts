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
