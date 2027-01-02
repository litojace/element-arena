/** What a story picture shows happening, for as long as it lasts there
 *  (story/comic/cues/moments.ts plays them). */
import type { SoundFile } from "./sound-file";
import clothWipesUrl from "../story-cloth-wipes.m4a";
import columnTipsUrl from "../story-column-tips.m4a";
import gateRisesUrl from "../story-gate-rises.m4a";
import iceSlideUrl from "../story-ice-slide.m4a";
import pencilUrl from "../story-pencil.m4a";
import rockfallUrl from "../story-rockfall.m4a";
import softBumpUrl from "../story-soft-bump.m4a";

export const STORY_MOMENT_SOUNDS = {
  "story-cloth-wipes": { url: clothWipesUrl, gain: 0.05 },
  "story-column-tips": { url: columnTipsUrl, gain: 0.098 },
  "story-gate-rises": { url: gateRisesUrl, gain: 0.085 },
  "story-ice-slide": { url: iceSlideUrl, gain: 0.108 },
  "story-pencil": { url: pencilUrl, gain: 0.057 },
  "story-rockfall": { url: rockfallUrl, gain: 0.182 },
  "story-soft-bump": { url: softBumpUrl, gain: 0.073 },
} satisfies Record<string, SoundFile>;
