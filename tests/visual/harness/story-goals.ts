/**
 * Give a stage of the page's own catalog other star goals, to see how their
 * words sit on a screen before a chapter uses them (story-results.spec.ts).
 * The stage is at `raid`, against a captain borrowing the ember dive, so a
 * goal about the Keeper or the borrowed move has its words.
 */
import { storyStage } from "../../../packages/shared/src/story/catalog";
import type { StarGoal } from "../../../packages/shared/src/story/star-goals";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";

export function giveGoals(
  stageId: string,
  goals: readonly StarGoal[],
  raid: RaidBossId,
) {
  const found = storyStage(stageId);
  if (!found) throw new Error(`Story stage ${stageId} is not in the catalog`);
  Object.assign(found.stage, {
    goals,
    place: { raid },
    foes: [{ level: "normal", borrows: "dive" }],
  });
}
