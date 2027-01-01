/**
 * Fawnfare's voice: one performance a place, from chapter 2's dark page to
 * the finale's last (scripts/sounds/voices/fawnfare.py, made by
 * cut-story-voices.py; story/comic/cues/fawnfare.ts plays them).
 */
import type { SoundFile } from "./sound-file";
import startsUrl from "../story-fawn-starts.m4a";
import startsAgainUrl from "../story-fawn-starts-again.m4a";
import missesUrl from "../story-fawn-misses.m4a";
import closerUrl from "../story-fawn-closer.m4a";
import gotItUrl from "../story-fawn-got-it.m4a";
import pleasedUrl from "../story-fawn-pleased.m4a";
import pleased2Url from "../story-fawn-pleased-2.m4a";
import breaksOffUrl from "../story-fawn-breaks-off.m4a";
import behindTheNestUrl from "../story-fawn-behind-the-nest.m4a";
import hidesUrl from "../story-fawn-hides.m4a";
import checksUrl from "../story-fawn-checks.m4a";
import checksAgainUrl from "../story-fawn-checks-again.m4a";
import inTheWallUrl from "../story-fawn-in-the-wall.m4a";
import inTheRailUrl from "../story-fawn-in-the-rail.m4a";
import cutOffUrl from "../story-fawn-cut-off.m4a";
import hearsThemUrl from "../story-fawn-hears-them.m4a";
import stopsItselfUrl from "../story-fawn-stops-itself.m4a";
import cantHelpItUrl from "../story-fawn-cant-help-it.m4a";
import slipsOutUrl from "../story-fawn-slips-out.m4a";
import hicUrl from "../story-fawn-hic.m4a";
import hic2Url from "../story-fawn-hic-2.m4a";
import asksUrl from "../story-fawn-asks.m4a";
import toItselfUrl from "../story-fawn-to-itself.m4a";
import lovesItUrl from "../story-fawn-loves-it.m4a";
import sitsUrl from "../story-fawn-sits.m4a";
import sits2Url from "../story-fawn-sits-2.m4a";
import tipsItsHeadUrl from "../story-fawn-tips-its-head.m4a";
import triesDoUrl from "../story-fawn-tries-do.m4a";
import triesReUrl from "../story-fawn-tries-re.m4a";
import triesMiUrl from "../story-fawn-tries-mi.m4a";
import triesFaUrl from "../story-fawn-tries-fa.m4a";
import triesSolUrl from "../story-fawn-tries-sol.m4a";
import triesLaUrl from "../story-fawn-tries-la.m4a";
import triesTiUrl from "../story-fawn-tries-ti.m4a";

export const STORY_FAWNFARE_SOUNDS = {
  "story-fawn-starts": { url: startsUrl, gain: 0.0202 },
  "story-fawn-starts-again": { url: startsAgainUrl, gain: 0.0216 },
  "story-fawn-misses": { url: missesUrl, gain: 0.0214 },
  "story-fawn-closer": { url: closerUrl, gain: 0.0214 },
  "story-fawn-got-it": { url: gotItUrl, gain: 0.0129 },
  "story-fawn-pleased": { url: pleasedUrl, gain: 0.0214 },
  "story-fawn-pleased-2": { url: pleased2Url, gain: 0.0195 },
  "story-fawn-breaks-off": { url: breaksOffUrl, gain: 0.0197 },
  "story-fawn-behind-the-nest": { url: behindTheNestUrl, gain: 0.0195 },
  "story-fawn-hides": { url: hidesUrl, gain: 0.0202 },
  "story-fawn-checks": { url: checksUrl, gain: 0.0214 },
  "story-fawn-checks-again": { url: checksAgainUrl, gain: 0.0226 },
  "story-fawn-in-the-wall": { url: inTheWallUrl, gain: 0.0158 },
  "story-fawn-in-the-rail": { url: inTheRailUrl, gain: 0.0195 },
  "story-fawn-cut-off": { url: cutOffUrl, gain: 0.0219 },
  "story-fawn-hears-them": { url: hearsThemUrl, gain: 0.0197 },
  "story-fawn-stops-itself": { url: stopsItselfUrl, gain: 0.0207 },
  "story-fawn-cant-help-it": { url: cantHelpItUrl, gain: 0.0204 },
  "story-fawn-slips-out": { url: slipsOutUrl, gain: 0.0219 },
  "story-fawn-hic": { url: hicUrl, gain: 0.0166 },
  "story-fawn-hic-2": { url: hic2Url, gain: 0.0172 },
  "story-fawn-asks": { url: asksUrl, gain: 0.0207 },
  "story-fawn-to-itself": { url: toItselfUrl, gain: 0.02 },
  "story-fawn-loves-it": { url: lovesItUrl, gain: 0.0211 },
  "story-fawn-sits": { url: sitsUrl, gain: 0.0822 },
  "story-fawn-sits-2": { url: sits2Url, gain: 0.0871 },
  "story-fawn-tips-its-head": { url: tipsItsHeadUrl, gain: 0.0204 },
  "story-fawn-tries-do": { url: triesDoUrl, gain: 0.0841 },
  "story-fawn-tries-re": { url: triesReUrl, gain: 0.0851 },
  "story-fawn-tries-mi": { url: triesMiUrl, gain: 0.0776 },
  "story-fawn-tries-fa": { url: triesFaUrl, gain: 0.0767 },
  "story-fawn-tries-sol": { url: triesSolUrl, gain: 0.0684 },
  "story-fawn-tries-la": { url: triesLaUrl, gain: 0.055 },
  "story-fawn-tries-ti": { url: triesTiUrl, gain: 0.0519 },
} satisfies Record<string, SoundFile>;
