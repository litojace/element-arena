import type { RaidState } from "./raid.js";

/**
 * Has a raider others beside them: to share an island with, to pop them out
 * of a bubble? A story stage counts bodies, not people: its allies stand
 * beside you while its party size reads one person (story/allies.ts).
 */
export const inCompany = (
  raid: Pick<RaidState, "story" | "partySize">,
  raiders: number,
) => (raid.story ? raiders : raid.partySize) > 1;
