import type { Rankings } from "../../../../../packages/shared/src/rankings/api";
import {
  rankColor,
  type Rating,
} from "../../../../../packages/shared/src/accounts";
import type { LadderId } from "../../../../../packages/shared/src/rankings/ladders";
import { esc } from "../../ui/components";
import { t } from "../../i18n";
import { rankProgress, rankText } from "../ranks-view";
import { badge } from "./badges";
import { scrolls, standingBar } from "./parts";
import { RANKING_NAME, type RankingPage } from "./pages";
import {
  byMastery,
  championStanding,
  ladderStanding,
  type Standing,
} from "./standing";

/** Your PvP rank as the others are told: its shield in the rank's color. */
export function pvpStanding(r: Rating | undefined, at: string): Standing {
  const color = rankColor(r?.rank),
    placed = !!r && !(r.placementLeft ?? 0),
    p = r ? rankProgress(r) : { value: 0, max: 1 };
  return {
    art: badge("pvp", "rare", {
      id: `${at}-pvp`,
      color,
      state: placed ? "done" : "open",
    }),
    name: rankText(r?.rank ?? "Unranked"),
    color,
    count: placed ? r.rating.toLocaleString("en-US") : "",
    value: p.value,
    goal: p.max,
    next: null,
  };
}

interface Tile {
  page: RankingPage;
  of: RankingPage | LadderId;
  standing: Standing;
  /** The number in its corner. */
  note: string;
}
const noteOf = (s: Standing, count: number) =>
  s.next ? `${count}/${s.goal}` : `${count}`;
function tiles(d: Rankings, rating: Rating | undefined): Tile[] {
  const best = byMastery(d.me)[0];
  const ladder = (id: LadderId, page: RankingPage): Tile => {
    const standing = ladderStanding(id, d.me[id], "mine");
    return { page, of: id, standing, note: noteOf(standing, d.me[id]) };
  };
  const pvp = pvpStanding(rating, "mine"),
    champion = championStanding(best, d.me, "mine");
  return [
    { page: "pvp", of: "pvp", standing: pvp, note: pvp.count },
    {
      page: "champions",
      of: "champions",
      standing: champion,
      note: noteOf(champion, d.me.mastery[best] ?? 0),
    },
    ladder("spire", "spire"),
    ladder("fishing", "fishing"),
    ladder("together", "together"),
    ladder("kindness", "together"),
  ];
}
const tile = ({ page, of, standing: s, note }: Tile) =>
  `<button type="button" class="rnk-tile" data-ranking-page="${page}" style="--rank:${s.color}"><span class="rnk-tile-art">${s.art}</span><span class="rnk-tile-text"><span class="rnk-tile-top"><small>${esc(t(RANKING_NAME[of]))}</small><small class="ui-num">${esc(note)}</small></span><b class="rnk-name">${esc(s.name)}</b>${standingBar(s)}</span></button>`;

/** My ranks: every ranking in one tile, each the way to its page. */
export const minePage = (d: Rankings, rating: Rating | undefined) =>
  scrolls("div", "rnk-tiles", tiles(d, rating).map(tile).join(""));
