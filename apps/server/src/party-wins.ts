/** Who took part in a raid's or a Spire floor's win (packages/shared/src/party-wins.ts). */
import { tookPart } from "../../../packages/shared/src/party-wins.js";
import type { RaidArena } from "./raid.js";

/**
 * The raiders who earned this fight's win themselves: still here at the end
 * (connected, not left, no bot playing for them) and with their own share of
 * the damage. Fighter ids, in the party's order.
 */
export function raidersWhoTookPart(arena: RaidArena): string[] {
  const { partySize, standIns } = arena.raid;
  const party = arena.partyDamage();
  return arena
    .heroes()
    .filter(
      (p) =>
        p.connected &&
        !p.out &&
        !standIns?.includes(p.id) &&
        tookPart({ own: arena.ownDamage(p.id), party, partySize }),
    )
    .map((p) => p.id);
}
