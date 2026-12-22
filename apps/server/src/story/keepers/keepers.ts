/**
 * Every Keeper built for its story stage, by its raid boss id. A chapter
 * adds its Keeper's own file beside this one and one line here; a Keeper
 * without a line isn't built yet, and its stage can't be started
 * (story-keeper.ts, keeperBuilt).
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster.js";
import { CRAGMUFF } from "./cragmuff.js";
import type { StoryKeeper } from "./keeper.js";
import { SNOOZAKU } from "./snoozaku.js";
import { STORM_TWINS_KEEPER } from "./storm-twins.js";

export const STORY_KEEPERS: Partial<Record<RaidBossId, StoryKeeper>> = {
  grumblecrag: CRAGMUFF,
  somnara: SNOOZAKU,
  "storm-twins": STORM_TWINS_KEEPER,
};
