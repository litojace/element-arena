import { masteryTier } from "../../../../../packages/shared/src/accounts";
import type { Rankings } from "../../../../../packages/shared/src/rankings/api";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { esc } from "../../ui/components";
import { t } from "../../i18n";
import { tierName } from "../roster-view";
import { boardPlayers, friendsBoard } from "./board";
import type { RankingView } from "./pages";
import { pageHead, scrolls } from "./parts";
import { byMastery, championStanding, masteryFace } from "./standing";
import { countText } from "./words";

function card(id: CharacterId, me: Rankings["me"], chosen: boolean) {
  const matches = me.mastery[id] ?? 0,
    wins = me.wins[id] ?? 0,
    tier = masteryTier(matches);
  return `<button type="button" class="rnk-champion" aria-pressed="${chosen}" data-ranking-champion="${id}">${masteryFace(id, matches, "card")}<b>${esc(CHARACTERS[id].name)}</b><small${tier ? ` style="color:${tier.color}"` : ""}>${esc(tier ? tierName(tier.name) : t("rankings.none"))}</small><small class="ui-num">${matches || wins ? esc(countText("wins", wins)) : "–"}</small></button>`;
}

/**
 * Champions: your mastery of each, the most played first. Tapping one opens
 * your friends' wins with it.
 */
export function championsPage(
  d: Rankings,
  me: { name: string; avatar?: string | null },
  view: RankingView,
  picked: CharacterId | null,
) {
  const order = byMastery(d.me),
    id = picked ?? order[0],
    head = pageHead(championStanding(id, d.me, "head"));
  return (
    head +
    (view === "friends"
      ? friendsBoard(
          boardPlayers(d, me, (c) => c.wins[id] ?? 0),
          null,
        )
      : scrolls(
          "div",
          "rnk-champions",
          order.map((c) => card(c, d.me, c === id)).join(""),
        ))
  );
}
