import type { Phase } from "../../../../packages/shared/src/index";

/**
 * The round's end, a little more cinematic (owner, 16 Dec 2026: "nếu mà m
 * có ý tưởng camera lúc kết màn sao cho cool hơn thì làm"). After the
 * knockout's punch (KO_FEEL, game-feel.ts), the camera keeps framing the
 * same fighter (camera-subject.ts) and, when their side won, pushes in on
 * them slowly: a little for a round, more for the match (the hero shot).
 * A lost round or match holds still. Reduce motion: no push.
 *
 * One rule for every PvP mode, as the framing is. The zoom goes through the
 * follow camera (focusZoom), so the fighter still stands clear of the
 * break's words and inside the painted world (breakSpots).
 */
export const ROUND_END_SHOT = {
  /** Zoom on the play framing for a round won, and for the match won
   * (×1.10 over 2.4 s barely showed: LEAD's review, 17 Dec 2026). */
  round: 1.2,
  match: 1.2,
  /** How long the push takes, eased out (ms). */
  pushMs: 1400,
};

/** The push's zoom `sinceMs` after it started from `from`, toward `target`. */
export function shotZoom(
  sinceMs: number,
  target: number,
  reduced: boolean,
  from = 1,
) {
  if (reduced) return 1;
  const t = Math.min(1, Math.max(0, sinceMs) / ROUND_END_SHOT.pushMs);
  // Ease out (cubic): quick at first, settling gently.
  return from + (target - from) * (1 - (1 - t) ** 3);
}

/**
 * The knockout's own punch over the push: the two together never zoom past
 * the larger of them, so the punch flows into the push rather than adding
 * to it (the camera's extra zoom on top of the view, which holds the push).
 */
export function punchOverShot(koZoom: number, shot: number) {
  return Math.max(1, koZoom / Math.max(1, shot));
}

/** What the round or match's end says of the framed fighter's side. */
export interface RoundResult {
  phase: Phase | undefined;
  /** Teams (2v2, raids): the winning team; else the winning fighter. */
  teams: boolean;
  roundWinner?: string | null;
  roundWinnerTeam?: number | null;
  winner?: string | null;
  winnerTeam?: number | null;
}

/** The push's target for the framed fighter: their side won the round, the match, or neither. */
export function shotTarget(
  result: RoundResult,
  framedId: string | undefined,
  framedTeam: number | undefined,
) {
  if (!framedId) return 1;
  const won = (
    who: string | null | undefined,
    team: number | null | undefined,
  ) =>
    result.teams
      ? team !== null && team !== undefined && team === framedTeam
      : !!who && who === framedId;
  if (result.phase === "finished")
    return won(result.winner, result.winnerTeam) ? ROUND_END_SHOT.match : 1;
  if (result.phase === "intermission")
    return won(result.roundWinner, result.roundWinnerTeam)
      ? ROUND_END_SHOT.round
      : 1;
  return 1;
}

/**
 * The push per room and round (`key`): it runs once from the moment play
 * stops; play again, or a new room or round, starts it over. Should the
 * target change on the way (a forfeit during the break ends the match), it
 * carries on from where it is rather than jumping.
 */
export class RoundEndShot {
  private key = "";
  private push: { at: number; from: number; target: number } | undefined;
  private last = 1;
  /** The push's zoom now (1: none). */
  zoom(
    key: string,
    phase: Phase | undefined,
    target: number,
    now: number,
    reduced: boolean,
  ) {
    if (key !== this.key || phase === "playing" || !phase) {
      this.key = key;
      this.push = undefined;
      this.last = 1;
      return 1;
    }
    if (!this.push || this.push.target !== target)
      this.push = { at: now, from: this.last, target };
    this.last = shotZoom(
      now - this.push.at,
      this.push.target,
      reduced,
      this.push.from,
    );
    return this.last;
  }
}
