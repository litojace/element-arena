/**
 * What each ground modeled in Blender is called (scripts/court-blender): its
 * pictures' names start with it (painted/). A duel court goes by its own id.
 */
import { spireZoneOf } from "../../../../packages/shared/src/spire";
import type { Snapshot } from "../../../../packages/shared/src/index";

export const raidModelId = (arena: string) =>
  `raid-${arena.replace(/^raid-/, "")}`;
export const spireModelId = (zone: number) => `spire-zone-${zone}`;

/** The room calls Cragmuff's coliseum "classic", as the duel court it once
 * shared. */
const raidOf = (arena: string) =>
  raidModelId(arena === "classic" ? "coliseum" : arena);

/** What a room's fight stands on: on a boss floor, its zone's ground and the
 * boss's own. */
export function modelsOf(room: Pick<Snapshot, "arena" | "raid">): string[] {
  const { arena, raid } = room;
  if (!arena) return [];
  if (!raid) return [arena];
  const { spire } = raid;
  return [
    ...(spire ? [spireModelId(spire.zone ?? spireZoneOf(spire.floor))] : []),
    raidOf(arena),
  ];
}
