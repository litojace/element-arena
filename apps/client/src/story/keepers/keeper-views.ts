/**
 * Every Keeper's phase on screen, by its raid boss id. A chapter adds its
 * Keeper's own file beside this one and one line here (and, if its phase
 * paints anything, one in keeper-drawings.ts).
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { CRAGMUFF_VIEW } from "./cragmuff";
import { INKPURR_VIEW } from "./inkpurr";
import type { KeeperView } from "./keeper-view";
import { PRISMELL_VIEW } from "./prismell";
import { SNOOZAKU_VIEW } from "./snoozaku";
import { STORM_TWINS_VIEW } from "./storm-twins";
import { LUMIWICK_VIEW } from "./lumiwick";
import { TIDELOTL_VIEW } from "./tidelotl";

export const KEEPER_VIEWS: Partial<Record<RaidBossId, KeeperView>> = {
  grumblecrag: CRAGMUFF_VIEW,
  somnara: SNOOZAKU_VIEW,
  "storm-twins": STORM_TWINS_VIEW,
  emberwing: LUMIWICK_VIEW,
  tidewyrm: TIDELOTL_VIEW,
  gloomshade: INKPURR_VIEW,
  prismatail: PRISMELL_VIEW,
};
