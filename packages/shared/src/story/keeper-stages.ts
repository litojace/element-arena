/**
 * The stage where each raid boss is beaten as a chapter's Keeper, read from
 * the chapters' own data: the story's door to its raid (../raid-doors.ts).
 */
import type { RaidBossId } from "../raid-roster.js";
import { STORY_CHAPTERS } from "./catalog.js";
import type { StoryCatalog, StoryStageId } from "./types.js";

export interface KeeperStage {
  boss: RaidBossId;
  stage: StoryStageId;
}

/** Every Keeper's stage, in story order (the finale has no Keeper). */
export const keeperStages = (
  catalog: StoryCatalog = STORY_CHAPTERS,
): KeeperStage[] =>
  catalog.flatMap((c) =>
    c.keeper ? [{ boss: c.keeper, stage: c.finale }] : [],
  );

/** The stage that opens this boss's raid, if a chapter has it as its Keeper. */
export const keeperStageOf = (
  boss: RaidBossId,
  catalog: StoryCatalog = STORY_CHAPTERS,
): StoryStageId | undefined =>
  keeperStages(catalog).find((k) => k.boss === boss)?.stage;
