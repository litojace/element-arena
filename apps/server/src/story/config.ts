/**
 * Story mode's server switch (docs/story/04-systems.md, section 0.5): the
 * `STORY_ENABLED` environment setting, read once at start, off unless it
 * says "on". Off, the story's route answers 404, no stage starts or is
 * saved, whatever the release list says. Production doesn't set it
 * (render.yaml): turning it on there is the owner's call. What is out is
 * the release list (releases.ts).
 */
import { STORY_CHAPTERS } from "../../../../packages/shared/src/story/catalog.js";
import {
  storyReleaseProblems,
  type StoryRelease,
} from "../../../../packages/shared/src/story/releases.js";
import type { StoryCatalog } from "../../../../packages/shared/src/story/types.js";
import { STORY_RELEASES } from "./releases.js";

export interface StoryConfig {
  enabled: boolean;
  releases: readonly StoryRelease[];
  catalog: StoryCatalog;
}

/** The server's story settings: the switch from the environment unless given. */
export function storyConfig(given: Partial<StoryConfig> = {}): StoryConfig {
  const config: StoryConfig = {
    enabled: given.enabled ?? process.env.STORY_ENABLED === "on",
    releases: given.releases ?? STORY_RELEASES,
    catalog: given.catalog ?? STORY_CHAPTERS,
  };
  const problems = storyReleaseProblems(config.releases, config.catalog);
  if (problems.length)
    throw new Error(`Story mode's release list: ${problems.join("; ")}`);
  return config;
}
