/**
 * Titles and Looks a win with friends unlocked, handed over on the reward
 * reveal once the results have landed. Each prize is won once, so each is
 * shown once.
 */
import type { CharacterId } from "@arena/shared";
import type { PartyWinAward } from "../../../../packages/shared/src/party-wins";
import { queueRewardReveal, type RevealItem } from "../reward-reveal";
import { partyReveals } from "./party-reward-words";

/** The results come first, as after a raid clear's own rewards. */
const AFTER_RESULTS_MS = 1800;
const shown = new Set<string>();

export function showPartyPrizes(
  award: PartyWinAward | undefined,
  champion: CharacterId,
  wear: (reward: RevealItem) => Promise<void>,
) {
  if (!award) return;
  const fresh = partyReveals(award).filter((r) => !shown.has(r.id));
  if (!fresh.length) return;
  for (const r of fresh) shown.add(r.id);
  setTimeout(
    () => void queueRewardReveal(fresh, champion, document.body, wear),
    AFTER_RESULTS_MS,
  );
}
