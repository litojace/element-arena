/**
 * "With friends", on the Missions sheet under the daily gift
 * (docs/party-wins.md): today's first win with a friend and what it pays,
 * the way to Raids, and how far the titles and Looks only friends can earn
 * are. Its own row opens all of them. Markup only; screens/missions.ts wires
 * the two buttons.
 */
import {
  PARTY_WIN,
  PARTY_WIN_REWARDS,
  partyRewardDone,
  type PartyProgress,
  type PartyReward,
} from "../../../../packages/shared/src/party-wins";
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import { bar, esc, price } from "../ui/components";
import { partyRewardGoal, partyRewardName } from "./party-reward-words";

/**
 * How near a reward is, 0 to 1. Friends in one win is a best, not a count
 * that grows: a pair would sit at "1/2" for good, ahead of what it is
 * working towards, so it comes last.
 */
const nearness = (r: PartyReward, p: PartyProgress) =>
  r.need.of === "friends" ? -1 : partyRewardDone(r, p) / r.need.count;

/** The one to go for: the nearest not yet earned (the list's order on a tie). */
export const nextPartyReward = (p: PartyProgress) =>
  PARTY_WIN_REWARDS.filter((r) => partyRewardDone(r, p) < r.need.count).reduce<
    PartyReward | undefined
  >(
    (best, r) => (best && nearness(best, p) >= nearness(r, p) ? best : r),
    undefined,
  );

function rewardRow(r: PartyReward, p: PartyProgress) {
  const n = partyRewardDone(r, p);
  const done = n >= r.need.count;
  return `<li class="party-reward${done ? " is-done" : ""}"><span><b>${esc(partyRewardName(r))}</b><small>${esc(partyRewardGoal(r))}</small></span>${done ? `<span class="party-reward-got">${menuIcon("check")}<span class="sr-only">${t("party.card.earned")}</span></span>` : `<span class="ui-num">${n}/${r.need.count}</span>`}</li>`;
}

export function partyCard(p: PartyProgress, open: boolean) {
  const next = nextPartyReward(p);
  const n = PARTY_WIN.coins;
  const today = p.wonToday
    ? `<b>${t("party.card.done")}</b><small>${t("party.card.tomorrow", { n })}</small>`
    : `<b>${t("party.card.today")} ${price(n)}</b><small>${t("party.card.how")}</small>`;
  const nextRow = next
    ? `<span class="party-next-top"><span>${esc(t("party.card.next", { reward: partyRewardName(next) }))}</span><span class="ui-num">${partyRewardDone(next, p)}/${next.need.count}</span></span>${bar(partyRewardDone(next, p), next.need.count, { label: partyRewardGoal(next) })}`
    : `<span class="party-next-top"><span>${t("party.card.all")}</span></span>`;
  return `<section class="party-card${p.wonToday ? " is-done" : ""}" aria-label="${t("party.card.label")}"><div class="party-card-text"><span class="ui-kicker">${t("party.card.kicker")}</span>${today}</div><button type="button" class="ui-btn party-card-go" data-party-play>${menuIcon("friends")}<span>${t("party.card.play")}</span></button><button type="button" class="party-next" data-party-rewards aria-expanded="${open}" aria-controls="party-rewards" aria-label="${esc(t("party.card.rewards"))}">${nextRow}</button><div class="party-rewards" id="party-rewards"${open ? "" : " hidden"}><ul>${PARTY_WIN_REWARDS.map((r) => rewardRow(r, p)).join("")}</ul><p class="ui-note">${t("party.card.rule")}</p></div></section>`;
}
