/** What a story picture shows happening, for as long as it lasts there
 *  (story/comic/cues/moments.ts plays them). */
import type { SoundFile } from "./sound-file";
import clothWipesUrl from "../story-cloth-wipes.m4a";
import columnTipsUrl from "../story-column-tips.m4a";
import gateRisesUrl from "../story-gate-rises.m4a";
import iceSlideUrl from "../story-ice-slide.m4a";
import pencilUrl from "../story-pencil.m4a";
import rockfallUrl from "../story-rockfall.m4a";

export const STORY_MOMENT_SOUNDS = {
  "story-cloth-wipes": { url: clothWipesUrl, gain: 0.052 },
  "story-column-tips": { url: columnTipsUrl, gain: 0.146 },
  "story-gate-rises": { url: gateRisesUrl, gain: 0.09 },
  "story-ice-slide": { url: iceSlideUrl, gain: 0.116 },
  "story-pencil": { url: pencilUrl, gain: 0.062 },
  "story-rockfall": { url: rockfallUrl, gain: 0.108 },
} satisfies Record<string, SoundFile>;
