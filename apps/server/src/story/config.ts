/**
 * Story mode's two server switches (docs/story/04-systems.md; 06-review.md,
 * point 5):
 *
 * - the `STORY_MODE` environment switch: off unless it says "on". Off, the
 *   story's routes answer 404 and no stage is saved, whatever else is set.
 *   Production doesn't set it (render.yaml), so players see nothing;
 * - `STORY_RELEASED`, the chapters players may play, in order. Releasing
 *   a chapter is a change to this list, in a pull request, once its app
 *   build is in the stores: an app is still shown only what it can draw
 *   (packages/shared/src/story/releases.ts).
 */
import { STORY_CHAPTERS } from "../../../../packages/shared/src/story/catalog.js";
import type {
  StoryCatalog,
  StoryChapterId,
} from "../../../../packages/shared/src/story/types.js";

/** The chapters out for players, in story order. None yet. */
export const STORY_RELEASED: readonly StoryChapterId[] = [];

export interface StoryConfig {
  enabled: boolean;
  released: readonly StoryChapterId[];
  catalog: StoryCatalog;
}

/**
 * What is wrong with a release list, one line each: every id a chapter of
 * the catalog, and the list the catalog's first chapters in order (a
 * chapter opens only after the one before it, so a gap would never open).
 */
export function storyReleaseProblems(
  released: readonly StoryChapterId[],
  catalog: StoryCatalog,
): string[] {
  const out: string[] = [];
  released.forEach((id, i) => {
    if (!catalog.some((c) => c.id === id))
      out.push(`released chapter ${id} is not in the catalog`);
    else if (catalog[i]?.id !== id)
      out.push(
        `released chapter ${id} is out of order: place ${i + 1} is ${catalog[i]?.id ?? "nothing"}`,
      );
  });
  return out;
}

/** The server's story settings: the switch from the environment unless given. */
export function storyConfig(given: Partial<StoryConfig> = {}): StoryConfig {
  const config: StoryConfig = {
    enabled: given.enabled ?? process.env.STORY_MODE === "on",
    released: given.released ?? STORY_RELEASED,
    catalog: given.catalog ?? STORY_CHAPTERS,
  };
  const problems = storyReleaseProblems(config.released, config.catalog);
  if (problems.length)
    throw new Error(`Story mode's release list: ${problems.join("; ")}`);
  return config;
}
