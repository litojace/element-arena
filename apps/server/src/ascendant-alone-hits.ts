import type { RaidAttack } from "../../../packages/shared/src/raid.js";

/** By attack: how much harder it hits a raider who came alone. */
export type AloneHits = Partial<Record<RaidAttack, number>>;

/** What `hits` makes of the attack now landing (`hitBy`); 1 in a party. */
export const aloneHit = (
  hits: AloneHits,
  partySize: number,
  hitBy: RaidAttack | undefined,
) => (partySize === 1 && hitBy && hits[hitBy]) || 1;
