/**
 * What only winning with friends gives, on the Missions card
 * (docs/party-wins.md): the one to go for, and the others under it. Each
 * name wears its rarity's color, as in the Wardrobe and the Shop, with an
 * icon for what it is; an earned one its green tick.
 */
import {
  PARTY_WIN_REWARDS,
  partyRewardDone,
  type PartyProgress,
  type PartyReward,
} from "../../../../packages/shared/src/party-wins";
import { JOURNEY_ITEM_BY_ID } from "../../../../packages/shared/src/journey";
import { cosmeticTier } from "../../../../packages/shared/src/cosmetic-tier";
import { t } from "../i18n";
import { menuIcon, type IconName } from "../menu-icons";
import { bar, esc } from "../ui/components";
import { partyRewardGoal, partyRewardName } from "./party-reward-words";

const isDone = (r: PartyReward, p: PartyProgress) =>
  partyRewardDone(r, p) >= r.need.count;

/**
 * How near a reward is, 0 to 1. Friends in one win is a best, not a count
 * that grows: a pair would sit at "1/2" for good, ahead of what it is
 * working towards, so it comes last.
 */
const nearness = (r: PartyReward, p: PartyProgress) =>
  r.need.of === "friends" ? -1 : partyRewardDone(r, p) / r.need.count;

/** The one to go for: the nearest not yet earned (the list's order on a tie). */
export const nextPartyReward = (p: PartyProgress) =>
  PARTY_WIN_REWARDS.filter((r) => !isDone(r, p)).reduce<
    PartyReward | undefined
  >(
    (best, r) => (best && nearness(best, p) >= nearness(r, p) ? best : r),
    undefined,
  );

/** A title's trophy (as the Spire's), a frame's ring, a finale's burst. */
const iconOf = (r: PartyReward): IconName =>
  r.kind === "title"
    ? "leaderboard"
    : JOURNEY_ITEM_BY_ID[r.id]?.slot === "frame"
      ? "frame"
      : "sparkle";

const rewardName = (r: PartyReward) =>
  `<b class="party-reward-name" data-rarity="${r.kind === "title" ? r.tier : cosmeticTier(r.id)}">${menuIcon(iconOf(r))}<span>${esc(partyRewardName(r))}</span></b>`;

const count = (r: PartyReward, p: PartyProgress) =>
  `<span class="ui-num">${partyRewardDone(r, p)}/${r.need.count}</span>`;

/** The next reward, its count and its bar; what earns it while the list is open. */
export function nextPartyRewardRow(next: PartyReward, p: PartyProgress) {
  // The name goes into the sentence where each language puts it.
  const [before, after = ""] = esc(
    t("party.card.next", { reward: "\n" }),
  ).split("\n");
  return `<span class="party-next-top"><span class="party-next-name">${before}${rewardName(next)}${after}</span>${count(next, p)}</span><small>${esc(partyRewardGoal(next))}</small>${bar(partyRewardDone(next, p), next.need.count, { label: partyRewardGoal(next) })}`;
}

function rewardRow(r: PartyReward, p: PartyProgress) {
  const done = isDone(r, p);
  const tick = done
    ? `${menuIcon("check")}<span class="sr-only">${t("party.card.earned")}</span>`
    : "";
  return `<li class="party-reward${done ? " is-done" : ""}"><span class="party-reward-text">${rewardName(r)}<small>${esc(partyRewardGoal(r))}</small></span><span class="party-reward-count">${tick}${count(r, p)}</span></li>`;
}

/** The others: what is still to earn, then what is earned. */
export function otherPartyRewards(p: PartyProgress) {
  const next = nextPartyReward(p);
  const others = PARTY_WIN_REWARDS.filter((r) => r !== next);
  return [
    ...others.filter((r) => !isDone(r, p)),
    ...others.filter((r) => isDone(r, p)),
  ]
    .map((r) => rewardRow(r, p))
    .join("");
}
