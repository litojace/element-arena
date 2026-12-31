/**
 * The page's own catalog with other facts for one stage: how a spec tries
 * what a later chapter's stage has, before that chapter is in the game.
 */
import { storyStage } from "../../../packages/shared/src/story/catalog";
import type { StoryStage } from "../../../packages/shared/src/story/types";

export function standIn(stageId: string, facts: Partial<StoryStage>) {
  const found = storyStage(stageId);
  if (!found) throw new Error(`no story stage "${stageId}" to stand in for`);
  Object.assign(found.stage, facts);
}
