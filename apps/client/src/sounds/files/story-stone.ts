/**
 * Terradon's stone coming off it, chapter 1's opening
 * (story/comic/cues/stone.ts says which cue plays which): several of each,
 * as it has many pebbles, cracks and pieces.
 */
import type { SoundFile } from "./sound-file";
import pebble1Url from "../story-stone-pebble-1.m4a";
import pebble2Url from "../story-stone-pebble-2.m4a";
import pebble3Url from "../story-stone-pebble-3.m4a";
import crack1Url from "../story-stone-crack-1.m4a";
import crack2Url from "../story-stone-crack-2.m4a";
import crack3Url from "../story-stone-crack-3.m4a";
import loose1Url from "../story-stone-loose-1.m4a";
import loose2Url from "../story-stone-loose-2.m4a";
import loose3Url from "../story-stone-loose-3.m4a";
import knock1Url from "../story-stone-knock-1.m4a";
import knock2Url from "../story-stone-knock-2.m4a";
import knock3Url from "../story-stone-knock-3.m4a";
import dustUrl from "../story-stone-dust.m4a";

export const STORY_STONE_SOUNDS = {
  "story-stone-pebble-1": { url: pebble1Url, gain: 0.09 },
  "story-stone-pebble-2": { url: pebble2Url, gain: 0.2 },
  "story-stone-pebble-3": { url: pebble3Url, gain: 0.305 },
  "story-stone-crack-1": { url: crack1Url, gain: 0.299 },
  "story-stone-crack-2": { url: crack2Url, gain: 0.275 },
  "story-stone-crack-3": { url: crack3Url, gain: 0.182 },
  "story-stone-loose-1": { url: loose1Url, gain: 0.086 },
  "story-stone-loose-2": { url: loose2Url, gain: 0.062 },
  "story-stone-loose-3": { url: loose3Url, gain: 0.075 },
  "story-stone-knock-1": { url: knock1Url, gain: 0.204 },
  "story-stone-knock-2": { url: knock2Url, gain: 0.119 },
  "story-stone-knock-3": { url: knock3Url, gain: 0.092 },
  "story-stone-dust": { url: dustUrl, gain: 0.045 },
} satisfies Record<string, SoundFile>;
