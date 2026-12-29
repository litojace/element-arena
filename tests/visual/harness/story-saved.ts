/**
 * Stands in for the server's end of a won stage (apps/server/src/story/
 * story-finish.ts) in the captures: the stars at once, then, a moment
 * later, what the database would answer for a first clear. Nothing is saved.
 */
import type { StoryResultMessage } from "../../../packages/shared/src/story/result";
import { storyStageReceipt } from "../../../packages/shared/src/story/rewards";
import type { StoryChapter } from "../../../packages/shared/src/story/types";
import type { Arena } from "../../../apps/server/src/simulation";
import { storyRunOf } from "../../../apps/server/src/story/story-arena";

/** About what a save takes (ms). */
const SAVES_IN = 700;

/** Call each tick: tells the client once, when `chapter`'s stage is won. */
export function savesWin(
  arena: Arena,
  chapter: StoryChapter,
  tell: (event: string, payload: StoryResultMessage) => void,
) {
  let told = false;
  return () => {
    const run = storyRunOf(arena);
    if (told || run?.status !== "won") return;
    told = true;
    const { stars, facts, start } = run;
    const { stage, plan, accountId } = start;
    const result = {
      stageId: stage.id,
      encore: plan.encore,
      stars,
      seconds: facts.seconds,
    };
    tell("story-result", { ...result, status: "saving" });
    const { firstClear } = storyStageReceipt(chapter, {
      ...result,
      accountId,
      champion: facts.champion,
    });
    setTimeout(
      () =>
        tell("story-result", {
          ...result,
          status: "saved",
          recorded: {
            stars,
            added: stars,
            encore: false,
            paid: [firstClear],
          },
        }),
      SAVES_IN,
    );
  };
}
