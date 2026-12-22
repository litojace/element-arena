/**
 * Keepers in your den (docs/den-keepers.md): once you win a story chapter's
 * Keeper stage, a tiny version of that boss lives in your Lobby den. Nothing
 * is granted or stored for it: the won stage is the proof, so a Keeper can't
 * be lost, sold or given twice. You may send one out and call it back; that
 * choice is all the database keeps (arena_preferences.den_keepers_away).
 */
import { RAID_BOSSES, type RaidBossId } from "./raid-roster.js";
import { STORY_CHAPTERS } from "./story/catalog.js";
import type { StoryCatalog } from "./story/types.js";

/** In the order the story meets them, as every list shows them. */
export const DEN_KEEPER_IDS: readonly RaidBossId[] = [
  "grumblecrag",
  "tidewyrm",
  "gloomshade",
  "somnara",
  "prismatail",
  "emberwing",
  "storm-twins",
];
export const isDenKeeperId = (v: unknown): v is RaidBossId =>
  typeof v === "string" && Object.hasOwn(RAID_BOSSES, v);

export interface DenKeepers {
  /** Befriended: they may live in your den. */
  friends: RaidBossId[];
  /** Friends you sent out of the den for now. */
  away: RaidBossId[];
}
export const NO_KEEPERS: DenKeepers = { friends: [], away: [] };

/** A list read safely: known ids once each, in the story's order. */
const keeperList = (v: unknown): RaidBossId[] =>
  Array.isArray(v) ? DEN_KEEPER_IDS.filter((id) => v.includes(id)) : [];

/** A server answer read safely: ids this app doesn't know are dropped. */
export function denKeepersOf(v: unknown): DenKeepers {
  const o = (v ?? {}) as { friends?: unknown; away?: unknown };
  return { friends: keeperList(o.friends), away: keeperList(o.away) };
}

/** The Keepers befriended by these won stages (each chapter's finale). */
export function keepersBefriended(
  wonStages: readonly string[],
  catalog: StoryCatalog = STORY_CHAPTERS,
): RaidBossId[] {
  const won = new Set(wonStages);
  return keeperList(
    catalog.filter((c) => won.has(c.finale)).map((c) => c.keeper),
  );
}

/** Who is in the den now: your friends less those you sent out. */
export const keepersHome = (k: DenKeepers): RaidBossId[] =>
  k.friends.filter((id) => !k.away.includes(id));
