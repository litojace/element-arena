/** A guest's move played once over the one it holds (ComicRig.trigger). */
import type { AnimationState } from "../../../animation/controller";

export class TriggeredMove {
  private move: AnimationState | undefined;
  private start = 0;
  private ms = 1;

  play(move: AnimationState, now: number, ms: number) {
    this.move = move;
    this.start = now;
    this.ms = Math.max(1, ms);
  }
  /** The move at `now`, how far through it (0–1) and for how many seconds;
   *  the held one after. */
  at(now: number, held: AnimationState) {
    const past = Math.max(0, now - this.start);
    if (this.move && past < this.ms)
      return { move: this.move, k: past / this.ms, seconds: past / 1000 };
    this.move = undefined;
    return { move: held, k: 0, seconds: 0 };
  }
}
