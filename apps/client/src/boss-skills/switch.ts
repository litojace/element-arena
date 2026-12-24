// The one switch for the bosses' new attack effects (Boss skills 2.0). Take a
// boss out of REDRAWN to bring its version 1 effects back (the ids are the
// old names: packages/shared/src/raid-roster.ts).
import type { RaidWarning } from "../../../../packages/shared/src/raid";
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
/** The bosses the game draws with their new attacks. */
const REDRAWN: readonly RedrawnBoss[] = [
  "grumblecrag",
  "tidewyrm",
  "gloomshade",
  "somnara",
  "prismatail",
  "emberwing",
  "storm-twins",
];
const active = new Set<RaidBossId>(REDRAWN);

/** Draws a boss's attacks anew from now on, or as in version 1. */
export function useBossSkills(id: RedrawnBoss, on: boolean) {
  if (on) active.add(id);
  else active.delete(id);
}
/** Whether a boss's attacks are drawn anew. */
export const bossSkillsOf = (id: RaidBossId): id is RedrawnBoss =>
  active.has(id);

/** An attack that leaves a part of the body out there after it strikes (s). */
const PART_OUT: Partial<Record<RaidWarning["kind"], number>> = {
  // Snoozaku's trunk, until it is back in its face.
  "tail-splash": 0.5,
};
/** How long after a strike the body still faces what it struck (s). */
export const aimHeldAfter = (kind: RaidWarning["kind"]) =>
  PART_OUT[kind] ?? 0.35;
