/**
 * The words of what only winning with friends gives (docs/party-wins.md,
 * PARTY_WIN_REWARDS), for the Missions card and the reward reveal.
 */
import {
  type PartyReward,
  type PartyWinAward,
  PARTY_WIN_REWARDS,
} from "../../../../packages/shared/src/party-wins";
import { JOURNEY_ITEM_BY_ID } from "../../../../packages/shared/src/journey";
import { cosmeticName, titleName } from "../cosmetic-names";
import { t } from "../i18n";
import type { RevealItem } from "../reward-reveal";
import { titleColorOf } from "../title-colors";

export const partyRewardName = (r: PartyReward) =>
  r.kind === "title" ? titleName(r.name) : (cosmeticName(r.id) ?? r.id);

/** What earns it: "Win with a friend on 7 days". */
export function partyRewardGoal({ need: { of, count: n } }: PartyReward) {
  if (of === "days")
    return t(n === 1 ? "party.goal.days.one" : "party.goal.days.other", { n });
  return t(`party.goal.${of}`, { n });
}

/** The prizes an award brought, as the reward reveal's cards. */
export function partyReveals(award: PartyWinAward): RevealItem[] {
  return PARTY_WIN_REWARDS.flatMap((r): RevealItem[] => {
    const name = partyRewardName(r);
    const source = partyRewardGoal(r);
    if (r.kind === "title")
      return award.titles.includes(r.name)
        ? [
            {
              id: `title:${r.name}`,
              slot: "title",
              name,
              source,
              title: r.name,
              color: titleColorOf(r.name) ?? undefined,
            },
          ]
        : [];
    const item = JOURNEY_ITEM_BY_ID[r.id];
    return item && award.items.includes(r.id)
      ? [{ id: r.id, slot: item.slot, name, source, color: item.color }]
      : [];
  });
}
