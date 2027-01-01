/**
 * How a floating champion (HOVERING) hovers over its ground: how high, its slow
 * bob, and when it comes down.
 */
import type { CharacterId } from "@arena/shared";
import { HOVERING } from "../creature-design";
import type { AnimationState } from "./controller";
import { stillAloft } from "./fainting";

/** How high it hovers at rest, rig units. */
export const HOVER_LIFT = 6;
/** How many ms its bob takes for one radian. */
const BOB_PACE: Partial<Record<CharacterId, number>> = {
  lumoth: 310,
  duskveil: 260,
};
const bobPace = (character: CharacterId) => BOB_PACE[character] ?? 520;
/** Its slow bob about its hover, rig units. */
export const hoverBob = (character: CharacterId, now: number) =>
  Math.sin(now / bobPace(character)) * (character === "lumoth" ? 1.8 : 3);

/** Whether it hovers in this state: a floating champion comes down to the
 *  ground to sit, and when it is out. */
const hoversIn = (character: CharacterId, state: AnimationState) =>
  HOVERING.includes(character) && state !== "defeat" && state !== "sit";
/** How much of its hover it has (0–1), `t` seconds into this state: knocked
 *  out, it sinks as it falls. */
export const hoverLeft = (
  character: CharacterId,
  state: AnimationState,
  t: number,
) =>
  hoversIn(character, state)
    ? 1
    : state === "defeat" && HOVERING.includes(character)
      ? stillAloft(t)
      : 0;
/**
 * The first moment from `now` on when `character`'s bob brings it nearest the
 * ground: what a picture of it is stood by, so that it never sinks through
 * its line. `now` itself for one on the ground.
 */
export function lowestBob(
  character: CharacterId,
  state: AnimationState,
  now: number,
) {
  if (!hoversIn(character, state)) return now;
  const turn = 2 * Math.PI,
    lowest = 1.5 * Math.PI,
    at = now / bobPace(character);
  return (at + ((((lowest - at) % turn) + turn) % turn)) * bobPace(character);
}
