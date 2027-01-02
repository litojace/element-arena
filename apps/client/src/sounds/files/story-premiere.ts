/** The premiere's own sounds (story/comic/cues/premiere.ts plays them). */
import type { SoundFile } from "./sound-file";
import bobwhiteUrl from "../story-bobwhite.m4a";
import leavesPassUrl from "../story-leaves-pass.m4a";
import potTootUrl from "../story-pot-toot.m4a";

export const STORY_PREMIERE_SOUNDS = {
  "story-bobwhite": { url: bobwhiteUrl, gain: 0.043 },
  "story-leaves-pass": { url: leavesPassUrl, gain: 0.116 },
  "story-pot-toot": { url: potTootUrl, gain: 0.026 },
} satisfies Record<string, SoundFile>;
