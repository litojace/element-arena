/**
 * How a Keeper's note sounds (docs/keeper-notes.md, "The sound"): the game's
 * own struck bars, C5 to C6 (scripts/sounds/make-keeper-notes.py), softer
 * the farther you stand from the fountain.
 */
import {
  keeperNote,
  NOTE_IDS,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { smoothstep } from "../../animation/fade-curves";
import type { AudioManager } from "../../audio";
import type { SoundCall } from "../../battle-sounds";
import { keeperNoteRecipe } from "../../sfx-recipes";

export type NotesAudio = Pick<
  AudioManager,
  "sfx" | "holdMusic" | "prepareSounds"
>;

/** Their recordings, asked for as the Plaza opens: until one is in, its
 * recipe plays. */
export const prepareNotes = (audio: NotesAudio) =>
  audio.prepareSounds(NOTE_IDS.map((id) => `story-note-${id}` as const));

/** From here on (px from the fountain) a note fades, and is gone by there. */
const FADES = { from: 400, gone: 1300 };
export const heardAt = (distance: number) =>
  1 - smoothstep(FADES.from, FADES.gone, distance);

export function playNote(audio: NotesAudio, id: KeeperNoteId, volume: number) {
  if (volume < 0.02) return;
  const call: SoundCall = {
    recipe: keeperNoteRecipe(keeperNote(id).semitone),
    key: `note:${id}`,
    gap: 0.05,
    volume,
    pan: 0,
    priority: 2,
    // A scale stays in tune.
    vary: false,
  };
  audio.sfx(call, `story-note-${id}`);
}
