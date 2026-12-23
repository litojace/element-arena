import type Phaser from "phaser";
import type { Projectile } from "@arena/shared";
import { fxFor } from "../fx-engine";

/** A shot's last drawn place and the way it flew. */
export interface Flight {
  move: string;
  /** Who shot it. */
  owner: string;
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
    owner: pr.owner,
    x: pr.x,
    y: pr.y,
    angle: Math.atan2(pr.vy, pr.vx),
    at: now,
  });
}

/**
 * The flight of the shot that lands at (x, y): the server's impact says only
 * where. Undefined when none was drawn near (it landed at the muzzle).
 */
export function flightTo(
  scene: Phaser.Scene,
  move: string,
  x: number,
  y: number,
): Readonly<Flight> | undefined {
  let best: Flight | undefined,
    near = NEAR;
  for (const f of flights.get(scene)?.values() ?? []) {
    const d = Math.hypot(f.x - x, f.y - y);
    if (f.move === move && d < near) [best, near] = [f, d];
  }
  return best;
}

/** Only the way it flew (radians). */
export const flightInto = (
  scene: Phaser.Scene,
  move: string,
  x: number,
  y: number,
) => flightTo(scene, move, x, y)?.angle;

/**
 * Which of the shots of one cast this is: 0 for the first let go, then 1 and
 * so on. One cast's shots have numbers in a row; call `noteFlight` first.
 */
export function volleyPlace(scene: Phaser.Scene, pr: Projectile): number {
  const seen = flights.get(scene);
  let place = 0;
  for (let id = pr.id - 1; ; id--) {
    const before = seen?.get(id);
    if (before?.move !== pr.ability.id || before.owner !== pr.owner)
      return place;
    place++;
  }
}
