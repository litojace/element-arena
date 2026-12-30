/**
 * Which of the cards on offer a climbing bot takes, for spire-climb.ts.
 *   first   the first one, as a stand-in does (they come shuffled)
 *   random  any of them: the only way to say what a card is worth, since
 *           nothing about the climb decides who holds it
 *   person  as a player who reads: what completes a pair, then a golden one
 *           (the half of a pair first), then a card they can stack
 */
import {
  SPIRE_BLESSINGS,
  type SpireBlessingId,
  type SpireBlessings,
} from "../../packages/shared/src/spire.ts";
import {
  SPIRE_PAIRS,
  pairCompletedBy,
} from "../../packages/shared/src/spire-rares.ts";

export const CARD_PICKS = ["first", "random", "person"] as const;
export type CardPick = (typeof CARD_PICKS)[number];

const worth = (id: SpireBlessingId, hand: SpireBlessings) =>
  pairCompletedBy(id, hand)
    ? 4
    : SPIRE_PAIRS.some((p) => p.rare === id)
      ? 3
      : SPIRE_BLESSINGS[id].rare
        ? 2
        : hand[id]
          ? 1
          : 0;

export function pickCard(
  how: CardPick,
  offer: readonly SpireBlessingId[],
  hand: SpireBlessings,
  rand: () => number,
) {
  if (how === "random") return offer[Math.floor(rand() * offer.length)];
  if (how === "first") return offer[0];
  return offer.reduce((best, id) =>
    worth(id, hand) > worth(best, hand) ? id : best,
  );
}
