import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { RAID_PORTRAIT } from "../../apps/client/src/raid-splash-art";

/** Boss faces in the hall's order; apart, since it pulls pictures in. */
export const FACES = RAID_BOSS_ORDER.map((id) => RAID_PORTRAIT[id]);
