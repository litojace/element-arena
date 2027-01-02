/**
 * How a Keeper's note sounds (docs/keeper-notes.md, "The sound"): the note
 * the Keeper gives back in the story's comics (their cue `keeperNote`), at
 * its own pitch, softer the farther you stand from the fountain.
 */
import type { KeeperNoteId } from "../../../../../packages/shared/src/keeper-notes";
import { smoothstep } from "../../animation/fade-curves";
import type { AudioManager } from "../../audio";
import { comicCall } from "../../story/comic/comic-sounds";
import { COMIC_CUES, type ComicCue } from "../../story/comic/cues";

export type NotesAudio = Pick<
  AudioManager,
  "sfx" | "holdMusic" | "prepareSounds"
>;

/**
 * Each note as its Keeper gives it back in the story, in the Keeper's voice;
 * the eighth in yours. `over`: of its level in a comic, where nothing plays
 * over it. Here it rings over the Plaza's song, and all eight keys are as loud
 * as each other on a phone.
 */
const NOTES: Record<KeeperNoteId, { cue: ComicCue; over: number }> = {
  do: { cue: "givesDo", over: 2.37 },
  re: { cue: "givesRe", over: 2.24 },
  mi: { cue: "givesMi", over: 2.14 },
  fa: { cue: "givesFa", over: 2.09 },
  sol: { cue: "givesSol", over: 2.0 },
  la: { cue: "givesLa", over: 1.93 },
  ti: { cue: "givesTi", over: 1.88 },
  "high-do": { cue: "givesHighDo", over: 1.88 },
};

/** The eight recordings, asked for as the Plaza opens: until they are in,
 * their recipes play. */
export const prepareNotes = (audio: NotesAudio) =>
  audio.prepareSounds(
    Object.values(NOTES).map(({ cue }) => COMIC_CUES[cue].recording),
  );

/** From here on (px from the fountain) a note fades, and is gone by there. */
const FADES = { from: 400, gone: 1300 };
export const heardAt = (distance: number) =>
  1 - smoothstep(FADES.from, FADES.gone, distance);

export function playNote(audio: NotesAudio, id: KeeperNoteId, volume: number) {
  if (volume < 0.02) return;
  const { cue, over } = NOTES[id];
  audio.sfx(
    {
      ...comicCall(cue, over * volume),
      // Each note rings on its own: two at once both sound.
      key: `note:${id}`,
      gap: 0.05,
    },
    COMIC_CUES[cue].recording,
  );
}
