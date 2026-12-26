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
  /** The move at `now` and how far through it (0–1); the held one after. */
  at(now: number, held: AnimationState) {
    const k = (now - this.start) / this.ms;
    if (this.move && k < 1) return { move: this.move, k: Math.max(0, k) };
    this.move = undefined;
    return { move: held, k: 0 };
  }
}
