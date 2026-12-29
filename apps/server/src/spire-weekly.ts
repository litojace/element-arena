/**
 * The Spire's weekly challenge as a room (packages/shared/src/spire-weekly.ts
 * says which floors and rule a week has): it seats the week's floor set in a
 * room of its zone, and decides whether a party may start it.
 */
import type { SpireMember } from "../../../packages/shared/src/spire.js";
import type { SpireSetDifficulty } from "../../../packages/shared/src/spire-floor-set.js";
import {
  SPIRE_WEEKLY_HARD_FROM,
  spireWeekly,
  spireWeeklyRule,
  spireWeeklySet,
  type SpireWeeklyRuleDef,
} from "../../../packages/shared/src/spire-weekly.js";
import { isRaider } from "../../../packages/shared/src/raid.js";
import type { SpireFloorRule } from "./spire-floor-rule.js";
import type { RaidArena } from "./raid.js";
import { createSpireArena, type SpireRoom } from "./spire.js";

/** Longer than any floor lasts (seconds). */
const ALL_FLOOR = 3600;

/** What a rule's numbers do in a room. */
export function weeklyRuleEffects({
  climbers,
  echoes,
}: SpireWeeklyRuleDef): SpireFloorRule {
  return {
    dash: climbers.dash,
    cooldown: climbers.cooldown,
    ult: climbers.ult,
    leech: climbers.leech,
    foeSize: echoes.size,
    raider(p, room) {
      if (climbers.health !== undefined) room.ownHealth(p, climbers.health);
    },
    foe(p, room) {
      if (echoes.health !== undefined) room.ownHealth(p, echoes.health);
      if (echoes.pace) room.status(p, echoes.pace, ALL_FLOOR);
      if (echoes.guard) room.status(p, "shield", echoes.guard);
    },
    damage({ target, source, amount }) {
      if (!source || source === target) return amount;
      const side = isRaider(source) ? climbers : echoes;
      return amount * (side.power ?? 1);
    },
  };
}

/** A room for this week's challenge. */
export function createWeeklyRoom(
  code: string,
  difficulty: SpireSetDifficulty,
  weekly = spireWeekly(),
) {
  const arena = createSpireArena(code, weekly.zone),
    rule = spireWeeklyRule(weekly.rule);
  arena.playFloorSet(
    spireWeeklySet(weekly, difficulty),
    rule && weeklyRuleEffects(rule),
  );
  return arena;
}

/**
 * A room keeps the week it was made in, so one left open past Monday 00:00
 * Pacific must be made again: why, if this is one (a room of anything else
 * never is). A challenge under way at that moment is played to its end and
 * still counts for its own week.
 */
export function weekOver(arena: RaidArena, week = spireWeekly().week) {
  const set = arena.raid.spire?.set;
  if (!set || set.id === week) return undefined;
  return "A new week has started. Leave and open the new challenge.";
}
/**
 * Why this party can't start the room's challenge now (none: it can).
 * `members` null: storage can't be read.
 */
export function weeklyProblem(
  arena: SpireRoom,
  members: readonly SpireMember[] | null,
  week = spireWeekly().week,
): string | undefined {
  const set = arena.spire.state.set;
  if (!set) throw new Error(`Room ${arena.code} plays no floor set.`);
  const over = weekOver(arena, week);
  if (over) return over;
  if (set.difficulty !== "hard") return undefined;
  if (!members) return "Hard needs your saved progress. Try again in a moment.";
  if (members.every((m) => (m.highestFloor ?? 0) >= SPIRE_WEEKLY_HARD_FROM))
    return undefined;
  return `Every climber must clear floor ${SPIRE_WEEKLY_HARD_FROM} to play Hard.`;
}
