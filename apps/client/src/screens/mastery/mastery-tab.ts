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
 * The player card's Mastery tab: what is next in a column that stays in
 * sight, and all eighteen fighters standing on their rings. A tap opens a
 * fighter's road right under its row. The tab takes the panel's whole width
 * (the player card itself is on the other tabs).
 */
const COLUMNS = 6;

function goal(e: MasteryEntry, d: MasteryData) {
  return `<li><button type="button" class="ms-goal" data-mastery-fighter="${e.id}"${tierStyle(e.tier)} aria-label="${esc(entryLabel(e))}">${onRing(e, d.looks?.[e.id])}<span class="ms-goal-text">${goalText(e)}${reward(e.next!.name)}</span></button></li>`;
}

/** The next goals, and how many fighters stand on each tier. */
function side(d: MasteryData) {
  const goals = masteryGoals(d.entries, d.lobbyFighter);
  const fresh = d.entries.every((e) => !e.counted);
  const heading = goals.length
    ? t(fresh ? "players.mastery.start" : "players.mastery.next")
    : t("players.mastery");
  const list = goals.length
    ? `<ul class="ms-goals${goals.length === 1 ? " is-one" : ""}">${goals.map((e) => goal(e, d)).join("")}</ul>`
    : "";
  return `<aside class="ms-side"><h3 class="ui-h ms-heading">${heading}</h3>${list}${tallyMarkup(masteryTally(d.entries))}</aside>`;
}

function tile(e: MasteryEntry, d: MasteryData) {
  return `<li><button type="button" class="ms-tile" data-mastery-fighter="${e.id}" aria-expanded="${d.open === e.id}"${tierStyle(e.tier)} aria-label="${esc(entryLabel(e))}">${onRing(e, d.looks?.[e.id])}<b class="ms-name">${esc(CHARACTERS[e.id].name)}</b><span class="ms-count">${badgeImage(e.tier?.name ?? "Bronze", !!e.tier)}<b class="ui-num">${countText(e)}</b></span>${goalBar(e)}${e.matches ? `<small class="ms-wins">${esc(winsText(e.wins))}</small>` : ""}</button></li>`;
}

function detail(e: MasteryEntry, d: MasteryData) {
  return `<li class="ms-detail"><div class="ms-detail-who"${tierStyle(e.tier)}>${onRing(e, d.looks?.[e.id])}</div><div class="ms-detail-main"><div class="ms-detail-head"><b class="ms-detail-name">${esc(CHARACTERS[e.id].name)}</b>${recordMarkup(e)}${d.pages ? fighterPageButton(e.id) : ""}</div>${roadMarkup(e)}</div></li>`;
}

export function masteryTab(d: MasteryData) {
  const at = d.entries.findIndex((e) => e.id === d.open);
  const rowEnd = at < 0 ? -1 : at - (at % COLUMNS) + COLUMNS - 1;
  const lineup = d.entries
    .map((e, i) => tile(e, d) + (i === rowEnd ? detail(d.entries[at], d) : ""))
    .join("");
  return `<div class="ms">${side(d)}<ul class="ms-lineup">${lineup}</ul></div>`;
}

/** After a tap: the open road in sight, and the whole row it belongs to. */
export function showRoad(root: ParentNode) {
  const near: ScrollIntoViewOptions = { block: "nearest", inline: "nearest" };
  root.querySelector(".ms-detail")?.scrollIntoView(near);
  root.querySelector('.ms-tile[aria-expanded="true"]')?.scrollIntoView(near);
}
