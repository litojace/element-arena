/**
 * Which of a cue's recordings plays next: one by chance, never the one just
 * heard, so a walk's steps and a wood's birds don't repeat like a machine.
 */
import type { SoundId } from "../../../sounds/sound-files";
import { COMIC_CUES, type ComicCue } from ".";

/** Every recording a cue may play. */
export function cueRecordings(cue: ComicCue): SoundId[] {
  const { recording, takes = [] } = COMIC_CUES[cue];
  return [recording, ...takes];
}

export class CueTakes {
  private last = new Map<ComicCue, SoundId>();
  constructor(private readonly random: () => number = Math.random) {}

  next(cue: ComicCue): SoundId {
    const all = cueRecordings(cue);
    const others = all.filter((id) => id !== this.last.get(cue));
    const from = others.length ? others : all;
    const take = from[Math.floor(this.random() * from.length)];
    this.last.set(cue, take);
    return take;
  }
}
