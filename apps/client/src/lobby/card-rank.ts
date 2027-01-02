import { rankBadge } from "../art/rank-badge";
import { t } from "../i18n";
import { esc } from "../ui/components";

/**
 * Your PvP rank's badge on your player card, at your picture's corner
 * (owner, 2 Jan 2027). Nothing while you are placing: PLAY's Quick Match
 * says how many matches are left (play-modes.ts).
 */
let rank: string | undefined;

/** The badge's place in the card (accounts.ts renderNav). */
export const cardRankMarkup = () =>
  `<span class="card-rank" role="img"${rank ? ` aria-label="${esc(t("misc.rank.label", { rank }))}"` : " hidden"}>${rankBadge(rank)}</span>`;

/** The rank as it is now: the card's badge is drawn again if it changed. */
export function showCardRank(now: string | undefined) {
  if (now === rank) return;
  rank = now;
  const badge = document.querySelector("#account-profile .card-rank");
  if (badge) badge.outerHTML = cardRankMarkup();
}
