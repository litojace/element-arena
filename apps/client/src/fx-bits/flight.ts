import type Phaser from "phaser";
import type { Projectile } from "@arena/shared";
import { fxFor } from "../fx-engine";
import type { Pt } from "../ultimate-fx/solids";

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
/** One that has just landed was drawn this lately (ms), at any frame rate. */
const JUST_NOW = 150;

/** The shots this scene remembers, without those long gone. */
function remembered(scene: Phaser.Scene) {
  let mine = flights.get(scene);
  if (!mine) flights.set(scene, (mine = new Map()));
  const now = fxFor(scene).time;
  for (const [id, f] of mine) if (now - f.at > KEPT) mine.delete(id);
  return mine;
}

/** Call it as a shot is drawn, for its landing to ask which way it flew. */
export function noteFlight(scene: Phaser.Scene, pr: Projectile) {
  remembered(scene).set(pr.id, {
    move: pr.ability.id,
    owner: pr.owner,
    x: pr.x,
    y: pr.y,
    angle: Math.atan2(pr.vy, pr.vx),
    at: fxFor(scene).time,
  });
}

/**
 * Call it before a landing at `to` is played: if no shot of `owner`'s was
 * drawn near it, it flew straight there from where this screen shows them.
 */
export function noteUnseenFlight(
  scene: Phaser.Scene,
  move: string,
  owner: string,
  to: Pt,
) {
  const seen = flightTo(scene, move, to.x, to.y);
  if (seen?.owner === owner && fxFor(scene).time - seen.at < JUST_NOW) return;
  const from = fxFor(scene).follow(owner)();
  if (!from) return;
  const mine = remembered(scene);
  // Nobody knows its number: one below every other, where no shot's are.
  mine.set(Math.min(0, ...mine.keys()) - 1, {
    move,
    owner,
    x: to.x,
    y: to.y,
    angle: Math.atan2(to.y - from.y, to.x - from.x),
    at: fxFor(scene).time,
  });
}

/**
 * The flight of the shot that lands at (x, y): the server's impact says only
 * where. Undefined when none was drawn or noted near.
 */
export function flightTo(
  scene: Phaser.Scene,
  move: string,
  x: number,
  y: number,
): Readonly<Flight> | undefined {
  let best: Flight | undefined,
    near = NEAR;
  for (const f of remembered(scene).values()) {
    const d = Math.hypot(f.x - x, f.y - y);
    // Of two at the same place, the later one.
    if (f.move === move && d <= near) [best, near] = [f, d];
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
