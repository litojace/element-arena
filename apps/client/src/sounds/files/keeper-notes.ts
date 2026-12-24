/**
 * The Keepers' notes at the Plaza's fountain (plaza/notes/), C5 to C6.
 */
import type { KeeperNoteId } from "../../../../../packages/shared/src/keeper-notes";
import type { SoundFile } from "./sound-file";
import noteDoUrl from "../story-note-do.m4a";
import noteReUrl from "../story-note-re.m4a";
import noteMiUrl from "../story-note-mi.m4a";
import noteFaUrl from "../story-note-fa.m4a";
import noteSolUrl from "../story-note-sol.m4a";
import noteLaUrl from "../story-note-la.m4a";
import noteTiUrl from "../story-note-ti.m4a";
import noteHighDoUrl from "../story-note-high-do.m4a";

export const KEEPER_NOTE_SOUNDS = {
  "story-note-do": { url: noteDoUrl, gain: 0.279 },
  "story-note-re": { url: noteReUrl, gain: 0.272 },
  "story-note-mi": { url: noteMiUrl, gain: 0.279 },
  "story-note-fa": { url: noteFaUrl, gain: 0.275 },
  "story-note-sol": { url: noteSolUrl, gain: 0.285 },
  "story-note-la": { url: noteLaUrl, gain: 0.282 },
  "story-note-ti": { url: noteTiUrl, gain: 0.339 },
  "story-note-high-do": { url: noteHighDoUrl, gain: 0.288 },
} satisfies Record<`story-note-${KeeperNoteId}`, SoundFile>;
