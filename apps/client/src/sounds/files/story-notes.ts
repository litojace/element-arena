/** The notes every chapter shares (story/comic/cues/notes.ts plays them;
 * the Keeper's note rings at the Plaza's fountain too, plaza/notes/). */
import type { SoundFile } from "./sound-file";
import keeperNoteUrl from "../story-keeper-note.m4a";
import sprout1Url from "../story-sprout-1.m4a";
import sprout2Url from "../story-sprout-2.m4a";
import sprout3Url from "../story-sprout-3.m4a";

export const STORY_NOTE_SOUNDS = {
  "story-keeper-note": { url: keeperNoteUrl, gain: 0.112 },
  "story-sprout-1": { url: sprout1Url, gain: 0.0129 },
  "story-sprout-2": { url: sprout2Url, gain: 0.0132 },
  "story-sprout-3": { url: sprout3Url, gain: 0.0115 },
} satisfies Record<string, SoundFile>;
