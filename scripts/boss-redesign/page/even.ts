// Two takes of a raid to set side by side must be the same raid.
import { raidTraitFor } from "../../../packages/shared/src/raid";

/** The raid's own twist (it widens Inkpurr's lantern light, say), which each raid otherwise draws by lot. */
export function sameRaid(arena: any) {
  arena.raid.trait = raidTraitFor(arena.raid.boss, 0);
}
