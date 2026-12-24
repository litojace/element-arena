import { CHARACTERS } from "@arena/shared";
import { MASTERY_TIERS } from "../../../../../packages/shared/src/accounts";
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import { badgeImage } from "./mastery-badge";
import {
  masteryGoals,
  type MasteryEntry,
  type MasteryTier,
} from "./mastery-model";
import {
  countText,
  entryLabel,
  fighterPageButton,
  goalText,
  masteryName,
  onRing,
  recordMarkup,
  roadMarkup,
  tierStyle,
  type MasteryData,
} from "./mastery-parts";

/**
 * Direction B, "the trophy shelves": one fighter large on a stage with its
 * road, and beside it a shelf for each tier with the fighters who reached
 * it standing on the board. Playing moves a fighter up a shelf.
 */
const figure = (e: MasteryEntry, d: MasteryData, on: boolean) =>
  `<li><button type="button" class="ms-figure" data-mastery-fighter="${e.id}" aria-pressed="${on}"${tierStyle(e.tier)} aria-label="${esc(entryLabel(e))}">${onRing(e, d.looks?.[e.id])}<b class="ui-num">${countText(e)}</b></button></li>`;

function shelf(tier: MasteryTier | null, d: MasteryData, chosen: string) {
  const on = d.entries
    .filter((e) => e.tier === tier)
    .sort((a, b) => a.left - b.left || b.counted - a.counted);
  if (!tier && !on.length) return "";
  const name = tier ? masteryName(tier.name) : t("players.mastery.waiting");
  const row = on.length
    ? `<ul class="ms-shelf-row">${on.map((e) => figure(e, d, e.id === chosen)).join("")}</ul>`
    : `<p class="ms-shelf-empty ui-note">${esc(t("players.mastery.shelfEmpty", { n: tier!.matches }))}</p>`;
  return `<section class="ms-shelf${tier ? "" : " is-waiting"}${on.length ? "" : " is-empty"}"${tierStyle(tier)}><h3 class="ms-shelf-head">${tier ? badgeImage(tier.name, on.length > 0) : ""}<b class="ui-num">${on.length}</b><span>${esc(name)}</span></h3>${row}</section>`;
}

/** The fighter on the stage: the one tapped, or the closest to a tier. */
const chosen = (d: MasteryData) =>
  d.entries.find((e) => e.id === d.open) ??
  masteryGoals(d.entries, d.lobbyFighter, 1)[0] ??
  d.entries.find((e) => e.id === d.lobbyFighter)!;

/** The stage stands in the player card's place while this tab is open. */
export function stageB(d: MasteryData) {
  const e = chosen(d);
  return `<aside class="ms-stage"${tierStyle(e.tier)}>${onRing(e, d.looks?.[e.id])}<b class="ms-detail-name">${esc(CHARACTERS[e.id].name)}</b><p class="ms-stage-goal">${goalText(e)}</p>${recordMarkup(e)}${roadMarkup(e, d.mine)}${d.pages ? fighterPageButton(e.id) : ""}</aside>`;
}

export function directionB(d: MasteryData) {
  const on = chosen(d).id;
  const shelves = [...MASTERY_TIERS]
    .reverse()
    .map((tier) => shelf(tier, d, on));
  const waiting = shelf(null, d, on);
  // Before the first badge the fighters come first, the empty shelves after.
  const fresh = d.entries.every((e) => !e.tier);
  return `<div class="ms-b">${(fresh ? [waiting, ...shelves] : [...shelves, waiting]).join("")}</div>`;
}
