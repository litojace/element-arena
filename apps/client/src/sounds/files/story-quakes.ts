/**
 * The ground shaking, in three sizes (story/comic/cues/quakes.ts says which
 * plays where).
 */
import type { SoundFile } from "./sound-file";
import farUrl from "../story-quake-far.m4a";
import quakeUrl from "../story-quake.m4a";
import bigUrl from "../story-quake-big.m4a";

export const STORY_QUAKE_SOUNDS = {
  "story-quake-far": { url: farUrl, gain: 0.056 },
  "story-quake": { url: quakeUrl, gain: 0.068 },
  "story-quake-big": { url: bigUrl, gain: 0.101 },
} satisfies Record<string, SoundFile>;
