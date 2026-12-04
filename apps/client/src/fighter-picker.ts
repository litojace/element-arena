import { CHARACTERS, type CharacterId } from "@arena/shared";
import { fighterPortrait } from "./fighter-art";
import { avatar, esc } from "./ui/components";
import { t } from "./i18n";

/**
 * The result screen's Change fighter (bot matches): every fighter as a
 * portrait and name, the one you just played marked. A pick starts the
 * rematch with it at once (main.ts), so there is no second button to press.
 */
export function fighterPickerMarkup(current: CharacterId) {
  const tiles = (Object.keys(CHARACTERS) as CharacterId[])
    .map((id) => {
      const c = CHARACTERS[id];
      const now = id === current;
      return `<button type="button" class="fp-tile${now ? " is-current" : ""}" data-fp-pick="${id}" aria-pressed="${now}" aria-label="${esc(t(now ? "battle.picker.last" : "battle.picker.rematch", { name: c.name }))}">${avatar(fighterPortrait(id), { element: c.element, size: 48 })}<span>${esc(c.name)}</span></button>`;
    })
    .join("");
  return `<div class="fp-screen"><h2>${t("match.result.changeFighter")}</h2><p class="fp-note">${t("battle.picker.note")}</p><div class="fp-grid" role="group" aria-label="${t("fighters.title")}">${tiles}</div></div>`;
}
