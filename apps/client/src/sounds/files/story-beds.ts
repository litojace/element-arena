/**
 * The beds under the story's comics (story/comic/soundscapes/places.ts says
 * which place has which): long, mono, looping (sounds/sound-beds.ts plays
 * them; scripts/sounds/cut-story-beds.py cut them and says where each
 * loops). Their gains put each at the bed's level behind a page:
 * docs/audio/story-soundscapes.md, "Levels".
 */
import type { BedFile } from "./sound-file";
import surfUrl from "../story-bed-surf.m4a";
import lapUrl from "../story-bed-lap.m4a";
import nightUrl from "../story-bed-night.m4a";
import leavesUrl from "../story-bed-leaves.m4a";
import rainUrl from "../story-bed-rain.m4a";
import windUrl from "../story-bed-wind.m4a";
import meadowUrl from "../story-bed-meadow.m4a";
import hearthUrl from "../story-bed-hearth.m4a";
import crowdUrl from "../story-bed-crowd.m4a";

/** How much of its loop each file holds again at either end (s). */
const PAD = 0.25;
const loop = (seconds: number) => ({ from: PAD, to: PAD + seconds });

export const STORY_BED_SOUNDS = {
  // Waves rolling in and drawing back.
  "story-bed-surf": { url: surfUrl, gain: 0.2, loop: loop(28) },
  // Small water close by, against stone.
  "story-bed-lap": { url: lapUrl, gain: 0.2, loop: loop(24) },
  // Night insects by a river.
  "story-bed-night": { url: nightUrl, gain: 0.2, loop: loop(24) },
  // Wind in a wood's leaves.
  "story-bed-leaves": { url: leavesUrl, gain: 0.2, loop: loop(24) },
  // Steady rain.
  "story-bed-rain": { url: rainUrl, gain: 0.2, loop: loop(24) },
  // Wind over open stone.
  "story-bed-wind": { url: windUrl, gain: 0.2, loop: loop(28) },
  // A meadow by day, small birds all round.
  "story-bed-meadow": { url: meadowUrl, gain: 0.2, loop: loop(28) },
  // A hearth, crackling.
  "story-bed-hearth": { url: hearthUrl, gain: 0.2, loop: loop(24) },
  // A crowd, a way off.
  "story-bed-crowd": { url: crowdUrl, gain: 0.2, loop: loop(22) },
} satisfies Record<string, BedFile>;
