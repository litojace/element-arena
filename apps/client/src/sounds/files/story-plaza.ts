/** The Plaza's sounds (story/comic/cues/plaza.ts plays them). */
import type { SoundFile } from "./sound-file";
import fountainUrl from "../story-fountain.m4a";

export const STORY_PLAZA_SOUNDS = {
  "story-fountain": { url: fountainUrl, gain: 0.037 },
} satisfies Record<string, SoundFile>;
