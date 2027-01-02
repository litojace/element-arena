import type { LadderId } from "../../../../../packages/shared/src/rankings/ladders";
import type { MessageKey } from "../../i18n/lines";

/** The kinds of ranking, in the list's order. */
export const RANKING_PAGES = [
  "mine",
  "pvp",
  "champions",
  "spire",
  "fishing",
  "together",
] as const;
export type RankingPage = (typeof RANKING_PAGES)[number];
/** What a page shows: its ranks, or you among your friends. */
export type RankingView = "ladder" | "friends";

/** Each ranking's name. Kindness is a part of Together, with its own tile. */
export const RANKING_NAME: Record<RankingPage | LadderId, MessageKey> = {
  mine: "rankings.page.mine",
  pvp: "rankings.page.pvp",
  champions: "fighters.title",
  spire: "rankings.page.spire",
  fishing: "rankings.page.fishing",
  together: "rankings.page.together",
  kindness: "rankings.page.kindness",
};
/** The pages that can be looked at among friends. */
export const hasFriendsView = (page: RankingPage) =>
  page !== "mine" && page !== "pvp";
