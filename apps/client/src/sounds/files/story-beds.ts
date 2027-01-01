/**
 * The beds under the story's comics (story/comic/soundscapes/places.ts says
 * which place has which): long, mono, looping (sounds/sound-beds.ts plays
 * them; scripts/sounds/cut-story-beds.py cut them and says where each
 * loops). Each is single moments with quiet between them, and nothing under
 * them; only the crickets are animals. They are cut equally loud at their
 * loudest: docs/audio/story-soundscapes.md, "Levels".
 */
import type { BedFile } from "./sound-file";
import surfUrl from "../story-bed-surf.m4a";
import lapUrl from "../story-bed-lap.m4a";
import trickleUrl from "../story-bed-trickle.m4a";
import dripsUrl from "../story-bed-drips.m4a";
import leavesUrl from "../story-bed-leaves.m4a";
import rainUrl from "../story-bed-rain.m4a";
import windUrl from "../story-bed-wind.m4a";
import stormUrl from "../story-bed-storm.m4a";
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
/** Where a bed may start, from when its moments come in the cut script's
 *  loop (s): a little before each. */
const startsAt = (...moments: number[]) =>
  moments.map((at) => +(at + 0.25 - 0.1).toFixed(2));

export const STORY_BED_SOUNDS = {
  // A wave comes in, hisses over the sand and leaves.
  "story-bed-surf": {
    url: surfUrl,
    gain: 0.4,
    loop: loop(32, 0.0625),
    starts: startsAt(0.6, 8.4, 15.8, 24.2),
  },
  // Small water against stone, one lap at a time.
  "story-bed-lap": {
    url: lapUrl,
    gain: 0.4,
    loop: loop(28, 0.0625),
    starts: startsAt(0.5, 6.8, 12.1, 17.6, 23.3),
  },
  // A fountain's small splashes.
  "story-bed-trickle": {
    url: trickleUrl,
    gain: 0.4,
    loop: loop(24, 0.2633),
    starts: startsAt(0, 6.6, 13.1, 19.9),
  },
  // Under the ground: a drop, and after a long while another.
  "story-bed-drips": {
    url: dripsUrl,
    gain: 0.4,
    loop: loop(32, 0.0625),
    starts: startsAt(1.2, 11.5, 19.4),
  },
  // Leaves stir, and lie down again.
  "story-bed-leaves": {
    url: leavesUrl,
    gain: 0.4,
    loop: loop(34, 0.0625),
    starts: startsAt(0.6, 12.3, 23.6),
  },
  // Light rain: its drops.
  "story-bed-rain": {
    url: rainUrl,
    gain: 0.4,
    loop: loop(28, 0.2475),
    starts: startsAt(0, 7.5, 16.5),
  },
  // A gust over open stone.
  "story-bed-wind": {
    url: windUrl,
    gain: 0.4,
    loop: loop(36, 0.0625),
    starts: startsAt(0.6, 12.6, 24.8),
  },
  // Gust after gust, and a breath between them.
  "story-bed-storm": {
    url: stormUrl,
    gain: 0.4,
    loop: loop(24, 0.0625),
    starts: startsAt(0.3, 6.2, 12.2, 18.4),
  },
  // Wood crackling.
  "story-bed-hearth": {
    url: hearthUrl,
    gain: 0.4,
    loop: loop(28, 0.0625),
    starts: startsAt(0.4, 4.6, 10.2, 14.4, 19.3, 23.4),
  },
  // A cheer goes round a full stand, a way off.
  "story-bed-crowd": {
    url: crowdUrl,
    gain: 0.4,
    loop: loop(32, 0.0625),
    starts: startsAt(0.6, 11.6, 21.8),
  },
  // Crickets late at night: three or four chirps, then seconds of nothing.
  "story-bed-crickets": {
    url: cricketsUrl,
    gain: 0.4,
    loop: loop(28, 0.0625),
    starts: startsAt(1.5, 8.6, 16.8, 23.3),
  },
} satisfies Record<string, BedFile>;
