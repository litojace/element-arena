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

function detail(e: MasteryEntry, d: MasteryData) {
  return `<li class="ms-detail"><div class="ms-detail-who"${tierStyle(e.tier)}>${onRing(e, d.looks?.[e.id])}</div><div class="ms-detail-main"><div class="ms-detail-head"><b class="ms-detail-name">${esc(CHARACTERS[e.id].name)}</b>${recordMarkup(e)}${d.pages ? fighterPageButton(e.id) : ""}</div>${roadMarkup(e, d.mine)}</div></li>`;
}

/** What is next, or the page's name when nothing is. */
function heading(d: MasteryData, goals: MasteryEntry[]) {
  const fresh = d.entries.every((e) => !e.counted);
  const words = goals.length
    ? t(fresh ? "players.mastery.start" : "players.mastery.next")
    : t("players.mastery");
  return `<h3 class="ui-h ms-heading">${words}</h3>`;
}
const goalList = (d: MasteryData, goals: MasteryEntry[]) =>
  goals.length
    ? `<ul class="ms-goals">${goals.map((e) => goal(e, d)).join("")}</ul>`
    : "";

function lineup(d: MasteryData) {
  const at = d.entries.findIndex((e) => e.id === d.open);
  const after = at < 0 ? -1 : at - (at % COLUMNS) + COLUMNS - 1;
  return `<ul class="ms-lineup">${d.entries
    .map((e, i) => tile(e, d) + (i === after ? detail(d.entries[at], d) : ""))
    .join("")}</ul>`;
}

const goalsOf = (d: MasteryData) =>
  d.mine ? masteryGoals(d.entries, d.lobbyFighter) : [];
const tallyOf = (d: MasteryData) => tallyMarkup(masteryTally(d.entries));

export function directionA(d: MasteryData) {
  const goals = goalsOf(d);
  return `<div class="ms-a">${heading(d, goals)}${tallyOf(d)}${goalList(d, goals)}${lineup(d)}</div>`;
}

/** A with the player card gone: the goals in a side column that stays in
 * sight, the fighters over the rest of the width. */
export function directionAWide(d: MasteryData) {
  const goals = goalsOf(d);
  return `<div class="ms-a is-wide"><aside class="ms-side">${heading(d, goals)}${goalList(d, goals)}${tallyOf(d)}</aside>${lineup(d)}</div>`;
}
