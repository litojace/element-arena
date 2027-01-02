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
import popUrl from "../story-pop.m4a";
import bubblePop1Url from "../story-bubble-pop-1.m4a";
import bubblePop2Url from "../story-bubble-pop-2.m4a";
import bubblePop3Url from "../story-bubble-pop-3.m4a";

export const STORY_COMIC_SOUNDS = {
  "story-hum": { url: humUrl, gain: 0.0479 },
  "story-sour": { url: sourUrl, gain: 0.0555 },
  "story-breeze": { url: breezeUrl, gain: 0.059 },
  "story-snore": { url: snoreUrl, gain: 0.126 },
  "story-burst": { url: burstUrl, gain: 0.33 },
  "story-patter": { url: patterUrl, gain: 0.082 },
  "story-pop": { url: popUrl, gain: 0.401 },
  "story-bubble-pop-1": { url: bubblePop1Url, gain: 0.0944 },
  "story-bubble-pop-2": { url: bubblePop2Url, gain: 0.0955 },
  "story-bubble-pop-3": { url: bubblePop3Url, gain: 0.1122 },
} satisfies Record<string, SoundFile>;
