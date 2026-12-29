/**
 * A story comic's figure changes its face behind a blink: its eyes close on
 * the old face and open on the new one, so no brow or mouth jumps
 * (rig.ts and the comic's guests; fights change theirs at once).
 */
import { faceName, type ToldFace } from "../art/story-faces";

/** How long the eyes take to close on a face, and to open on the next, ms. */
const CLOSE_MS = 70;
const OPEN_MS = 100;
/** A frame this long after the last is a new moment: nothing to change from. */
const GAP_MS = 400;

export interface ShownFace {
  face: ToldFace;
  /** How far open its eyes are, 0 to 1. */
  open: number;
}

export class FaceChange {
  private shown: ToldFace | undefined;
  /** When the blink it changes in began. */
  private since = -Infinity;
  private last = -Infinity;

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
      into = 0;
    }
    if (into < CLOSE_MS) return { face: this.shown, open: 1 - into / CLOSE_MS };
    this.shown = wanted;
    return { face: wanted, open: Math.min(1, (into - CLOSE_MS) / OPEN_MS) };
  }
}
