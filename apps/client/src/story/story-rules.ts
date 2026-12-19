/**
 * What a story stage's rules change in its battle, read from the stage this
 * device asked to play (app-state `storyStage`) while its room is the one
 * on screen, and from the stage's own row (packages/shared/src/story/
 * room-plan.ts, as the server reads it). The server enforces each rule;
 * this only shows it.
 */
import type { Snapshot } from "../../../../packages/shared/src/index";
import { storyStage as findStage } from "../../../../packages/shared/src/story/catalog";
import { storyRoomPlan } from "../../../../packages/shared/src/story/room-plan";
import { storyStage } from "../app/app-state";

/**
 * The room on screen is a story stage played without ultimates (chapter 1's
 * T2): the server keeps the meter at 0, and the ultimate button shows a
 * hush mark (themes/poster/story-battle.css).
 */
export function storyNoUltimate(state: Pick<Snapshot, "code"> | undefined) {
  const playing = storyStage;
  if (!state || !playing || state.code !== playing.code) return false;
  const found = findStage(playing.stageId);
  return !!found && storyRoomPlan(found.stage, playing.encore).noUltimate;
}
