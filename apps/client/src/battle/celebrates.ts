import type { Snapshot } from "@arena/shared";
import { isTeams, teamOf } from "../room/teams";

/**
 * Whether `p` celebrates: its side won the match, or the round in the break
 * after it. (On a side, whoever fell stays down.)
 */
export function celebrates(
  state: Snapshot,
  p: Snapshot["players"][number],
): boolean {
  const over = state.phase === "finished",
    rests = state.phase === "intermission";
  if (!over && !rests) return false;
  if (isTeams() || state.raid)
    return (
      p.hp > 0 &&
      (over ? state.winnerTeam : state.roundWinnerTeam) === teamOf(p)
    );
  return (over ? state.winner : state.roundWinner) === p.id;
}
