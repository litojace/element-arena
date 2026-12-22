import type Phaser from "phaser";
import type { Projectile } from "@arena/shared";
import { fxFor } from "../fx-engine";

/** A shot's last drawn place and the way it flew. */
interface Flight {
  move: string;
  x: number;
  y: number;
  /** Radians, along its flight. */
  angle: number;
  at: number;
}
const flights = new WeakMap<Phaser.Scene, Map<number, Flight>>();
/** A landing further from the last drawn place than this is another shot's. */
const NEAR = 130;
/** How long a shot that is no longer drawn is remembered (ms). */
const KEPT = 400;

/** Call it as a shot is drawn, for its landing to ask which way it flew. */
export function noteFlight(scene: Phaser.Scene, pr: Projectile) {
  let mine = flights.get(scene);
  if (!mine) flights.set(scene, (mine = new Map()));
  const now = fxFor(scene).time;
  for (const [id, f] of mine) if (now - f.at > KEPT) mine.delete(id);
  mine.set(pr.id, {
    move: pr.ability.id,
    x: pr.x,
    y: pr.y,
    angle: Math.atan2(pr.vy, pr.vx),
    at: now,
  });
}

/**
 * The way the shot flew that lands at (x, y): the server's impact says only
 * where. Undefined when none was drawn near (it landed at the muzzle).
 */
export function flightInto(
  scene: Phaser.Scene,
  move: string,
  x: number,
  y: number,
): number | undefined {
  let best: Flight | undefined,
    near = NEAR;
  for (const f of flights.get(scene)?.values() ?? []) {
    const d = Math.hypot(f.x - x, f.y - y);
    if (f.move === move && d < near) [best, near] = [f, d];
  }
  return best?.angle;
}
