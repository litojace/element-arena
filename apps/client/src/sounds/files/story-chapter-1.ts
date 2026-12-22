/**
 * Chapter 1's later panels' sounds (story/comic/cues/chapter-1.ts says
 * which cue plays which).
 */
import type { SoundFile } from "./sound-file";
import rumbleUrl from "../story-rumble.m4a";
import humTrueUrl from "../story-hum-true.m4a";
import whistleUrl from "../story-whistle.m4a";
import chimeUrl from "../story-crystal-chime.m4a";
import snortUrl from "../story-snort.m4a";
import settleUrl from "../story-settle.m4a";
import pebblesUrl from "../story-pebbles.m4a";
import bonkUrl from "../story-bonk.m4a";
import doUrl from "../story-do.m4a";
import waterUrl from "../story-water.m4a";
import bubbleUrl from "../story-bubble.m4a";

export const STORY_CHAPTER_1_SOUNDS = {
  "story-rumble": { url: rumbleUrl, gain: 0.056 },
  "story-hum-true": { url: humTrueUrl, gain: 0.083 },
  "story-whistle": { url: whistleUrl, gain: 0.042 },
  "story-crystal-chime": { url: chimeUrl, gain: 0.043 },
  "story-snort": { url: snortUrl, gain: 0.127 },
  "story-settle": { url: settleUrl, gain: 0.062 },
  "story-pebbles": { url: pebblesUrl, gain: 0.119 },
  "story-bonk": { url: bonkUrl, gain: 0.367 },
  "story-do": { url: doUrl, gain: 0.112 },
  "story-water": { url: waterUrl, gain: 0.085 },
  "story-bubble": { url: bubbleUrl, gain: 0.054 },
} satisfies Record<string, SoundFile>;
