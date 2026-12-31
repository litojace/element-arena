/** One thing a match moved, as the screen's front and its Details draw it. */
import { coinIcon, menuIcon } from "../../menu-icons";
import { esc } from "../../ui/components";
import type { Meter, Progress } from "../end/view";

/** Its picture, the same in both places. */
const ICONS: Record<Progress["id"], string> = {
  coins: coinIcon("rx-coin"),
  xp: menuIcon("sparkle"),
  rank: menuIcon("leaderboard"),
  season: menuIcon("star"),
  mastery: menuIcon("user"),
  shards: '<i class="ui-shard" aria-hidden="true"></i>',
  best: menuIcon("spire"),
};
const icon = (p: Progress) => `<span class="rx-icon">${ICONS[p.id]}</span>`;
/** What you had before is quieter than what the match added. */
const bar = (m: Meter | undefined, falls = false) =>
  m
    ? `<span class="rx-bar${falls ? " is-down" : ""}" role="img" aria-label="${esc(m.label)}" style="--from:${m.from.toFixed(3)};--to:${m.to.toFixed(3)}"><i></i></span>`
    : "";
/** Its own color, where it has one (a rank's, a mastery tier's). */
const own = (p: Progress) => (p.color ? ` style="--own:${esc(p.color)}"` : "");

const under = (p: Progress) => {
  const words = (p.gain && p.name) || p.label;
  return words ? `<small>${esc(words)}</small>` : "";
};

/** The rewards row: what you got, large, and where that puts you. */
export const reward = (p: Progress) =>
  `<li class="rx-reward is-${p.id}${p.falls ? " is-down" : ""}"${own(p)}>${icon(p)}<b>${esc(p.gain ?? p.name ?? "")}</b>${under(p)}${bar(p.meter, p.falls)}</li>`;

/** Details: the same bar with its name, its count and what comes next. */
export const slowProgress = (p: Progress) =>
  `<li class="rx-slow is-${p.id}"${own(p)}>${icon(p)}<small>${esc(p.label)}</small><b>${esc(p.name ?? "")}</b><i>${esc(p.gain ?? "")}</i>${bar(p.meter, p.falls)}<p>${[p.count, p.note].map((words) => (words ? `<span>${esc(words)}</span>` : "")).join("")}</p></li>`;
