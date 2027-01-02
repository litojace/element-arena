/** What the training says of orbs, from the match's own rules. */
import { RULES } from "@arena/shared";

/** When the first orbs of a duel come (s), and which of its two spots each
 *  takes: green and gold, up and down, in turns (Arena.spawnDueOrbs). */
export const FIRST_ORBS = [0, 1, 2].map((i) => ({
  at: RULES.orbFirstPvp + i * RULES.orbInterval,
  kind: i % 2 ? ("energy" as const) : ("heal" as const),
  up: i % 2 === 0,
}));
/** The numbers in the words. */
export const ORB_WORDS = {
  heal: Math.round(RULES.orbHeal * 100),
  first: RULES.orbFirstPvp,
  every: RULES.orbInterval,
};
