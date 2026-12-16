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
 * its middle when the break's words can't be measured (a pause): the
 * round's heading sits over the middle (match-overlays.ts), and there it
 * hid the fighter.
 */
export const AFTER_PLAY_LIFT = 0.35;
/** Room kept between the break's words and your name plate (CSS px). */
export const BREAK_GAP = 10;
/** Share of the screen's height kept below your fighter's feet. */
export const FEET_ROOM = 0.1;

/**
 * Once play stops: how far below the screen's middle (a share of its
 * height) your fighter stands so their name plate sits under the break's
 * words (owner, 16 Dec 2026: nothing overlapping), their feet still on
 * screen. All in CSS px: the bottom of the break's words (break-banner.ts),
 * how far the plate's top is above the fighter's feet, and the screen's
 * height. Unmeasured: AFTER_PLAY_LIFT.
 */
export function afterPlayLift(
  bannerBottom: number | undefined,
  plateAbove: number | undefined,
  height: number,
) {
  if (bannerBottom === undefined || !plateAbove || height <= 0)
    return AFTER_PLAY_LIFT;
  const feet = (bannerBottom + BREAK_GAP + plateAbove) / height;
  return Math.min(feet, 1 - FEET_ROOM) - 0.5;
}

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
