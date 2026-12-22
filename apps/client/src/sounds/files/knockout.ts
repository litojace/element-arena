/**
 * The knockout finishes (knockout-sounds.ts says how each plays).
 */
import type { SoundFile } from "./sound-file";
import boulderUrl from "../story-finish-boulder.m4a";
import bubbleUrl from "../story-finish-bubble.m4a";
import popUrl from "../story-finish-pop.m4a";
import splatUrl from "../story-finish-splat.m4a";
import mewUrl from "../story-finish-mew.m4a";
import curtainUrl from "../story-finish-curtain.m4a";
import rosesUrl from "../story-finish-roses.m4a";
import blowUrl from "../story-finish-blow.m4a";
import snoreUrl from "../story-finish-snore.m4a";
import zapUrl from "../story-finish-zap.m4a";

export const KNOCKOUT_SOUNDS = {
  "story-finish-boulder": { url: boulderUrl, gain: 0.692 },
  "story-finish-bubble": { url: bubbleUrl, gain: 0.248 },
  "story-finish-pop": { url: popUrl, gain: 0.295 },
  "story-finish-splat": { url: splatUrl, gain: 0.977 },
  "story-finish-mew": { url: mewUrl, gain: 0.153 },
  "story-finish-curtain": { url: curtainUrl, gain: 0.351 },
  "story-finish-roses": { url: rosesUrl, gain: 0.282 },
  "story-finish-blow": { url: blowUrl, gain: 0.263 },
  "story-finish-snore": { url: snoreUrl, gain: 0.269 },
  "story-finish-zap": { url: zapUrl, gain: 0.733 },
} satisfies Record<string, SoundFile>;
