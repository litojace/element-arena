/**
 * What the story's entrances sound like (skins/entrance-sounds.ts):
 * scripts/sounds/make-octave-entrance.py makes the Octave's.
 */
import type { SoundFile } from "./sound-file";
import octaveEntranceUrl from "../story-octave-entrance.m4a";

export const STORY_ENTRANCE_SOUNDS = {
  "story-octave-entrance": { url: octaveEntranceUrl, gain: 0.343 },
} satisfies Record<string, SoundFile>;
