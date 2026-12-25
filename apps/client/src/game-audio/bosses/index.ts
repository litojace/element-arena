import type { RaidBossId } from "../../../../../packages/shared/src/raid";
import type { BossSounds } from "../boss-kit";
import { CRAGMUFF_SOUNDS } from "./cragmuff";
import { INKPURR_SOUNDS } from "./inkpurr";
import { LUMIWICK_SOUNDS } from "./lumiwick";
import { PRISMELL_SOUNDS } from "./prismell";
import { SNOOZAKU_SOUNDS } from "./snoozaku";
import { STORM_TWINS_SOUNDS } from "./storm-twins";
import { TIDELOTL_SOUNDS } from "./tidelotl";

/**
 * Every raid boss's recorded sounds, by its id (the old names:
 * packages/shared/src/raid-roster.ts). An Ascendant boss is the same boss
 * with attacks of its own. Until its sheet is there, the synthesized cues play
 * (audio.ts playRaid).
 */
export const BOSS_SOUNDS: Record<RaidBossId, BossSounds> = {
  grumblecrag: CRAGMUFF_SOUNDS,
  tidewyrm: TIDELOTL_SOUNDS,
  gloomshade: INKPURR_SOUNDS,
  somnara: SNOOZAKU_SOUNDS,
  prismatail: PRISMELL_SOUNDS,
  emberwing: LUMIWICK_SOUNDS,
  "storm-twins": STORM_TWINS_SOUNDS,
};
