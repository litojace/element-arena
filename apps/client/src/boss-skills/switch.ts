// The one switch for the bosses' new attack effects (Boss skills 2.0). None
// is on, so the game draws today's; a boss drawn anew is put here by its id
// (the ids are the old names: packages/shared/src/raid-roster.ts).
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";

/** The designs of each boss's effects there are to choose from. */
export interface BossSkillDesigns {
  grumblecrag: "broken-court" | "stone-crown";
  tidewyrm: "pearl-crown" | "breaching-column";
}
export type RedrawnBoss = keyof BossSkillDesigns;
const active: Partial<BossSkillDesigns> = {};

/** Draws a boss's attacks in this design from now on, or as today with null. */
export function useBossSkills<Id extends RedrawnBoss>(
  id: Id,
  design: BossSkillDesigns[Id] | null,
) {
  if (design) active[id] = design;
  else delete active[id];
}
/** The design a boss's attacks are drawn in, if not today's. */
export const bossSkillsOf = <Id extends RaidBossId>(
  id: Id,
): Id extends RedrawnBoss ? BossSkillDesigns[Id] | undefined : undefined =>
  (active as Record<string, unknown>)[id] as never;
