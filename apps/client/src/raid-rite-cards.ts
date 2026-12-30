import { riteGrowth, type RaidRite } from "../../../packages/shared/src/raid";
import { t } from "./i18n";
import { riteName, riteShort, riteText } from "./raid-words";
import { raidRiteTile } from "./skill-tiles";
import { choiceCards } from "./ui/choice-card";
import { esc } from "./ui/components";

/** A short line's figures in bold: "+12", "−50%", "15%", "+1.2 m". */
const withFigures = (line: string) =>
  esc(line).replace(
    /[+−]\d+(?:[.,]\d+)?(?:%| m\b)?|\d+(?:[.,]\d+)?%/g,
    "<b>$&</b>",
  );

/**
 * The rite cards. `list` is the order they were offered in; a picked rite
 * stays in its place, checked and dimmed, instead of vanishing (the server
 * drops it from the offers). Once every pick is made (`locked`), the rest
 * are dimmed too, and the heading says the rites are locked in.
 */
export const raidRiteChoices = (
  list: readonly RaidRite[],
  picked: readonly RaidRite[] = [],
  locked = false,
) =>
  choiceCards(
    list.map((id) => {
      const chosen = picked.includes(id);
      return {
        data: `data-raid-rite="${id}" aria-label="${esc(`${riteName(id)}. ${riteText(id)}${chosen ? ` ${t("raid.rites.chosen")}` : ""}`)}"`,
        art: raidRiteTile(id),
        name: riteName(id),
        text: withFigures(riteShort(id)),
        state: chosen ? "picked" : locked ? "off" : undefined,
      };
    }),
    "grid",
  );

/**
 * The order the rites were first offered in this choice. The server removes
 * a rite from the offers once it is picked, so the client remembers the full
 * list to keep a picked card where it was.
 */
let riteOrder: RaidRite[] = [];
export function riteDisplayOrder(
  offers: readonly RaidRite[],
  picked: readonly RaidRite[],
): RaidRite[] {
  const known = new Set(riteOrder);
  // A fresh choice (nothing picked yet), or a list from another choice.
  if (
    (!picked.length && offers.length) ||
    offers.some((id) => !known.has(id)) ||
    picked.some((id) => !known.has(id))
  )
    riteOrder = [...picked.filter((id) => !offers.includes(id)), ...offers];
  return riteOrder.slice();
}

/** A separate, tap-safe reference. Reading an effect never picks the rite. */
export function raidRiteDetails(offers: readonly RaidRite[]) {
  if (!offers.length) return "";
  return `<details class="raid-rite-more"><summary><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10v7m0-11v1"/></svg><span class="rite-details-closed">${esc(t("raid.rites.details"))}</span><span class="rite-details-open">${esc(t("raid.rites.close"))}</span></summary><div class="raid-rite-reference" role="region" aria-label="${esc(t("raid.rites.full"))}" tabindex="0"><h3>${esc(t("raid.rites.details"))}</h3><ul>${offers.map((id) => `<li><span class="rite-icon">${raidRiteTile(id)}</span><div><h4>${esc(riteName(id))}</h4><p>${esc(riteText(id))}</p>${riteGrowth(id) ? `<p class="raid-rite-growth">${esc(t("raid.rites.growth", { growth: riteGrowth(id)! }))}</p>` : ""}</div></li>`).join("")}</ul></div></details>`;
}

export function bindRaidRiteDetails(root: HTMLElement) {
  const more = root.querySelector<HTMLDetailsElement>(".raid-rite-more");
  const choices = root.querySelector<HTMLElement>(".choice-cards");
  if (!more || !choices) return;
  const update = () => {
    choices.inert = more.open;
  };
  more.ontoggle = update;
  update();
  more.onkeydown = (event) => {
    if (event.key !== "Escape" || !more.open) return;
    event.preventDefault();
    event.stopPropagation();
    more.open = false;
    update();
    more.querySelector<HTMLElement>("summary")?.focus();
  };
}
