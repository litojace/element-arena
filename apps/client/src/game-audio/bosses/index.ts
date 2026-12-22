import type { RaidBossId } from "../../../../../packages/shared/src/raid";
import type { BossSounds } from "../boss-kit";
import { CRAGMUFF_SOUNDS } from "./cragmuff";

/**
 * The raid bosses with recorded sounds, by their ids (the old names:
 * packages/shared/src/raid-roster.ts). The others keep their synthesized
 * cues (audio.ts playRaid) until theirs are made.
 */
export const BOSS_SOUNDS: Partial<Record<RaidBossId, BossSounds>> = {
  grumblecrag: CRAGMUFF_SOUNDS,
};
