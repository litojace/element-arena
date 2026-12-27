import type { SoundPart, SoundSheet } from "../skill-audio/kit";
import { PITCH_SHEET } from "../sounds/game/pitch";

/** What Orb Ball sounds like. Nothing else: no crowd, no whistle, no bed. */
export type PitchSoundId =
  "kick-light" | "kick-hard" | "save" | "post" | "goal";

const some = (name: string, n: number) =>
  Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);

/** Each as loud as it gets: yours, beside you (pitch-audio.ts lowers it). */
export const PITCH_SOUNDS: {
  sheet: SoundSheet;
  parts: Record<PitchSoundId, SoundPart>;
} = {
  sheet: PITCH_SHEET,
  parts: {
    // The ball at your feet: often, so hardly more than your own steps.
    "kick-light": { clips: some("kick-light", 3), db: -25 },
    "kick-hard": { clips: some("kick-hard", 3), db: -20.5 },
    save: { clips: some("save", 2), db: -19 },
    post: { clips: some("post", 2), db: -19 },
    goal: { clips: ["goal"], db: -16 },
  },
};
