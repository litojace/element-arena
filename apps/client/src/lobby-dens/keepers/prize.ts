/**
 * The Keeper a stage brings into your den (docs/den-keepers.md): the first
 * clear of a chapter's finale. Shown with the stage's other prizes on the
 * world map's card and on the stage's results.
 */
import { keepersBefriended } from "../../../../../packages/shared/src/den-keepers";
import { RAID_BOSSES } from "../../../../../packages/shared/src/raid-roster";
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import { keeperStill } from "./figure";

/** `won`: just won (the results), else still to win or won before. */
export function keeperPrize(stageId: string, won = false) {
  return keepersBefriended([stageId])
    .map(
      (id) =>
        `<span class="dk-prize">${keeperStill(id)}<span>${esc(t(won ? "keepers.prize.won" : "keepers.prize.card", { name: RAID_BOSSES[id].name }))}</span></span>`,
    )
    .join("");
}
