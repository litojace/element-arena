/**
 * Keepers in your den (docs/den-keepers.md): once you win a story chapter's
 * Keeper stage, a tiny version of that boss lives in your Lobby den. Nothing
 * is granted or stored for it: the won stage is the proof, so a Keeper can't
 * be lost, sold or given twice. The first few move in by themselves; after
 * that you choose who is in, and that choice is all the database keeps
 * (arena_preferences.den_keepers_home and den_keepers_met).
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

/** Keepers move in by themselves until this many are in; the rest wait. */
export const MOVE_IN_UNTIL = 3;

export interface DenKeepers {
  /** Befriended: they may live in your den. */
  friends: RaidBossId[];
  /** The friends in the den now. */
  home: RaidBossId[];
  /** New friends waiting to be called in: the den had enough of them. */
  waiting: RaidBossId[];
}
export const NO_KEEPERS: DenKeepers = { friends: [], home: [], waiting: [] };

/** What the database keeps of a player's last choice. */
export interface KeeperChoice {
  /** Who was in the den. */
  home: readonly string[];
  /** Who was a friend by then: a later one moves in by itself or waits. */
  met: readonly string[];
}

/** A list read safely: known ids once each, in the story's order. */
const keeperList = (v: unknown): RaidBossId[] =>
  Array.isArray(v) ? DEN_KEEPER_IDS.filter((id) => v.includes(id)) : [];

/** A server answer read safely: ids this app doesn't know are dropped. */
export function denKeepersOf(v: unknown): DenKeepers {
  const o = (v ?? {}) as Partial<Record<keyof DenKeepers, unknown>>;
  return {
    friends: keeperList(o.friends),
    home: keeperList(o.home),
    waiting: keeperList(o.waiting),
  };
}

/** Who is in and who waits, from the friends made and the last choice. */
export function settleKeepers(
  friends: readonly RaidBossId[],
  choice: KeeperChoice,
): DenKeepers {
  const home = friends.filter(
      (id) => choice.home.includes(id) && choice.met.includes(id),
    ),
    waiting: RaidBossId[] = [];
  for (const id of friends)
    if (!choice.met.includes(id))
      (home.length < MOVE_IN_UNTIL ? home : waiting).push(id);
  return { friends: [...friends], home: keeperList(home), waiting };
}

/**
 * Call one in or send it out. The player has seen every friend by then, so
 * none is new any more.
 */
export const moveKeeper = (
  k: DenKeepers,
  id: RaidBossId,
  home: boolean,
): DenKeepers => ({
  friends: k.friends,
  home: keeperList(
    home ? [...k.home, id] : k.home.filter((other) => other !== id),
  ),
  waiting: [],
});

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
