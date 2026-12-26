/**
 * Where PvP fighters start a round on a court (docs/superpowers/specs/
 * 2026-12-04-pvp-courts-redesign-design.md, "Smart spawns"): a corner area
 * each, picked by player count, a random spot inside it, and never close to
 * an opponent when the corner allows.
 *
 * - Duel: each side about its old start in the middle of its side
 *   (SpawnZones.duel), side 0 on the left.
 * - A free-for-all of two: a random diagonal, side 0 on the left.
 * - 2v2: each team on its own half (side 0 left), one partner about each of
 *   its old starts, top and bottom (SpawnZones.teams), which one at random.
 * - Free-for-all of three or four: the corners shuffled, one each (three
 *   leave a random corner empty).
 */
import {
  CORNER_GOALS,
  RULES,
  rushGoals,
  wallsAt,
  type CourtLayout,
  type MatchMode,
  type Rect,
  type SpawnZones,
  type Vec,
} from "../../../packages/shared/src/index.js";

export type Corner = 0 | 1 | 2 | 3;
export interface SpawnPlan {
  /** Fighter id → where it starts. */
  spots: Map<string, Vec>;
  /** Side → its corner (CornerZones order). */
  corners: Map<number, Corner>;
}
/**
 * How far apart opponents should start (px), when their zones allow. Below
 * the gap between their zones' middles, so a spot is rarely redrawn: a
 * free-for-all's corners on one side are 400 apart, and 520 pushed fighters
 * out to the zone's edge (tests/unit/spawns.test.ts).
 */
export const MIN_APART = { duel: 1000, teams: 800, ffa: 300 } as const;
const TRIES = 12;
/** A zone's corner farthest from the court's middle, 40 px in on each axis. */
export function fallbackPoint(zone: Rect): Vec {
  const left = zone.x + zone.w / 2 < 800,
    top = zone.y + zone.h / 2 < 450;
  return {
    x: left ? zone.x + 40 : zone.x + zone.w - 40,
    y: top ? zone.y + 40 : zone.y + zone.h - 40,
  };
}
const clearOf = (v: Vec, walls: readonly Rect[]) =>
  walls.every((w) => {
    const dx = Math.max(w.x - v.x, 0, v.x - (w.x + w.w)),
      dy = Math.max(w.y - v.y, 0, v.y - (w.y + w.h));
    return Math.hypot(dx, dy) >= RULES.radius;
  });
/** Which corner each side takes. */
function cornersFor(
  mode: MatchMode,
  sides: number[],
  random: () => number,
): Map<number, Corner> {
  const corners = new Map<number, Corner>();
  const count = new Set(sides).size;
  if (mode === "teams") return corners; // per fighter, see planSpawns
  if (mode !== "ffa" || count <= 2) {
    // A diagonal: TL/BR or BL/TR; side 0 takes the left one.
    const [left, right]: [Corner, Corner] = random() < 0.5 ? [0, 2] : [3, 1];
    const ordered = [...new Set(sides)].sort((a, b) => a - b);
    corners.set(ordered[0] ?? 0, left);
    if (ordered[1] !== undefined) corners.set(ordered[1], right);
    return corners;
  }
  const deck: Corner[] = [0, 1, 2, 3];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  [...new Set(sides)]
    .sort((a, b) => a - b)
    .forEach((side, i) => corners.set(side, deck[i % 4]));
  return corners;
}
export function planSpawns(
  zones: SpawnZones,
  layout: CourtLayout,
  mode: MatchMode,
  fighters: { id: string; side: number }[],
  random: () => number,
): SpawnPlan {
  const corners = cornersFor(
    mode,
    fighters.map((f) => f.side),
    random,
  );
  // 2v2: each half's top and bottom corner, swapped at random per team.
  const halves = new Map<number, Corner[]>();
  if (mode === "teams")
    for (const side of [0, 1]) {
      const pair: Corner[] = side === 0 ? [0, 3] : [1, 2];
      halves.set(side, random() < 0.5 ? pair : [pair[1], pair[0]]);
    }
  const apart =
    mode === "ffa"
      ? MIN_APART.ffa
      : mode === "teams"
        ? MIN_APART.teams
        : MIN_APART.duel;
  const walls = [...wallsAt(layout, 0), ...wallsAt(layout, 1e6)];
  // A duel's left side: the lower side id.
  const sides0 = Math.min(...fighters.map((f) => f.side));
  const spots = new Map<string, Vec>();
  const placed: { side: number; at: Vec }[] = [];
  const used = new Map<number, number>();
  for (const f of fighters) {
    let corner: Corner;
    if (mode === "teams") {
      const half = halves.get(f.side === 0 ? 0 : 1)!;
      const n = used.get(f.side) ?? 0;
      used.set(f.side, n + 1);
      corner = half[n % 2];
    } else corner = corners.get(f.side) ?? 0;
    const zone =
      mode === "duel"
        ? zones.duel[f.side === sides0 ? 0 : 1]
        : mode === "teams"
          ? zones.teams[corner]
          : zones.corners[corner];
    let at: Vec | undefined;
    for (let t = 0; t < TRIES && !at; t++) {
      const v = {
        x: zone.x + random() * zone.w,
        y: zone.y + random() * zone.h,
      };
      if (
        clearOf(v, walls) &&
        placed.every(
          (o) =>
            o.side === f.side ||
            Math.hypot(o.at.x - v.x, o.at.y - v.y) >= apart,
        )
      )
        at = v;
    }
    at ??= fallbackPoint(zone);
    spots.set(f.id, at);
    placed.push({ side: f.side, at });
  }
  return { spots, corners };
}
/** Where each side banks Orb Rush gems: in free-for-all, its own corner's goal. */
export function rushGoalsFor(mode: MatchMode, plan: SpawnPlan): Vec[] {
  if (mode !== "ffa") return rushGoals(mode);
  const sides = [...plan.corners.keys()].sort((a, b) => a - b);
  const goals = rushGoals(mode).slice();
  for (const side of sides) goals[side] = CORNER_GOALS[plan.corners.get(side)!];
  return goals;
}
