/** Prism Promenade's sounds (story/comic/cues/promenade.ts plays them). */
import type { SoundFile } from "./sound-file";
import breathOutUrl from "../story-breath-out.m4a";
import crowdGaspUrl from "../story-crowd-gasp.m4a";
import flapUrl from "../story-flap.m4a";
import flutterUrl from "../story-flutter.m4a";
import frogUrl from "../story-frog.m4a";
import glassChimeUrl from "../story-glass-chime.m4a";
import glassRiseUrl from "../story-glass-rise.m4a";
import glassTinkUrl from "../story-glass-tink.m4a";
import polishUrl from "../story-polish.m4a";
import scuffleUrl from "../story-scuffle.m4a";
import shellHumUrl from "../story-shell-hum.m4a";
import shellScrapeUrl from "../story-shell-scrape.m4a";
import shimmerUrl from "../story-shimmer.m4a";
import shuttersUrl from "../story-shutters.m4a";
import sighUrl from "../story-sigh.m4a";
import sizzleUrl from "../story-sizzle.m4a";
import squeakUrl from "../story-squeak.m4a";
import stepsAwayUrl from "../story-steps-away.m4a";

export const STORY_PROMENADE_SOUNDS = {
  "story-breath-out": { url: breathOutUrl, gain: 0.049 },
  "story-crowd-gasp": { url: crowdGaspUrl, gain: 0.095 },
  "story-flap": { url: flapUrl, gain: 0.05 },
  "story-flutter": { url: flutterUrl, gain: 0.033 },
  "story-frog": { url: frogUrl, gain: 0.027 },
  "story-glass-chime": { url: glassChimeUrl, gain: 0.072 },
  "story-glass-rise": { url: glassRiseUrl, gain: 0.075 },
  "story-glass-tink": { url: glassTinkUrl, gain: 0.037 },
  "story-polish": { url: polishUrl, gain: 0.043 },
  "story-scuffle": { url: scuffleUrl, gain: 0.046 },
  "story-shell-hum": { url: shellHumUrl, gain: 0.031 },
  "story-shell-scrape": { url: shellScrapeUrl, gain: 0.038 },
  "story-shimmer": { url: shimmerUrl, gain: 0.029 },
  "story-shutters": { url: shuttersUrl, gain: 0.116 },
  "story-sigh": { url: sighUrl, gain: 0.022 },
  "story-sizzle": { url: sizzleUrl, gain: 0.05 },
  "story-squeak": { url: squeakUrl, gain: 0.039 },
  "story-steps-away": { url: stepsAwayUrl, gain: 0.044 },
} satisfies Record<string, SoundFile>;
