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
import bubbleTok1Url from "../story-bubble-tok-1.m4a";
import bubbleTok2Url from "../story-bubble-tok-2.m4a";
import bubbleTok3Url from "../story-bubble-tok-3.m4a";

export const STORY_COMIC_SOUNDS = {
  "story-hum": { url: humUrl, gain: 0.0479 },
  "story-sour": { url: sourUrl, gain: 0.0555 },
  "story-breeze": { url: breezeUrl, gain: 0.059 },
  "story-snore": { url: snoreUrl, gain: 0.126 },
  "story-burst": { url: burstUrl, gain: 0.33 },
  "story-patter": { url: patterUrl, gain: 0.082 },
  "story-turn": { url: turnUrl, gain: 0.299 },
  "story-pop": { url: popUrl, gain: 0.401 },
  "story-bubble-tok-1": { url: bubbleTok1Url, gain: 0.127 },
  "story-bubble-tok-2": { url: bubbleTok2Url, gain: 0.132 },
  "story-bubble-tok-3": { url: bubbleTok3Url, gain: 0.129 },
} satisfies Record<string, SoundFile>;
