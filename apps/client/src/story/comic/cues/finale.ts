/**
 * The finale's own cues, played with sounds the chapters already have until
 * the owner has heard the finale's own recordings (docs/story-finale.md,
 * "The sounds the owner hasn't heard").
 *
 * `eighthNote` is the player's: the Keepers' note, a DO above theirs, as loud
 * as the Plaza's fountain plays it. `heldDo` to `heldTi` are the Keepers'
 * notes one by one and `sevenHeld` the last of them; none has loop points, so
 * the rooms strike them and hold nothing (audio.ts `hold`). `fawnHum` is
 * Fawnfare trying each: the small hum of the chapters' dark pages.
 */
import type { CueSpec } from "./cue";
import { HUM_IN_THE_DARK, KEEPER_NOTES, NOTE_CUES } from "./notes";

const struck = (semitones: number): CueSpec => ({
  ...NOTE_CUES.keeperNote,
  semitones,
});

export const FINALE_CUES = {
  // One press, one note.
  eighthNote: { ...struck(12), gap: 1, volume: 2.5 },
  sevenHeld: struck(KEEPER_NOTES.ti),
  heldDo: struck(KEEPER_NOTES.do),
  heldRe: struck(KEEPER_NOTES.re),
  heldMi: struck(KEEPER_NOTES.mi),
  heldFa: struck(KEEPER_NOTES.fa),
  heldSol: struck(KEEPER_NOTES.sol),
  heldLa: struck(KEEPER_NOTES.la),
  heldTi: struck(KEEPER_NOTES.ti),
  fawnHum: { ...NOTE_CUES.mm, semitones: 2, volume: HUM_IN_THE_DARK },
} satisfies Record<string, CueSpec>;
