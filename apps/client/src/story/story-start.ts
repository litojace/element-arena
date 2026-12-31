/**
 * Start a story stage: ask the server for it (`story-stage`, its schema
 * in packages/shared/src/story/room-plan.ts) as your fighter, and take the
 * seat it gives, as the Lobby's bot match does (`bot-match`,
 * lobby/menu.ts). The server checks the switch, the release list and the
 * player's own progress; its refusals toast as any reply's do
 * (net/request.ts). Used by a stage's results (Play again,
 * story-result-actions.ts) and the dev tool (story-stage-dev.ts).
 */
import type { Reply } from "../../../../packages/shared/src/index";
import { STORY_CONTENT } from "../../../../packages/shared/src/story/releases";
import type { StoryStageRequest } from "../../../../packages/shared/src/story/room-plan";
import { downloadPlace } from "../briefing/place";
import { briefingDesign } from "../briefing/show";
import { accountsUI, selected } from "../app/app-state";
import { identity } from "../net/identity";
import { request } from "../net/request";

/** Ask for stage `id` (its Encore with `encore`) and take its seat. */
export async function askStoryStage(
  id: string,
  encore = false,
): Promise<Reply> {
  const ask: StoryStageRequest = {
    stageId: id,
    encore,
    character: selected,
    name: accountsUI?.account?.displayName?.slice(0, 20) || "Player",
    content: STORY_CONTENT,
  };
  if (briefingDesign()) downloadPlace(id);
  const reply = await request("story-stage", ask);
  identity(reply);
  return reply;
}
