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

/** Room kept between the break's words and your fighter or plate (CSS px). */
export const BREAK_GAP = 10;
/** A fighter's art above its position, and its ring below it (world px: the feet's offset and the ring's half-height). */
export const BODY_ABOVE = 72;
export const FEET_BELOW = 40;

/** The break's words, and what the camera knows of your fighter (CSS px). */
export interface BreakLayout {
  /** The break's words' top and bottom (break-banner.ts). */
  words: { top: number; bottom: number };
  /** The bottom of the score badge over the arena's top. */
  hudBottom: number;
  /** From your fighter's feet up to the top of their name plate; undefined: not shown yet. */
  plateAbove: number | undefined;
  /** BODY_ABOVE and FEET_BELOW at the current zoom. */
  bodyAbove: number;
  feetBelow: number;
  /** The arena's height. */
  height: number;
}

/**
 * Once play stops, where your fighter's feet may stand (shares of the
 * screen's height, best first) so neither they nor their name plate touch
 * the break's words (owner, 16 Dec 2026: nothing overlapping): under the
 * words, else above the banner (under the score), each with the plate, then
 * each with the fighter alone (the plate then fades for the break; the
 * words already name the winner), and last above the banner whatever the
 * score covers. The camera takes the first it can reach inside the painted
 * world (follow-camera.ts).
 */
export function breakSpots(o: BreakLayout): number[] {
  const { words, hudBottom, bodyAbove, feetBelow, height } = o;
  if (height <= 0) return [];
  const below = (above: number) => words.bottom + BREAK_GAP + above;
  const fitsBelow = (feet: number) => feet + feetBelow <= height;
  const over = words.top - BREAK_GAP - feetBelow;
  const fitsOver = (above: number) => over - above >= hudBottom + BREAK_GAP;
  const spots: number[] = [];
  const plate = o.plateAbove;
  if (plate !== undefined && fitsBelow(below(plate))) spots.push(below(plate));
  if (plate !== undefined && fitsOver(plate)) spots.push(over);
  if (fitsBelow(below(bodyAbove))) spots.push(below(bodyAbove));
  if (fitsOver(bodyAbove)) spots.push(over);
  // Last: above the banner even if the head reaches under the score, so
  // the words themselves stay clear.
  if (over > 0) spots.push(over);
  return [...new Set(spots)].map((feet) => feet / height);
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
