/**
 * A walk round a court's standing walls (the Coliseum's pillars) for a
 * scripted bot, such as a story ally walking to its seat
 * (story/keepers/cragmuff.ts): straight when nothing stands in the way, else
 * the shortest way through open points between the walls. Reads `blocked`,
 * so the walls are the ones the room last set (RaidArena.walls()).
 */
import { RULES, blocked } from "../../../packages/shared/src/index.js";

export interface Point {
  x: number;
  y: number;
}

/** A fighter walks straight from `a` to `b` without touching a wall (checked every 12 px, 2 px to spare). */
export function clearWalk(a: Point, b: Point, r = RULES.radius + 2) {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12));
  for (let i = 1; i <= n; i++) {
    const f = i / n;
    if (blocked(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, r)) return false;
  }
  return true;
}

/** The open points a walk may turn at: a grid over the court, where nothing stands. */
function turns(): Point[] {
  const points: Point[] = [];
  for (let x = 80; x <= RULES.width - 80; x += 80)
    for (let y = 70; y <= RULES.height - 70; y += 80)
      if (!blocked(x, y, RULES.radius + 8)) points.push({ x, y });
  return points;
}

/**
 * The points to walk through from `from` to `goal`, ending at `goal`: just
 * the goal when the way is clear (or when no way round is found: it walks
 * straight, as before).
 */
export function route(from: Point, goal: Point): Point[] {
  if (clearWalk(from, goal)) return [goal];
  const nodes = [from, goal, ...turns()];
  const dist = nodes.map(() => Infinity);
  const prev = nodes.map(() => -1);
  const done = nodes.map(() => false);
  dist[0] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < nodes.length; i++)
      if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || u === 1) break;
    done[u] = true;
    for (let v = 0; v < nodes.length; v++) {
      if (done[v]) continue;
      const d =
        dist[u] + Math.hypot(nodes[v].x - nodes[u].x, nodes[v].y - nodes[u].y);
      if (d < dist[v] && clearWalk(nodes[u], nodes[v])) {
        dist[v] = d;
        prev[v] = u;
      }
    }
  }
  if (prev[1] < 0) return [goal];
  const path: Point[] = [];
  for (let i = 1; i > 0; i = prev[i]) path.unshift(nodes[i]);
  return path;
}
