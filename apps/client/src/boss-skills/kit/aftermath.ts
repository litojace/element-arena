// What a hit leaves behind is over, and must look it: gone within a second
// and a half, sooner when the next warning needs the floor.
import type { Snapshot } from "@arena/shared";
import type { Landing } from "./landings";
import { smooth } from "./motion";

/** Nothing a hit left is still there after this (s). */
export const AFTERMATH = 1.5;
/** How long it takes to go (s). */
const GOES = 0.42;
/** The strike itself is seen in full, whatever comes next (s). */
const STRIKE = 0.3;

/** A warning on the floor. The hit landing now is still listed, and due. */
export const warned = (state: Snapshot) =>
  state.raid!.warnings.some((w) => w.at > state.time);

/**
 * A hit's own warning can still stand on the frame it lands: what covers the
 * whole court waits for it to go, or it would be covered twice.
 */
export const stillWarned = (state: Snapshot, cast: { id: number }) =>
  state.raid!.warnings.some((w) => w.id === cast.id);

/**
 * The age at which what this hit left starts to go, having struck at age
 * `from`: in time to be gone before the hit is no longer drawn; earlier once
 * the next warning is on the floor, and never later again.
 */
export function clearsAt(hit: Landing, state: Snapshot, from = 0) {
  if (warned(state)) hit.warned ??= Math.max(hit.age, STRIKE);
  return Math.min(
    from + AFTERMATH - GOES,
    (hit.life ?? Infinity) - GOES,
    hit.warned ?? Infinity,
  );
}
/** The age at which nothing of it is left. */
export const goneBy = (clears: number) => clears + GOES;
/** How much of it is left (1 to 0). */
export const leftOf = (age: number, clears: number) =>
  1 - smooth((age - clears) / GOES);
