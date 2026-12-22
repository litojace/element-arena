/**
 * The knockout finishes (knockout-sounds.ts says how each plays).
 */
import type { SoundFile } from "./sound-file";
import boulderUrl from "../story-finish-boulder.m4a";
import bubbleUrl from "../story-finish-bubble.m4a";
import popUrl from "../story-finish-pop.m4a";

export const KNOCKOUT_SOUNDS = {
  "story-finish-boulder": { url: boulderUrl, gain: 0.692 },
  "story-finish-bubble": { url: bubbleUrl, gain: 0.248 },
  "story-finish-pop": { url: popUrl, gain: 0.295 },
} satisfies Record<string, SoundFile>;
