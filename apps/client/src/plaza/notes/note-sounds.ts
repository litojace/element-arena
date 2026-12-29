/**
 * How a Keeper's note sounds (docs/keeper-notes.md, "The sound"): the note
 * the Keeper gives back in the story's comics (their cue `keeperNote`), at
 * its own pitch, softer the farther you stand from the fountain.
 */
import {
  keeperNote,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { smoothstep } from "../../animation/fade-curves";
import type { AudioManager } from "../../audio";
import { comicCall } from "../../story/comic/comic-sounds";
import { COMIC_CUES } from "../../story/comic/cues";

export type NotesAudio = Pick<
  AudioManager,
  "sfx" | "holdMusic" | "prepareSounds"
>;

const { recording } = COMIC_CUES.keeperNote;

/** The recording all eight play, asked for as the Plaza opens: until it is
 * in, its recipe plays. */
export const prepareNotes = (audio: NotesAudio) =>
  audio.prepareSounds([recording]);

/** Of its level in a comic, where nothing plays over it: here it rings over
 * the Plaza's song, as loud as in the clip the owner approved (22 Dec). */
const OVER_THE_SONG = 2.5;

/** From here on (px from the fountain) a note fades, and is gone by there. */
const FADES = { from: 400, gone: 1300 };
export const heardAt = (distance: number) =>
  1 - smoothstep(FADES.from, FADES.gone, distance);

export function playNote(audio: NotesAudio, id: KeeperNoteId, volume: number) {
  if (volume < 0.02) return;
  const semitones = keeperNote(id).semitone;
  audio.sfx(
    {
      ...comicCall("keeperNote", OVER_THE_SONG * volume, { semitones }),
      // Each note rings on its own: two at once both sound.
      key: `note:${id}`,
      gap: 0.05,
    },
    recording,
  );
}
