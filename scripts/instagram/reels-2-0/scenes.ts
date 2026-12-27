/**
 * The 2.0 Reels' fights: who, where, for how long, and which skill is
 * cued when (seconds into the filmed part). The game's bots play them
 * (scripts/app-store/preview/battle-sim.ts); cast.ts picks each one's seed.
 */
import { CHAMPION_FIGHTS } from "./champion-fights";
import { CRAGMUFF_REEL } from "./cragmuff-reel";
import { INKPURR_REEL } from "./inkpurr-reel";
import { SNOOZAKU_REEL } from "./snoozaku-reel";
import { STORM_TWINS_REEL } from "./storm-twins-reel";
import { LUMIWICK_REEL } from "./lumiwick-reel";
import { PRISMELL_REEL } from "./prismell-reel";
import { RAID_FIGHTS } from "./raid-fights";
import { RAID_SCENES } from "./raid-scenes";
import type { Scene } from "./scene";
import { ROSTER_SCENES } from "./roster-fights";
import { TIDELOTL_REEL } from "./tidelotl-reel";

export const SCENES: Record<string, Scene> = {
  ...ROSTER_SCENES,
  ...RAID_SCENES,
  ...RAID_FIGHTS,
  ...CRAGMUFF_REEL,
  ...TIDELOTL_REEL,
  ...INKPURR_REEL,
  ...STORM_TWINS_REEL,
  ...SNOOZAKU_REEL,
  ...PRISMELL_REEL,
  ...LUMIWICK_REEL,
  ...CHAMPION_FIGHTS,
};
