import { CHARACTERS } from "@arena/shared";
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import { badgeImage } from "./mastery-badge";
import { masteryGoals, masteryTally, type MasteryEntry } from "./mastery-model";
import {
  countText,
  entryLabel,
  fighterPageButton,
  goalBar,
  goalText,
  onRing,
  recordMarkup,
  reward,
  roadMarkup,
  tallyMarkup,
  tierStyle,
  winsText,
  type MasteryData,
} from "./mastery-parts";

/**
 * Direction A, "the line-up": what is next on top, then all eighteen
 * standing in three rows on their rings. A tap opens the fighter's road
 * right under its row.
 */
const COLUMNS = 6;

function goal(e: MasteryEntry, d: MasteryData) {
  const next = e.next!;
  return `<li><button type="button" class="ms-goal" data-mastery-fighter="${e.id}"${tierStyle(e.tier)} aria-label="${esc(entryLabel(e))}">${onRing(e, d.looks?.[e.id])}<span class="ms-goal-text">${goalText(e)}${reward(next.name)}</span></button></li>`;
}

function tile(e: MasteryEntry, d: MasteryData) {
  const open = d.open === e.id;
  return `<li><button type="button" class="ms-tile${e.counted ? "" : " is-new"}" data-mastery-fighter="${e.id}" aria-expanded="${open}"${tierStyle(e.tier)} aria-label="${esc(entryLabel(e))}">${onRing(e, d.looks?.[e.id])}<b class="ms-name">${esc(CHARACTERS[e.id].name)}</b><span class="ms-count">${badgeImage(e.tier?.name ?? "Bronze", !!e.tier)}<b class="ui-num">${countText(e)}</b></span>${goalBar(e)}${e.matches ? `<small class="ms-wins">${esc(winsText(e.wins))}</small>` : ""}</button></li>`;
}

function detail(e: MasteryEntry, d: MasteryData, column: number) {
  return `<li class="ms-detail" style="--col:${column}"><div class="ms-detail-who"${tierStyle(e.tier)}>${onRing(e, d.looks?.[e.id])}</div><div class="ms-detail-main"><div class="ms-detail-head"><b class="ms-detail-name">${esc(CHARACTERS[e.id].name)}</b><div class="ms-detail-record">${recordMarkup(e)}</div>${d.mine ? fighterPageButton(e.id) : ""}</div>${roadMarkup(e, d.mine)}</div></li>`;
}

export function directionA(d: MasteryData) {
  const goals = d.mine ? masteryGoals(d.entries, d.lobbyFighter) : [];
  const fresh = d.entries.every((e) => !e.counted);
  const tally = tallyMarkup(masteryTally(d.entries));
  const heading = goals.length
    ? t(fresh ? "players.mastery.start" : "players.mastery.next")
    : t("players.mastery");
  const next = goals.length
    ? `<ul class="ms-goals">${goals.map((e) => goal(e, d)).join("")}</ul>`
    : "";
  const at = d.entries.findIndex((e) => e.id === d.open);
  const after = at < 0 ? -1 : at - (at % COLUMNS) + COLUMNS - 1;
  const cells = d.entries
    .map(
      (e, i) =>
        tile(e, d) +
        (i === after ? detail(d.entries[at], d, at % COLUMNS) : ""),
    )
    .join("");
  return `<div class="ms-a"><h3 class="ui-h ms-heading">${heading}</h3>${tally}${next}<ul class="ms-lineup">${cells}</ul></div>`;
}
