/**
 * How hard a story stage's foes hit: the one place that says it (the owner,
 * 1 Jan 2027: the story is easier than the rest of the game, above all at
 * its start, since most who play it are still learning the champions).
 *
 * A number here is a share of what the same foe would deal anywhere else.
 * It counts for every foe of the stage, an elite's captain and a Keeper
 * included, and for all they do to the player's side: basic attacks,
 * skills, ultimates, burns, clones, a Keeper's own attacks. Foes keep their
 * wits, health, shields and healing. What the court itself does (a vent, a
 * meteor) is nobody's hit and stays whole. A Keeper's own `damage`
 * (server story/keepers/) says how it compares with its raid, and is
 * multiplied with the number here.
 *
 * An Encore is played at full strength: nothing here reaches it.
 *
 * Measured with scripts/balance/story-stages.ts
 * (docs/balance-runs/story-easier.md): change a number here, measure again.
 */
import type { StoryChapterId, StoryStageId } from "./types.js";

/** A chapter's foes, and the stages of it that need their own number. */
interface ChapterFoeDamage {
  share: number;
  stages?: Readonly<Record<StoryStageId, number>>;
}

export const STORY_FOE_DAMAGE: Record<StoryChapterId, ChapterFoeDamage> = {
  c1: { share: 0.5, stages: { "c1-t2": 0.45 } },
  c2: { share: 0.55 },
  c3: { share: 0.7 },
  c4: { share: 0.7, stages: { "c4-t7": 0.6 } },
  c5: {
    share: 0.7,
    stages: { "c5-t1": 0.6, "c5-t5": 0.9, "c5-t6": 0.5, "c5-s2": 0.6 },
  },
  c6: { share: 0.72, stages: { "c6-t1": 0.5, "c6-s1": 0.65, "c6-s2": 0.6 } },
  c7: {
    share: 0.78,
    stages: {
      "c7-t1": 0.55,
      "c7-t2": 0.6,
      "c7-t5": 0.9,
      "c7-t6": 0.75,
      "c7-t7": 0.7,
      "c7-s2": 0.6,
    },
  },
  finale: { share: 0.85, stages: { "finale-t2": 0.75 } },
};

/**
 * A stage just lost is a little gentler the next time, as a Keeper's phase
 * already is (server story/keepers/phase-goes.ts). The player is never told.
 */
export const STORY_LOST_GO = {
  /** How much less the foes deal for each lost go, of the stage's number. */
  step: 0.12,
  /** Lost goes that count. */
  most: 2,
  /** No stage's foes ever go under this share of their damage. */
  least: 0.35,
} as const;

/** The share of their damage a stage's foes deal after `lostGoes` lost goes in a row. */
export function foeDamageOf(
  stageId: StoryStageId,
  encore: boolean,
  lostGoes = 0,
): number {
  if (encore) return 1;
  // A stage's id is "<chapter>-<slot>" (types.ts).
  const chapter = STORY_FOE_DAMAGE[stageId.split("-")[0]];
  const share = chapter?.stages?.[stageId] ?? chapter?.share ?? 1;
  const { step, most, least } = STORY_LOST_GO;
  const eased = share * (1 - step * Math.min(most, lostGoes));
  return Math.min(share, Math.max(least, eased));
}
