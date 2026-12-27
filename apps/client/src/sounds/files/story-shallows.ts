/** Pearlwater Shallows' sounds (story/comic/cues/shallows.ts plays them). */
import type { SoundFile } from "./sound-file";
import blipUrl from "../story-blip.m4a";
import cheerUrl from "../story-cheer.m4a";
import chimeUrl from "../story-chime.m4a";
import corkUrl from "../story-cork.m4a";
import corkPopUrl from "../story-cork-pop.m4a";
import creakUrl from "../story-creak.m4a";
import dripUrl from "../story-drip.m4a";
import fanfareUrl from "../story-fanfare.m4a";
import glassDripUrl from "../story-glass-drip.m4a";
import greatSplashUrl from "../story-great-splash.m4a";
import gullUrl from "../story-gull.m4a";
import iceCrackUrl from "../story-ice-crack.m4a";
import iceSettleUrl from "../story-ice-settle.m4a";
import lapUrl from "../story-lap.m4a";
import longBubbleUrl from "../story-long-bubble.m4a";
import reedsUrl from "../story-reeds.m4a";
import slideUrl from "../story-slide.m4a";
import splashUrl from "../story-splash.m4a";
import teaBellUrl from "../story-tea-bell.m4a";
import trickleUrl from "../story-trickle.m4a";
import waveUrl from "../story-wave.m4a";
import wetStepsUrl from "../story-wet-steps.m4a";
import wobbleUrl from "../story-wobble.m4a";

export const STORY_SHALLOWS_SOUNDS = {
  "story-blip": { url: blipUrl, gain: 0.076 },
  "story-cheer": { url: cheerUrl, gain: 0.041 },
  "story-chime": { url: chimeUrl, gain: 0.066 },
  "story-cork": { url: corkUrl, gain: 0.076 },
  "story-cork-pop": { url: corkPopUrl, gain: 0.065 },
  "story-creak": { url: creakUrl, gain: 0.086 },
  "story-drip": { url: dripUrl, gain: 0.054 },
  "story-fanfare": { url: fanfareUrl, gain: 0.062 },
  "story-glass-drip": { url: glassDripUrl, gain: 0.068 },
  "story-great-splash": { url: greatSplashUrl, gain: 0.172 },
  "story-gull": { url: gullUrl, gain: 0.044 },
  "story-ice-crack": { url: iceCrackUrl, gain: 0.111 },
  "story-ice-settle": { url: iceSettleUrl, gain: 0.035 },
  "story-lap": { url: lapUrl, gain: 0.062 },
  "story-long-bubble": { url: longBubbleUrl, gain: 0.045 },
  "story-reeds": { url: reedsUrl, gain: 0.085 },
  "story-slide": { url: slideUrl, gain: 0.062 },
  "story-splash": { url: splashUrl, gain: 0.184 },
  "story-tea-bell": { url: teaBellUrl, gain: 0.114 },
  "story-trickle": { url: trickleUrl, gain: 0.03 },
  "story-wave": { url: waveUrl, gain: 0.074 },
  "story-wet-steps": { url: wetStepsUrl, gain: 0.065 },
  "story-wobble": { url: wobbleUrl, gain: 0.036 },
} satisfies Record<string, SoundFile>;
