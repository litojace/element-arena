import type { Phase } from "../../../../packages/shared/src/index";

/**
 * Phases after play in which the camera keeps the round's last framing: the
 * round's end (intermission), the match's end (finished) and a pause.
 */
const AFTER_PLAY: ReadonlySet<Phase> = new Set([
  "intermission",
  "finished",
  "paused",
]);

/**
 * Once play stops, your fighter sits this share of the screen's height below
 * its middle: the round's heading and the rites sit over the middle
 * (match-overlays.ts), and at the middle they hid the fighter.
 */
export const AFTER_PLAY_LIFT = 0.27;

/**
 * Who the PvP camera frames, one rule for every PvP mode (duel, 2v2,
 * free-for-all, Arcade, Roulette, ranked or not; owner, 16 Dec 2026: "khi
 * kết thúc một trận đấu thì camera zoom như thế nào thì nên áp dụng chung
 * cho tất cả mode pvp").
 *
 * In play, the fighter the camera follows (you; downed, your partner or the
 * fighter you spectate). Once play stops, still that fighter, standing or
 * knocked out, at the same zoom: the camera used to drop its focus at the
 * round's end and ease out to the court's middle, leaving your fighter in a
 * corner of a phone's screen (owner's report, 16 Dec 2026). A new room or
 * round (`key`) starts again.
 */
export class CameraSubject {
  private key = "";
  private id: string | undefined;
  pick(
    key: string,
    phase: Phase | undefined,
    /** The fighter the camera follows in play; undefined: none. */
    following: string | undefined,
  ): string | undefined {
    if (key !== this.key) {
      this.key = key;
      this.id = undefined;
    }
    if (phase === "playing") {
      // A frame with nobody to follow (the knockout's own frame) keeps the
      // last fighter rather than swinging out for a frame.
      if (following) this.id = following;
      return this.id;
    }
    return phase && AFTER_PLAY.has(phase) ? this.id : undefined;
  }
}
