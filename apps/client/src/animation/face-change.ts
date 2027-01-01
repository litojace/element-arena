/**
 * A story comic's figure changes its face behind a blink: its eyes close on
 * the old face and open on the new one, so no brow or mouth jumps
 * (rig.ts and the comic's guests; fights change theirs at once).
 */
import { faceName, type ToldFace } from "../art/story-faces";
import { LID_DOWN } from "./closed-lids";

/** How long the eyes take to close on a face, and to open on the next, ms. */
export const CLOSE_MS = 70;
export const OPEN_MS = 100;
/** A frame this long after the last is a new moment: nothing to change from. */
const GAP_MS = 400;

/** Faces whose eyes are drawn shut. They stand in for the lid on their way in
 *  and out, which is a laugh's own arc turned over and would flip it. */
const DRAWN_SHUT: ReadonlySet<ToldFace["mood"]> = new Set(["happy", "hurt"]);

export interface ShownFace {
  face: ToldFace;
  /** How far open its eyes are, 0 to 1. */
  open: number;
}

export class FaceChange {
  private shown: ToldFace | undefined;
  /** The face it changes from. */
  private before: ToldFace | undefined;
  /** When the blink it changes in began. */
  private since = -Infinity;
  private last = -Infinity;

  /** It has its back to us: its face as it comes round is no change. */
  unseen() {
    this.shown = undefined;
  }

  /** The face shown at `now` by a figure that should have the face `wanted`. */
  at(wanted: ToldFace, now: number): ShownFace {
    const apart = now < this.last || now - this.last > GAP_MS;
    this.last = now;
    if (!this.shown || apart) {
      this.shown = wanted;
      this.since = -Infinity;
    }
    const changes = faceName(wanted) !== faceName(this.shown);
    let into = now - this.since;
    if (changes && into >= CLOSE_MS + OPEN_MS) {
      this.since = now;
      this.before = this.shown;
      into = 0;
    }
    const closes = into < CLOSE_MS,
      open = closes
        ? 1 - into / CLOSE_MS
        : Math.min(1, (into - CLOSE_MS) / OPEN_MS);
    if (!closes) this.shown = wanted;
    const shut =
      open < LID_DOWN &&
      [wanted, this.before].find((face) => face && DRAWN_SHUT.has(face.mood));
    const face = shut || this.shown;
    return { face, open: DRAWN_SHUT.has(face.mood) ? 1 : open };
  }
}
