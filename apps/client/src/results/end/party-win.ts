/**
 * What a win with friends paid, or plainly why it paid nothing
 * (docs/party-wins.md): a raid's end and a climb's. The server decides and
 * sends its answer with the room (`raid.partyWin`), sometimes a moment after
 * the match; without one (alone, a loss, an older server) nothing is said.
 */
import type { Snapshot } from "@arena/shared";
import { PARTY_WIN } from "../../../../../packages/shared/src/party-wins";
import { t } from "../../i18n";
import { coinsProgress } from "./progress";
import type { Note, Progress } from "./view";

export function partyWin(
  raid: NonNullable<Snapshot["raid"]>,
  myId: string,
): { rewards: Progress[]; note?: Note } {
  const award = raid.partyWin?.[myId];
  if (!award) return { rewards: [] };
  const { outcome, coins } = award;
  return {
    rewards:
      outcome === "paid" ? [coinsProgress(coins, t("party.card.kicker"))] : [],
    note: { text: t(`party.note.${outcome}`, { n: PARTY_WIN.coins }) },
  };
}
