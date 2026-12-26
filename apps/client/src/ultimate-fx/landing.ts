import { blinkLanding, type Ability } from "@arena/shared";

/** What the server stops short of a wall on its way; the rest goes over. */
const STOPS_SHORT: ReadonlySet<Ability["kind"]> = new Set([
  "blink",
  "lure",
  "garden",
]);
/**
 * Where a move aimed at a spot comes down: toward the aim, up to its range.
 * The server picks the place as the wind-up ends, from where the caster then
 * stands and aims; a wind-up asks each frame, so it moves with them.
 */
export function landingOf(
  a: Ability,
  x: number,
  y: number,
  angle: number,
  aimX: number,
  aimY: number,
) {
  const d = Math.min(a.range || 0, Math.hypot(aimX - x, aimY - y));
  if (STOPS_SHORT.has(a.kind)) return blinkLanding({ x, y }, angle, d);
  return { x: x + Math.cos(angle) * d, y: y + Math.sin(angle) * d };
}
