import type { Snapshot } from "@arena/shared";
import { seatTeam } from "../room/pick-room-data";

/** How the round that just ended went for a player. */
export interface RoundOutcome {
  went: "won" | "lost" | "drawn";
  /** It ended the match, whose song comes in. */
  last: boolean;
}
/** Somebody who only watches sees it won. */
export function roundOutcome(
  state: Snapshot | undefined,
  me: string | null | undefined,
): RoundOutcome | undefined {
  if (!state) return undefined;
  const { roundWinner, roundWinnerTeam, players, phase } = state;
  const mine = players.find((p) => p.id === me);
  const drawn = !roundWinner && (roundWinnerTeam ?? null) === null;
  const won =
    !mine ||
    roundWinner === mine.id ||
    roundWinnerTeam === seatTeam(state, mine);
  return {
    went: drawn ? "drawn" : won ? "won" : "lost",
    last: phase === "finished",
  };
}
