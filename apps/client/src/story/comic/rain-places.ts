/**
 * Where a place's rain lands (backdrops/rain.ts RainLands), worked out once
 * from its floor: the same places every time it is read.
 */
import type { RainLands, RainLight } from "./backdrops/rain";
import { FRAME } from "./scenery/vale-frame";

/** The same numbers every time, 0 to 1: a panel rains as it did before. */
export function numbers(seed: number) {
  let at = seed;
  return () => (at = (at * 16807) % 2147483647) / 2147483647;
}

/** A splash: a crown or a tick on hard ground, a ring on water. Its foot is at
 *  x, y in the frame's units; `size` 1 is as near as the cast. */
export type RainHit = {
  kind: "crown" | "tick" | "ring";
  x: number;
  y: number;
  size: number;
};

/** A height in percent of the panel, from its foot, as a row of the frame. */
const rowAt = (up: number) => FRAME.h * (1 - up / 100);
/** Where a splash is drawn at full size, and the last one in the picture. */
const NEAR = rowAt(14);
const LAST = rowAt(1.5);

/** Places for `many` splashes on the floor, a third as many on each ledge, and
 *  rings in the puddles. */
export function placesFor(
  { floor, across, ledges = [], puddles = [] }: RainLands,
  many: number,
) {
  const r = numbers(7919);
  const within = ([from, to]: readonly [number, number]) =>
    from + r() * (to - from);
  // The further back, the smaller, as all that stands on the floor.
  const eye = rowAt(floor.eye);
  const sizeAt = (row: number) => (row - eye) / (NEAR - eye);
  const first = rowAt(floor.wall);
  const last = floor.near === undefined ? LAST : rowAt(floor.near);
  const covered = (x: number, y: number) =>
    floor.things?.some((t) => x > t.from && x < t.to && y < rowAt(t.foot));
  const hits: RainHit[] = [];
  for (let i = 0; i < many; i++) {
    const x = within(across ?? [40, FRAME.w - 40]);
    const y = within([first, last]);
    if (covered(x, y)) continue;
    hits.push({ kind: r() < 0.55 ? "crown" : "tick", x, y, size: sizeAt(y) });
  }
  for (const { y, from, to } of ledges)
    for (let i = 0; i < (many * (to - from)) / FRAME.w / 3; i++)
      hits.push({ kind: "tick", x: within([from, to]), y, size: 0.5 });
  for (const { x, y, w } of puddles)
    for (const off of [-0.28, 0.05, 0.3])
      hits.push({
        kind: "ring",
        x: x + off * w,
        y: y + off * 12,
        size: sizeAt(y),
      });
  return hits;
}

/** The color of the lamp nearest to a place, if it reaches there. */
export const lampBy = (lights: readonly RainLight[], x: number) =>
  lights
    .filter((light) => Math.abs(light.x - x) < light.r * 1.1)
    .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]?.color;
