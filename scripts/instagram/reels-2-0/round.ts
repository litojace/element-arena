/**
 * A real round between four of the game's own bots, joined on its way
 * (tools/last-standing-search.ts finds them): play.ts plays it from its first
 * tick, so it goes to the hair as it did when it was found.
 */
import { FPS } from "./plan";

export type RealRound = {
  /** Seconds into the round that the film begins. */
  joins: number;
  /** The seat whose fight it is: the film shows it as the player's own
   * fighter, "me", as that player's phone would. */
  sees: string;
};

/** The ticks played before the warm-up: nobody sees them. */
export const ticksBefore = ({ joins }: RealRound, warm: number) => {
  const ticks = Math.round(joins * FPS) - warm;
  if (ticks < 0)
    throw new Error(
      `a round joined at ${joins} s has no ${warm} frames before`,
    );
  return ticks;
};

/** The same with "me" and the seat `sees` in each other's place, all through. */
export function seenBy<T>(sees: string, what: T): T {
  const other = new Map([
    ["me", sees],
    [sees, "me"],
  ]);
  const swap = (v: unknown): unknown => {
    if (typeof v === "string") return other.get(v) ?? v;
    if (Array.isArray(v)) return v.map(swap);
    if (v && typeof v === "object")
      return Object.fromEntries(
        Object.entries(v).map(([k, w]) => [other.get(k) ?? k, swap(w)]),
      );
    return v;
  };
  return swap(what) as T;
}
