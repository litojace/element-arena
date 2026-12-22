/** Who took part in a raid's or a Spire floor's win (packages/shared/src/party-wins.ts). */
import { tookPart } from "../../../packages/shared/src/party-wins.js";
import type { RaidArena } from "./raid.js";

/**
 * The raiders who earned this fight's win themselves: still here at the end
 * (connected, not left, no bot playing for them) and with their own share of
 * the damage or of the help. Fighter ids, in the party's order.
 */
export function raidersWhoTookPart(arena: RaidArena): string[] {
  const { boss, partySize, standIns, contributions } = arena.raid;
  const party = {
    damage: arena.work.partyDamage(contributions),
    size: partySize,
    boss,
  };
  return arena
    .heroes()
    .filter(
      (p) =>
        p.connected &&
        !p.out &&
        !standIns?.includes(p.id) &&
        tookPart(arena.work.own(p.id, contributions), party),
    )
    .map((p) => p.id);
}
