import {
  LADDERS,
  standingOn,
  type LadderId,
  type LadderRank,
} from "../../../../../packages/shared/src/rankings/ladders";
import { menuIcon } from "../../menu-icons";
import { bar, esc, tag } from "../../ui/components";
import { t } from "../../i18n";
import { badge } from "./badges";
import type { Standing } from "./standing";
import { countText, nextText, rankLabel } from "./words";

/** The pieces the rankings' pages share: markup only. */
const progress = (s: Standing) =>
  bar(s.value, s.goal, { label: t("rankings.progress"), color: s.color });
export const standingBar = progress;

/** The head of a ranking's page: your badge, rank, count and next step. */
export const pageHead = (s: Standing) =>
  `<header class="rnk-head" style="--rank:${s.color}"><span class="rnk-head-art">${s.art}</span><span class="rnk-head-text"><span class="rnk-head-top"><b class="rnk-name">${esc(s.name)}</b><b class="rnk-count ui-num">${esc(s.count)}</b></span>${progress(s)}<small>${esc(nextText(s.next))}</small></span></header>`;

/** What a list scrolls in; `is-now` in it is brought into sight. */
export const scrolls = (
  tag: "ol" | "div",
  kind: string,
  body: string,
  label?: string,
) =>
  `<${tag} class="${kind}" data-rankings-list${label ? ` aria-label="${esc(label)}"` : ""}>${body}</${tag}>`;

/** A rank's state for one count: reached, and the one stood on. */
function stateOf(id: LadderId, r: LadderRank, count: number) {
  return { got: count >= r.at, now: standingOn(id, count).now === r };
}
const rankBadge = (id: LadderId, r: LadderRank, got: boolean) =>
  badge(id, r.tier, {
    id: `rank-${id}-${r.at}`,
    state: got ? "done" : "open",
  });
const you = () => tag(t("players.ranks.you"), "mark");
const reached = () =>
  `<span class="rnk-check" role="img" aria-label="${t("players.ranks.earned")}">${menuIcon("check")}</span>`;

/** A ladder as rows, the highest on top: badge, name, goal, what it gives. */
export function ladderRows(id: LadderId, count: number) {
  const row = (r: LadderRank) => {
    const { got, now } = stateOf(id, r, count);
    const gives =
      r.gives === "title" ? ` · ${esc(t("rankings.gives.title"))}` : "";
    return `<li class="rnk-rank${now ? " is-now" : ""}" style="--rank:var(--r-${r.tier})"><span class="rnk-badge">${rankBadge(id, r, got)}</span><span class="rnk-who"><span><b class="rnk-name">${esc(rankLabel(r))}</b>${now ? you() : ""}</span><small>${esc(countText(id, r.at))}${gives}</small></span>${got ? reached() : `<span class="rnk-left ui-num">${count}/${r.at}</span>`}</li>`;
  };
  return [...LADDERS[id]].reverse().map(row).join("");
}

/** A short ladder's ranks side by side, the first on the left. */
export function ladderRoad(id: LadderId, count: number) {
  const step = (r: LadderRank) => {
    const { got, now } = stateOf(id, r, count);
    return `<li class="${now ? "is-now" : ""}" style="--rank:var(--r-${r.tier})"><span class="rnk-badge">${rankBadge(id, r, got)}</span><b>${esc(rankLabel(r))}</b><small class="ui-num">${got ? r.at : `${count}/${r.at}`}</small></li>`;
  };
  return `<ol class="rnk-road">${LADDERS[id].map(step).join("")}</ol>`;
}
