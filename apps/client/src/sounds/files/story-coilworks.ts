/** Coilworks' sounds (story/comic/cues/coilworks.ts plays them). */
import type { SoundFile } from "./sound-file";
import answerUrl from "../story-answer.m4a";
import answerFarUrl from "../story-answer-far.m4a";
import bandUrl from "../story-band.m4a";
import buzzUrl from "../story-buzz.m4a";
import clangUrl from "../story-clang.m4a";
import currentUrl from "../story-current.m4a";
import frayUrl from "../story-fray.m4a";
import grumbleUrl from "../story-grumble.m4a";
import guitarUrl from "../story-guitar.m4a";
import leverUrl from "../story-lever.m4a";
import powerDownUrl from "../story-power-down.m4a";
import rainUrl from "../story-rain.m4a";
import rainEndsUrl from "../story-rain-ends.m4a";
import staticUrl from "../story-static.m4a";
import tailSlideUrl from "../story-tail-slide.m4a";
import thunderUrl from "../story-thunder.m4a";
import tramBellUrl from "../story-tram-bell.m4a";
import twoThroatsUrl from "../story-two-throats.m4a";

export const STORY_COILWORKS_SOUNDS = {
  "story-answer": { url: answerUrl, gain: 0.042 },
  "story-answer-far": { url: answerFarUrl, gain: 0.015 },
  "story-band": { url: bandUrl, gain: 0.117 },
  "story-buzz": { url: buzzUrl, gain: 0.124 },
  "story-clang": { url: clangUrl, gain: 0.112 },
  "story-current": { url: currentUrl, gain: 0.052 },
  "story-fray": { url: frayUrl, gain: 0.157 },
  "story-grumble": { url: grumbleUrl, gain: 0.06 },
  "story-guitar": { url: guitarUrl, gain: 0.061 },
  "story-lever": { url: leverUrl, gain: 0.068 },
  "story-power-down": { url: powerDownUrl, gain: 0.081 },
  "story-rain": { url: rainUrl, gain: 0.038 },
  "story-rain-ends": { url: rainEndsUrl, gain: 0.036 },
  "story-static": { url: staticUrl, gain: 0.089 },
  "story-tail-slide": { url: tailSlideUrl, gain: 0.034 },
  "story-thunder": { url: thunderUrl, gain: 0.191 },
  "story-tram-bell": { url: tramBellUrl, gain: 0.191 },
  "story-two-throats": { url: twoThroatsUrl, gain: 0.269 },
} satisfies Record<string, SoundFile>;
