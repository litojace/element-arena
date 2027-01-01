/**
 * Story mode's server switch (docs/story/04-systems.md, section 0.5): the
 * `STORY_ENABLED` environment setting, read once at start, off unless it
 * says "on". Off, the story's route answers 404, no stage starts or is
 * saved, whatever the release list says. Production doesn't set it
 * (render.yaml): turning it on there is the owner's call. What is out is
 * the release list (releases.ts). Until then an admin account may play all
 * of it (STORY_OPEN_TO_ADMINS), and so may the accounts
 * STORY_EARLY_ACCOUNTS names (early-accounts.ts); who may is access.ts's to
 * say.
 */
import { STORY_CHAPTERS } from "../../../../packages/shared/src/story/catalog.js";
import {
  storyReleaseProblems,
  type StoryRelease,
} from "../../../../packages/shared/src/story/releases.js";
import type { StoryCatalog } from "../../../../packages/shared/src/story/types.js";
import { earlyAccounts } from "./early-accounts.js";
import { STORY_RELEASES } from "./releases.js";

/**
 * Whether an admin account may play the story before it opens to players.
 * false closes it for them too.
 */
export const STORY_OPEN_TO_ADMINS = true;

export interface StoryConfig {
  enabled: boolean;
  openToAdmins: boolean;
  /** Account ids that get the story early, besides the admins. */
  earlyAccounts: ReadonlySet<string>;
  releases: readonly StoryRelease[];
  catalog: StoryCatalog;
}

/** The server's story settings: the switch from the environment unless given. */
export function storyConfig(given: Partial<StoryConfig> = {}): StoryConfig {
  const config: StoryConfig = {
    enabled: given.enabled ?? process.env.STORY_ENABLED === "on",
    openToAdmins: given.openToAdmins ?? STORY_OPEN_TO_ADMINS,
    earlyAccounts: given.earlyAccounts ?? earlyAccounts(),
    releases: given.releases ?? STORY_RELEASES,
    catalog: given.catalog ?? STORY_CHAPTERS,
  };
  const problems = storyReleaseProblems(config.releases, config.catalog);
  if (problems.length)
    throw new Error(`Story mode's release list: ${problems.join("; ")}`);
  return config;
}
