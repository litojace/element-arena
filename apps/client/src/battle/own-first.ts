/**
 * Whose cosmetics show in full in a fight where the graphics level has not
 * the room for everyone's: yours first, and yours at every level (owner's
 * rules, 22 Dec 2026: docs/network-performance.md, "What each graphics level
 * keeps").
 */

/**
 * The fighters whose skins get their light and small effects: `wearers` (the
 * living ones whose skin has any), you before anyone, `room` of them
 * (battle-quality.ts `mythicAmbient`), and you even where there is room for
 * none.
 */
export function ambientFighters(
  wearers: readonly string[],
  me: string,
  room: number,
): Set<string> {
  const mine = wearers.includes(me);
  const others = wearers.filter((id) => id !== me);
  return new Set([
    ...(mine ? [me] : []),
    ...others.slice(0, Math.max(0, room - (mine ? 1 : 0))),
  ]);
}

/** How a pet's glow and a Mythical's aura show round it: with Reduce motion
 * held still; where decorations are thinned (Low), only your own pet's. */
export type PetAura = "moving" | "still" | "none";
export const petAura = (o: {
  mine: boolean;
  /** The battle has room for its decorations (not Low). */
  room: boolean;
  reduced: boolean;
}): PetAura => (!o.mine && !o.room ? "none" : o.reduced ? "still" : "moving");
