/**
 * A small Keeper in its place, as a button (docs/den-keepers.md, "Where
 * they live"): its shade on the wall, what it sits on, itself, and what
 * covers a part of it. What hangs swings about its string and what is
 * weightless drifts, all of it together; what it sits on stays put. The
 * lower one stands nearer, in front (z-index).
 */
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../../../../packages/shared/src/raid-roster";
import { figureMarkup } from "./figure";
import { partMarkup } from "./pictures";
import { HIT, middleOf } from "./spots";
import type { FurnitureId, KeeperPlace } from "./spots/types";

const pieces = (ids: readonly FurnitureId[] = []) =>
  ids
    .map((id) => partMarkup("perches", id, `dk-piece dk-piece-${id}`))
    .join("");

export function placeMarkup(id: RaidBossId, place: KeeperPlace) {
  const mid = middleOf(place),
    turn = place.turn ? `transform:rotate(${place.turn}deg)` : "",
    dx = place.x - mid.x + HIT.w / 2,
    dy = place.y - mid.y + HIT.h / 2;
  const cut = place.cutBelow ? `;clip-path:${place.cutBelow}` : "";
  const motion = place.hang
    ? `dk-hang" style="transform-origin:0 ${-place.hang}px`
    : place.drift
      ? "dk-drift"
      : "";
  // Away from the wall nothing falls on it.
  const shade = place.drift
    ? ""
    : `<span class="dk-shade"><span class="dk-turn" style="${turn}">${partMarkup(id, "shade", "")}</span></span>`;
  return `<button type="button" class="dk" data-keeper="${id}" aria-label="${RAID_BOSSES[id].name}" style="left:${mid.x - HIT.w / 2}px;top:${mid.y - HIT.h / 2}px;width:${HIT.w}px;height:${HIT.h}px;z-index:${Math.round(place.y)}"><span class="dk-at" style="left:${dx}px;top:${dy}px"><span class="dk-group ${motion}">${shade}${pieces(place.behind)}<span class="dk-turn" style="${turn}${cut}">${figureMarkup(id, place)}</span>${pieces(place.front)}</span></span></button>`;
}
