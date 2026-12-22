import type { RaidBossId } from "../../../../../packages/shared/src/raid";
import type { BossSounds } from "../boss-kit";
import {
  INKPURR_SOUNDS,
  LUMIWICK_SOUNDS,
  PRISMELL_SOUNDS,
  TIDELOTL_SOUNDS,
} from "./captains";
import { CRAGMUFF_SOUNDS } from "./cragmuff";
import { SNOOZAKU_SOUNDS } from "./snoozaku";
import { STORM_TWINS_SOUNDS } from "./storm-twins";

/**
 * The raid bosses with recorded sounds, by their ids (the old names:
 * packages/shared/src/raid-roster.ts). The others keep their synthesized
 * cues (audio.ts playRaid) until theirs are made.
 */
export const BOSS_SOUNDS: Partial<Record<RaidBossId, BossSounds>> = {
  grumblecrag: CRAGMUFF_SOUNDS,
  tidewyrm: TIDELOTL_SOUNDS,
  gloomshade: INKPURR_SOUNDS,
  somnara: SNOOZAKU_SOUNDS,
  prismatail: PRISMELL_SOUNDS,
  emberwing: LUMIWICK_SOUNDS,
  "storm-twins": STORM_TWINS_SOUNDS,
};
