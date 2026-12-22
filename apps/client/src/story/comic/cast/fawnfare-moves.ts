/**
 * Fawnfare going from one of its moves into the next in a comic: every
 * joint eased between the two (fawnfare/pose-mix.ts), never a snap. As a
 * panel opens it is in its move already.
 */
import type { FawnMove } from "../../fawnfare/poses";

/** How long it takes: from its walk into its bow, too. */
export const BOW_MS = 450;

export class EasedMoves {
  private move?: FawnMove;
  private before?: FawnMove;
  private since = -Infinity;

  /**
   * It is in `move` at `now` (ms): the move it comes from and how much of
   * the way it has come, while it is on it.
   */
  at(move: FawnMove, now: number) {
    if (move !== this.move) {
      if (this.move) [this.before, this.since] = [this.move, now];
      this.move = move;
    }
    const k = (now - this.since) / BOW_MS;
    return this.before && k < 1
      ? { move: this.before, mix: k * k * (3 - 2 * k) }
      : undefined;
  }
}
