// The one switch for the bosses' new attack effects (Boss skills 2.0). None
// is on, so the game draws today's; a boss drawn anew is put here by its id
// (the ids are the old names: packages/shared/src/raid-roster.ts).
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";

/** The bosses whose attacks have been drawn anew. */
export type RedrawnBoss = Extract<
  RaidBossId,
  | "grumblecrag"
  | "tidewyrm"
  | "gloomshade"
  | "somnara"
  | "prismatail"
  | "emberwing"
  | "storm-twins"
>;
const active = new Set<RaidBossId>();

/** Draws a boss's attacks anew from now on, or as today. */
export function useBossSkills(id: RedrawnBoss, on: boolean) {
  if (on) active.add(id);
  else active.delete(id);
}
/** Whether a boss's attacks are drawn anew. */
export const bossSkillsOf = (id: RaidBossId): id is RedrawnBoss =>
  active.has(id);
