/**
 * The clean note each Keeper gives back at its chapter's end: a struck bar,
 * and the Keeper's own voice holding the note under it (the owner's "Nốt
 * mới", 1 Jan; scripts/sounds/voices/keepers.py). Each is made at its own
 * pitch, so a panel gives no `semitones`.
 *
 * The Plaza's fountain and the newcomer's SOL keep `keeperNote` (notes.ts):
 * nobody in particular sings there.
 */
import type { SoundId } from "../../../sounds/sound-files";
import { keeperNoteRecipe } from "./notes";
import type { CueSpec } from "./cue";

const gives = (recording: SoundId, hz: number): CueSpec => ({
  recording,
  clear: 2500,
  recipe: keeperNoteRecipe(hz),
});

/** In the order the chapters give them back. */
export const KEEPER_CUES = {
  givesDo: gives("story-gives-do", 523.25),
  givesRe: gives("story-gives-re", 587.33),
  givesMi: gives("story-gives-mi", 659.26),
  givesFa: gives("story-gives-fa", 698.46),
  givesSol: gives("story-gives-sol", 783.99),
  givesLa: gives("story-gives-la", 880),
  givesTi: gives("story-gives-ti", 987.77),
  // The player's own, with none of the seven under it: the Plaza's fountain.
  givesHighDo: gives("story-gives-high-do", 1046.5),
} satisfies Record<string, CueSpec>;
