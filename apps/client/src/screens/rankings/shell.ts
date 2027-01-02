import { shownRank } from "../../../../../packages/shared/src/accounts";
import type { CharacterId } from "@arena/shared";
import { menuIcon } from "../../menu-icons";
import { button, emptyState, esc, panel, segmented } from "../../ui/components";
import { t } from "../../i18n";
import { pvpPage, type RanksData, type RanksView } from "../ranks-view";
import { boardPlayers, friendsBoard } from "./board";
import { championsPage } from "./page-champions";
import { minePage, pvpStanding } from "./page-mine";
import { togetherPage } from "./page-together";
import {
  RANKING_NAME,
  RANKING_PAGES,
  hasFriendsView,
  type RankingPage,
  type RankingView,
} from "./pages";
import { ladderRows, pageHead, scrolls } from "./parts";
import { byMastery, championStanding, ladderStanding } from "./standing";

/**
 * The Ranks panel (docs/rankings-2-0.md): the kinds of ranking on the left,
 * the picked one on the right, its views in the masthead. Markup only;
 * screens/ranks.ts wires it up. PvP's page is ranks-view.ts.
 */
export interface RankingsView extends RanksView {
  page: RankingPage;
  view: RankingView;
  /** The fighter whose board is open; null: the most played. */
  champion: CharacterId | null;
}
export const rankingsView = (): RankingsView => ({
  page: "mine",
  view: "ladder",
  champion: null,
  scope: "road",
});

/** The list's small picture of a page: where you stand on it. */
function railArt(page: RankingPage, d: RanksData) {
  const me = d.rankings?.me;
  if (page === "mine") return menuIcon("user");
  if (page === "pvp") return pvpStanding(d.board?.rating, "rail", "sign").art;
  const at = "rail";
  if (page === "champions") {
    const counts = me ?? NOTHING;
    return championStanding(
      me ? byMastery(me)[0] : (d.me.champion ?? byMastery(counts)[0]),
      counts,
      at,
    ).art;
  }
  return ladderStanding(page, me?.[page] ?? 0, at).art;
}
/** Nothing counted yet: what the list shows until the answer comes. */
const NOTHING = {
  spire: 0,
  fishing: 0,
  together: 0,
  kindness: 0,
  wins: {},
  mastery: {},
};
const rail = (on: RankingPage, d: RanksData) =>
  `<nav class="rnk-rail" aria-label="${t("rankings.pages")}">${RANKING_PAGES.map(
    (page) =>
      `<button type="button" class="rnk-rail-item" aria-pressed="${page === on}" data-ranking-page="${page}"><span class="rnk-rail-art" aria-hidden="true">${railArt(page, d)}</span><span>${esc(t(RANKING_NAME[page]))}</span></button>`,
  ).join("")}</nav>`;

function countedPage(v: RankingsView, d: RanksData) {
  if (!d.rankings)
    return d.rankingsProblem
      ? emptyState(
          t("rankings.problem"),
          d.rankingsProblem,
          button(t("players.retry"), {
            icon: "again",
            size: "s",
            attrs: { "data-ranks-retry": true },
          }),
        )
      : emptyState(t("rankings.loading"), t("players.moment"));
  const counts = d.rankings,
    me = { ...d.me, rank: shownRank(d.board?.rating) };
  switch (v.page) {
    case "pvp":
      return "";
    case "mine":
      return minePage(counts, d.board?.rating);
    case "champions":
      return championsPage(counts, me, v.view, v.champion);
    default: {
      const id = v.page;
      if (v.view === "friends")
        return (
          pageHead(ladderStanding(id, counts.me[id], "head")) +
          friendsBoard(
            boardPlayers(counts, me, (c) => c[id]),
            id,
          )
        );
      if (id === "together") return togetherPage(counts.me);
      return (
        pageHead(ladderStanding(id, counts.me[id], "head")) +
        scrolls("ol", "rnk-list", ladderRows(id, counts.me[id]))
      );
    }
  }
}
const views = (v: RankingsView) =>
  hasFriendsView(v.page)
    ? segmented(
        (["ladder", "friends"] as const).map((id) => ({
          id,
          label: t(`rankings.view.${id}`),
          selected: v.view === id,
        })),
        t("rankings.views"),
        "ranking-view",
      )
    : "";

export function rankingsMarkup(v: RankingsView, d: RanksData) {
  const pvp = v.page === "pvp" ? pvpPage(v, d) : null;
  return panel({
    kicker: pvp?.kicker,
    title: t("players.ranks"),
    tools: pvp?.tools ?? views(v),
    body: `${rail(v.page, d)}<div class="rnk-page${pvp ? " is-pvp" : ""}" data-page="${v.page}">${pvp?.body ?? countedPage(v, d)}</div>`,
    attrs: { "data-ranks": true },
  }).replace('class="ui-panel"', 'class="ui-panel ranks-panel"');
}
