/**
 * The recordings a floor game can play, by what its snapshot tells, for its
 * loading screen to have them decoded (battle-music.ts, matchSounds): none
 * loads in the fight.
 */
import type { Snapshot } from "@arena/shared";
import type { SoundId } from "../../sounds/sound-files";
import { LAST_NOTE_SOUNDS } from "../finale/last-note";
import { OCTAVE_SOUNDS } from "../octave/octave-sounds";

export function floorSounds({ story }: Snapshot): readonly SoundId[] {
  if (story?.octave) return [...OCTAVE_SOUNDS, ...LAST_NOTE_SOUNDS];
  return story?.tussle ? LAST_NOTE_SOUNDS : [];
}
