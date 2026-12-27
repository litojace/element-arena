/**
 * Snoozaku's code (README.md here), for play.ts: the game sends it to the
 * Dreamer's phone alone, and everybody hears the Dreamer call its signs.
 */
import type { RaidDreamView } from "../../../packages/shared/src/raid";
import { FPS } from "./plan";

/** What only this seat's phone is sent, as server.ts adds it to the snapshot
 * everybody shares: nothing, for a seat without a secret. */
export function secretsOf(
  arena: { dreamFor?(seat: string): RaidDreamView | undefined },
  seat: string,
): { raidDream?: RaidDreamView } {
  const raidDream = arena.dreamFor?.(seat);
  return raidDream ? { raidDream } : {};
}

/** Has the Dreamer call the sign the party is on at those seconds of the film
 * and no other time: the game's own stand-in calls at once, and again and
 * again. */
export function callsOnCue(
  arena: { botCallRunes?(): void },
  calls: readonly number[],
  frame: () => number,
) {
  const call = arena.botCallRunes?.bind(arena);
  if (!call) throw new Error("dream: nobody calls signs in this fight");
  const on = new Set(calls.map((at) => Math.round(at * FPS)));
  arena.botCallRunes = () => {
    if (on.has(frame())) call();
  };
}
