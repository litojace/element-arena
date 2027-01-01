/**
 * The stars this account holds of a stage, as last heard: the story's state
 * (my-story.ts), and a win the server saved since it was read.
 */
import type { StoryStageId } from "../../../../packages/shared/src/story/types";
import { myStory } from "./my-story";
import { savedStars } from "./story-result-store";

/** Three bits, bit 0 the first star (star-goals.ts); 0 when nothing is known. */
export const starsHeld = (id: StoryStageId): number =>
  (myStory()
    ?.chapters.flatMap((c) => c.stages)
    .find((s) => s.id === id)?.stars ?? 0) | savedStars(id);
