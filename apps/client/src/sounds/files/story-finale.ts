/** The finale's sounds: the seven notes held, and the eighth (scripts/sounds/cut-last-note.py). */
import type { SoundFile } from "./sound-file";
import eighthNoteUrl from "../story-eighth-note.m4a";
import sevenHeldUrl from "../story-seven-held.m4a";

export const STORY_FINALE_SOUNDS = {
  "story-eighth-note": { url: eighthNoteUrl, gain: 0.335 },
  "story-seven-held": {
    url: sevenHeldUrl,
    gain: 0.18,
    loop: { from: 1, to: 7 },
  },
} satisfies Record<string, SoundFile>;
