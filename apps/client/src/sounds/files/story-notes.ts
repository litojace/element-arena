/** The notes every chapter shares (story/comic/cues/notes.ts plays them;
 * the Keeper's note rings at the Plaza's fountain too, plaza/notes/). */
import type { SoundFile } from "./sound-file";
import keeperNoteUrl from "../story-keeper-note.m4a";
import mmUrl from "../story-mm.m4a";

export const STORY_NOTE_SOUNDS = {
  "story-keeper-note": { url: keeperNoteUrl, gain: 0.112 },
  "story-mm": { url: mmUrl, gain: 0.013 },
} satisfies Record<string, SoundFile>;
