/**
 * The Keeper a stage brings into your den (docs/den-keepers.md): the first
 * clear of a chapter's finale, with what else the win paid on the stage's
 * results (the world map's card: story/world/reward-view.ts keeperButton).
 */
import { keepersBefriended } from "../../../../../packages/shared/src/den-keepers";
import { RAID_BOSSES } from "../../../../../packages/shared/src/raid-roster";
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import { keeperStill } from "./figure";
import { movesIn } from "./mine";

export function keeperWon(stageId: string) {
  return keepersBefriended([stageId])
    .map(
      (id) =>
        `<span class="dk-prize">${keeperStill(id)}<span>${esc(t(movesIn(id) ? "keepers.prize.won" : "keepers.prize.waits", { name: RAID_BOSSES[id].name }))}</span></span>`,
    )
    .join("");
}
