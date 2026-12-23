/**
 * "Lights On" is won (docs/story/chapter-3.md, section 8: "Inkpurr steps
 * into the light"): for a moment before the results (keeper-view.ts,
 * `ending`) the last copies melt where they stand, the real one opens its
 * eyes, looks at you and takes one step into the lantern's light. On this
 * device only: the room is over, and nothing moves in it.
 */
import type { Snapshot } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";

type Point = { x: number; y: number };

/** When each thing begins and ends (s). */
const MELT = 0.55;
const WAKES = 0.25;
const STEP = { at: 0.6, ends: 1.0 };
/** One step, toward the light and out from behind its post (px), and its hop. */
const STRIDE = { x: -4, y: 46, hop: 12 };

const ends = new WeakMap<object, { result: string; at: number }>();

/** Seconds since the phase was won, on this drawing's own clock; undefined before. */
export function sinceWon(key: object, { raid }: Snapshot, clock: number) {
  if (raid?.result !== "victory") {
    ends.delete(key);
    return undefined;
  }
  const result = raid.resultId ?? "won";
  let end = ends.get(key);
  if (end?.result !== result) ends.set(key, (end = { result, at: clock }));
  return clock - end!.at;
}

/** How far a copy has melted `since` (s) the end: 0 whole, 1 gone. */
export const melted = (since: number) => smoothstep(0, MELT, since);

export const isAwake = (since: number) => since >= WAKES;

/** How far through its step the real one is; it stays where it woke under Reduce motion. */
export const stepped = (since: number, reduced: boolean) =>
  reduced ? 0 : smoothstep(STEP.at, STEP.ends, since);

/** Where the real one stands on the floor, `far` (0 to 1) through its step. */
export const steppedTo = (from: Point, far: number): Point => ({
  x: from.x + STRIDE.x * far,
  y: from.y + STRIDE.y * far,
});

/** How high its body is off the floor in the middle of the step (px). */
export const stepHop = (far: number) => Math.sin(Math.PI * far) * STRIDE.hop;
