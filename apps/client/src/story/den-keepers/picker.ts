/**
 * The Keepers' row in the Your den sheet (docs/den-keepers.md, "Who is
 * in"): one button each. Cream: in the den; ink: out, with the game's news
 * badge while it is a new friend waiting to be called in; a silhouette with
 * a lock: not befriended yet. A tap calls one in or sends it out; the den
 * behind the sheet follows at once.
 */
import {
  DEN_KEEPER_IDS,
  type DenKeepers,
} from "../../../../../packages/shared/src/den-keepers";
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../../../../packages/shared/src/raid-roster";
import { t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import { esc } from "../../ui/components";
import { keeperStill } from "./figure";

export interface KeeperPickerHooks {
  /** Your Keepers; `shown`: this player may see the row at all. */
  keepers(): DenKeepers & { shown: boolean };
  setKeeperHome(id: RaidBossId, home: boolean): Promise<unknown>;
  toast(message: string, kind?: "ok" | "error"): void;
}

const STATES = ["home", "waiting", "away", "locked"] as const;
type ChipState = (typeof STATES)[number];
const stateOf = (id: RaidBossId, k: DenKeepers): ChipState =>
  !k.friends.includes(id)
    ? "locked"
    : k.home.includes(id)
      ? "home"
      : k.waiting.includes(id)
        ? "waiting"
        : "away";
const labelOf = (id: RaidBossId, state: ChipState) =>
  t(`keepers.pick.${state}`, { name: RAID_BOSSES[id].name });

export function keeperRowMarkup(hooks: KeeperPickerHooks) {
  const k = hooks.keepers();
  if (!k.shown) return "";
  const chips = DEN_KEEPER_IDS.map((id) => {
    const state = stateOf(id, k);
    return `<button type="button" class="dk-pick is-${state}" data-den-keeper="${id}" aria-pressed="${state === "home"}" aria-label="${esc(labelOf(id, state))}">${keeperStill(id)}<span class="dk-pick-lock">${menuIcon("lock")}</span><i class="lobby-badge is-new" aria-hidden="true"></i></button>`;
  }).join("");
  return `<section class="dk-picks"><h3 class="dk-picks-title" id="dk-picks-title">${esc(t("keepers.pick.title"))}</h3><p class="dk-picks-note">${esc(t("keepers.pick.note"))}</p><div class="dk-picks-row" role="group" aria-labelledby="dk-picks-title">${chips}</div></section>`;
}

/** The row's buttons brought up to date in place. */
export function syncKeeperRow(root: HTMLElement, hooks: KeeperPickerHooks) {
  const k = hooks.keepers();
  root.querySelectorAll<HTMLElement>("[data-den-keeper]").forEach((chip) => {
    const id = chip.dataset.denKeeper as RaidBossId,
      state = stateOf(id, k);
    if (chip.classList.contains(`is-${state}`)) return;
    chip.classList.remove(...STATES.map((s) => `is-${s}`));
    chip.classList.add(`is-${state}`);
    chip.setAttribute("aria-pressed", String(state === "home"));
    chip.setAttribute("aria-label", labelOf(id, state));
  });
}

/** A tap on one of the row's buttons. */
export function pressKeeper(id: RaidBossId, hooks: KeeperPickerHooks) {
  const state = stateOf(id, hooks.keepers()),
    name = RAID_BOSSES[id].name;
  if (state === "locked") {
    hooks.toast(t("keepers.pick.how", { name }));
    return;
  }
  hooks
    .setKeeperHome(id, state !== "home")
    .catch(() => hooks.toast(t("keepers.pick.failed", { name }), "error"));
}
