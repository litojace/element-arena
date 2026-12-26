// Things thrown up by a blow: where each is after a time, falling as it would.
import type { Point } from "./plain";
import { hash, TAU } from "./motion";

export interface Throw {
  /** Where it leaves the floor, and the way and speed it goes (px/s). */
  from: Point;
  angle: number;
  speed: number;
  up: number;
  seed: number;
}
const GRAVITY = 900;

/** Long after: where it lies when it is drawn still (kit/calm.ts). */
export const REST = 9;
/** Where it is `age` seconds on: it lands, hops once lower, and lies still. */
export function flight(t: Throw, age: number) {
  const air = (2 * t.up) / GRAVITY,
    hop = air * 0.4,
    rolling = Math.min(age, air + hop),
    far = t.speed * (Math.min(age, air) + Math.max(0, rolling - air) * 0.5),
    since = age < air ? age : age - air,
    up = age < air ? t.up : age < air + hop ? t.up * 0.4 : 0;
  return {
    x: t.from.x + Math.cos(t.angle) * far,
    y: t.from.y + Math.sin(t.angle) * far,
    up: up ? Math.max(0, up * since - (GRAVITY / 2) * since * since) : 0,
    turn: (hash(t.seed) - 0.5) * 13 * rolling,
    landed: age >= air,
    still: age >= air + hop,
  };
}
/** `count` things thrown all round from a ring of `radius` about (x, y). */
export const thrownRound = (
  x: number,
  y: number,
  radius: number,
  count: number,
  speed: [number, number],
  up: [number, number],
  seed: number,
): Throw[] =>
  Array.from({ length: count }, (_, i) => {
    const s = seed + i * 13,
      angle = ((i + hash(s)) / count) * TAU,
      r = radius * (0.5 + 0.5 * hash(s + 1));
    return {
      from: { x: x + Math.cos(angle) * r, y: y + Math.sin(angle) * r },
      angle: angle + (hash(s + 2) - 0.5) * 0.6,
      speed: speed[0] + (speed[1] - speed[0]) * hash(s + 3),
      up: up[0] + (up[1] - up[0]) * hash(s + 4),
      seed: s,
    };
  });
