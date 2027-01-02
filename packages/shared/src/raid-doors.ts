/**
 * How a raid boss opens (owner, 1 Jan 2027: "Duyệt mở hai lối"). Either of
 * two doors is enough:
 *
 * - by the story: beating the boss as a chapter's Keeper;
 * - by the raids: the first boss at RAIDS_OPEN_LEVEL, then each boss once the
 *   raid of the one before it (RAID_BOSS_ORDER) is cleared.
 *
 * Two more things hold a boss open: a clear of its own raid (in a friend's
 * room, before it was open to you), and the record of those who had it open
 * before these doors (`kept`, migration 20270102100000).
 *
 * This is the one place with the rule. The game server reads the facts from
 * storage and decides (apps/server/src/raid-doors.ts); the app shows its
 * answer. It only says who may START a boss's raid: joining a friend's room
 * or your party's never asks. Opening is pacing: a story win here is never a
 * raid clear.
 */
import { z } from "zod";
import { RAID_BOSS_ORDER, type RaidBossId } from "./raid-roster.js";

/** The account level that opens the first boss by the raids' door. */
export const RAIDS_OPEN_LEVEL = 6;

/** What the rule needs to know of a player. */
export interface RaidDoorFacts {
  level: number;
  /** Raid clears per boss. */
  clears: Partial<Record<RaidBossId, number>>;
  /** Bosses beaten as the story's Keepers. */
  story: readonly RaidBossId[];
  /** Bosses that were open to them before the two doors. */
  kept: readonly RaidBossId[];
}

/** What is left to do at a locked boss's raid door. */
export type RaidsDoor =
  | { kind: "level"; level: number }
  | { kind: "raid"; boss: RaidBossId };

/** What opens this boss by the raids: a level, or the raid before it. */
export function raidsDoorOf(boss: RaidBossId): RaidsDoor {
  const before = RAID_BOSS_ORDER[RAID_BOSS_ORDER.indexOf(boss) - 1];
  return before
    ? { kind: "raid", boss: before }
    : { kind: "level", level: RAIDS_OPEN_LEVEL };
}

const cleared = (facts: Pick<RaidDoorFacts, "clears">, boss: RaidBossId) =>
  (facts.clears[boss] ?? 0) > 0;

function throughRaids(boss: RaidBossId, facts: RaidDoorFacts) {
  const door = raidsDoorOf(boss);
  return door.kind === "level"
    ? facts.level >= door.level
    : cleared(facts, door.boss);
}

/** May this player start this boss's raid? */
export const raidOpen = (boss: RaidBossId, facts: RaidDoorFacts) =>
  facts.story.includes(boss) ||
  throughRaids(boss, facts) ||
  cleared(facts, boss) ||
  facts.kept.includes(boss);

/** Every boss this player may start, in the game's order. */
export const openRaids = (facts: RaidDoorFacts): RaidBossId[] =>
  RAID_BOSS_ORDER.filter((boss) => raidOpen(boss, facts));

const bossId = z.enum(RAID_BOSS_ORDER as [RaidBossId, ...RaidBossId[]]);
/** The facts as the database answers them (arena_raid_door_facts). */
export const raidDoorFactsSchema: z.ZodType<RaidDoorFacts> = z
  .object({
    level: z.number().int().min(1),
    clears: z.partialRecord(bossId, z.number().int().nonnegative()),
    story: z.array(bossId),
    kept: z.array(bossId),
  })
  .strict();

/**
 * Which doors an app knows, said as it connects (client-caps.ts). One that
 * says none is older than 2.0: it opens bosses by the rule before this one,
 * and the server keeps them open for the day it updates.
 */
export const RAID_DOORS_VERSION = 1;
