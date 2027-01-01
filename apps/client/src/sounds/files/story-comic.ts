/**
 * The story comic's sounds (story/comic/cues/ says which cue plays which).
 */
import type { SoundFile } from "./sound-file";
import humUrl from "../story-hum.m4a";
import sourUrl from "../story-sour.m4a";
import breezeUrl from "../story-breeze.m4a";
import snoreUrl from "../story-snore.m4a";
import burstUrl from "../story-burst.m4a";
import patterUrl from "../story-patter.m4a";
import turnUrl from "../story-turn.m4a";
import popUrl from "../story-pop.m4a";
import bubblePopUrl from "../story-bubble-pop.m4a";

export const STORY_COMIC_SOUNDS = {
  "story-hum": { url: humUrl, gain: 0.063 },
  "story-sour": { url: sourUrl, gain: 0.061 },
  "story-breeze": { url: breezeUrl, gain: 0.059 },
  "story-snore": { url: snoreUrl, gain: 0.126 },
  "story-burst": { url: burstUrl, gain: 0.33 },
  "story-patter": { url: patterUrl, gain: 0.082 },
  "story-turn": { url: turnUrl, gain: 0.299 },
  "story-pop": { url: popUrl, gain: 0.401 },
  "story-bubble-pop": { url: bubblePopUrl, gain: 0.108 },
} satisfies Record<string, SoundFile>;
