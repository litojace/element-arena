/**
 * The beds under the story's comics (story/comic/soundscapes/places.ts says
 * which place has which): long, mono, looping (sounds/sound-beds.ts plays
 * them; scripts/sounds/cut-story-beds.py cut them and says where each
 * loops). Nothing goes on above 3 kHz, and only the crickets are animals. Their
 * gains put each at the bed's level behind a page:
 * docs/audio/story-soundscapes.md, "Levels".
 */
import type { BedFile } from "./sound-file";
import surfUrl from "../story-bed-surf.m4a";
import lapUrl from "../story-bed-lap.m4a";
import leavesUrl from "../story-bed-leaves.m4a";
import rainUrl from "../story-bed-rain.m4a";
import windUrl from "../story-bed-wind.m4a";
import hearthUrl from "../story-bed-hearth.m4a";
import crowdUrl from "../story-bed-crowd.m4a";
import cricketsUrl from "../story-bed-crickets.m4a";

/**
 * `seconds` of a file, from where its two ends meet without a click: the cut
 * script finds it in the 0.25 s of the loop a file holds again at each end.
 */
const loop = (seconds: number, from: number) => ({
  from,
  to: from + seconds,
});

export const STORY_BED_SOUNDS = {
  // Waves rolling in and drawing back.
  "story-bed-surf": { url: surfUrl, gain: 0.4, loop: loop(28, 0.4174) },
  // Small water close by, against stone.
  "story-bed-lap": { url: lapUrl, gain: 0.4, loop: loop(24, 0.0971) },
  // Wind in a wood's leaves.
  "story-bed-leaves": { url: leavesUrl, gain: 0.4, loop: loop(24, 0.2339) },
  // Steady rain.
  "story-bed-rain": { url: rainUrl, gain: 0.4, loop: loop(24, 0.3935) },
  // Wind over open stone.
  "story-bed-wind": { url: windUrl, gain: 0.4, loop: loop(28, 0.1581) },
  // A hearth, crackling.
  "story-bed-hearth": { url: hearthUrl, gain: 0.4, loop: loop(24, 0.3913) },
  // A crowd, a way off.
  "story-bed-crowd": { url: crowdUrl, gain: 0.4, loop: loop(22, 0.154) },
  // Crickets late at night: three or four chirps, then seconds of nothing.
  "story-bed-crickets": {
    url: cricketsUrl,
    gain: 0.4,
    loop: loop(28, 0.0625),
  },
} satisfies Record<string, BedFile>;
