import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { RAID_PORTRAIT as BY_BOSS } from "../../apps/client/src/raid-splash-art";

/** Every boss's picture, in the Raid hall's order. */
export const RAID_PORTRAIT = RAID_BOSS_ORDER.map((id) => BY_BOSS[id]);
