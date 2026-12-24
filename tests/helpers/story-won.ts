import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";

/** The whole story out and every stage of it won, but for those `left`. */
export function storyWonBut(...left: readonly (string | undefined)[]) {
  const won = STORY_CHAPTERS.flatMap((c) =>
    c.stages.map(({ id }) => id).filter((id) => !left.includes(id)),
  );
  return buildStoryState(
    {
      stages: won.map((id) => ({
        id,
        stars: 3,
        encore: false,
        bestSeconds: 90,
        clears: 1,
      })),
      claims: won.map((id) => `stage:${id}`),
    },
    STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
}
