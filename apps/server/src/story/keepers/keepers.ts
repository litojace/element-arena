/**
 * Every Keeper built for its story stage, by its raid boss id. A chapter
 * adds its Keeper's own file beside this one and one line here; a Keeper
 * without a line isn't built yet, and its stage can't be started
 * (story-keeper.ts, keeperBuilt).
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster.js";
import { CRAGMUFF } from "./cragmuff.js";
import { INKPURR } from "./inkpurr.js";
import type { StoryKeeper } from "./keeper.js";
import { PRISMELL } from "./prismell.js";
import { SNOOZAKU } from "./snoozaku.js";
import { STORM_TWINS_KEEPER } from "./storm-twins.js";
import { LUMIWICK } from "./lumiwick.js";
import { TIDELOTL } from "./tidelotl.js";

export const STORY_KEEPERS: Partial<Record<RaidBossId, StoryKeeper>> = {
  grumblecrag: CRAGMUFF,
  somnara: SNOOZAKU,
  "storm-twins": STORM_TWINS_KEEPER,
  emberwing: LUMIWICK,
  tidewyrm: TIDELOTL,
  gloomshade: INKPURR,
  prismatail: PRISMELL,
};
