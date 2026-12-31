/**
 * The highest floor a player has climbed in the Spire, as a small mark: the
 * tower's icon and the number, in the Spire's violet (--mode-spire). On the
 * player card, yours and a friend's, and in the Lobby under your fighter.
 */
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import { esc } from "../ui/components";

const label = (floor: number) => t("spire.badge", { floor });
/** What the badge holds; none before a first floor. */
export const spireBadgeInside = (floor: number | null | undefined) =>
  floor ? `${menuIcon("spire")}<b class="ui-num">${floor}</b>` : "";
/** The whole mark, for markup that is drawn in one go. */
export const spireBadge = (floor: number | null | undefined) =>
  floor
    ? `<span class="ui-tag spire-badge" role="img" aria-label="${esc(label(floor))}" title="${esc(label(floor))}">${spireBadgeInside(floor)}</span>`
    : "";
/** Fill a mark that stands in the page already, only when the floor changed. */
export function setSpireBadge(el: HTMLElement, floor: number) {
  const key = String(floor);
  if (el.dataset.floor === key) return;
  el.dataset.floor = key;
  el.hidden = !floor;
  el.innerHTML = spireBadgeInside(floor);
  if (!floor) return;
  el.setAttribute("aria-label", label(floor));
  el.title = label(floor);
}
