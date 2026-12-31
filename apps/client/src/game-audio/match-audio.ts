import type { Snapshot } from "@arena/shared";
import { heardAt } from "../battle-sounds";
import type { GameAudio } from "./game-audio";
import { MatchTracker } from "./match-tracker";

/** Plays what the tracker reads of a match: rites, pings, the Spire's climb. */

/** Echoes beaten in one blow are one puff (s). */
const TOGETHER = 0.12;

export class MatchAudio {
  private tracker = new MatchTracker();

  constructor(private game: GameAudio) {}

  observe(next: Snapshot, me: string | null | undefined) {
    const cues = this.tracker.observe(next, me);
    if (!cues.length) return;
    const ear = next.players.find((p) => p.id === me) ?? {};
    for (const { part, at } of cues) {
      const { pan, near } = at ? heardAt(at, ear) : { pan: 0, near: 1 };
      this.game.play(
        { sheet: "match", part },
        { key: `match:${part}`, gap: TOGETHER, priority: 2, pan, volume: near },
      );
    }
  }
  /** Out of the match. */
  quiet() {
    this.tracker.reset();
  }
}
