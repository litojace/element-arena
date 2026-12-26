/**
 * "With friends", on the Missions sheet under the daily gift
 * (docs/party-wins.md): today's first win with a friend and what it pays,
 * the way to Raids, and how far the titles and Looks only friends can earn
 * are (party-reward-list.ts). Its own row opens all of them. Markup only;
 * screens/missions.ts wires the two buttons.
 */
import {
  PARTY_WIN,
  type PartyProgress,
} from "../../../../packages/shared/src/party-wins";
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import { price } from "../ui/components";
import {
  nextPartyReward,
  nextPartyRewardRow,
  otherPartyRewards,
} from "./party-reward-list";

export function partyCard(p: PartyProgress, open: boolean) {
  const next = nextPartyReward(p);
  const n = PARTY_WIN.coins;
  const today = p.wonToday
    ? `<b>${t("party.card.done")}</b><small>${t("party.card.tomorrow", { n })}</small>`
    : `<b>${t("party.card.today")} ${price(n)}</b><small>${t("party.card.how")}</small>`;
  const nextRow = next
    ? nextPartyRewardRow(next, p)
    : `<span class="party-next-top"><span class="party-next-name">${t("party.card.all")}</span></span>`;
  return `<section class="party-card${p.wonToday ? " is-done" : ""}" aria-label="${t("party.card.label")}"><div class="party-card-text"><span class="ui-kicker">${t("party.card.kicker")}</span>${today}</div><button type="button" class="ui-btn party-card-go" data-party-play>${menuIcon("friends")}<span>${t("party.card.play")}</span></button><button type="button" class="party-next" data-party-rewards aria-expanded="${open}" aria-controls="party-rewards">${nextRow}<span class="sr-only">${t("party.card.rewards")}</span></button><div class="party-rewards" id="party-rewards"${open ? "" : " hidden"}><ul>${otherPartyRewards(p)}</ul><p class="ui-note">${t("party.card.rule")}</p></div></section>`;
}
