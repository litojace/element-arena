/**
 * Every Keeper's phase on screen, by its raid boss id. A chapter adds its
 * Keeper's own file beside this one and one line here (and, if its phase
 * paints anything, one in keeper-drawings.ts).
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { CRAGMUFF_VIEW } from "./cragmuff";
import type { KeeperView } from "./keeper-view";
import { PRISMELL_VIEW } from "./prismell";

export const KEEPER_VIEWS: Partial<Record<RaidBossId, KeeperView>> = {
  grumblecrag: CRAGMUFF_VIEW,
  prismatail: PRISMELL_VIEW,
};
