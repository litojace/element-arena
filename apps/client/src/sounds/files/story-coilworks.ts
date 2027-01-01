/** Coilworks' sounds (story/comic/cues/coilworks.ts plays them). */
import type { SoundFile } from "./sound-file";
import answerFarUrl from "../story-answer-far.m4a";
import answerUrl from "../story-answer.m4a";
import bandChordUrl from "../story-band-chord.m4a";
import bandUrl from "../story-band.m4a";
import breakerUrl from "../story-breaker.m4a";
import buzzUrl from "../story-buzz.m4a";
import clangUrl from "../story-clang.m4a";
import currentUrl from "../story-current.m4a";
import frayUrl from "../story-fray.m4a";
import grumbleUrl from "../story-grumble.m4a";
import leverUrl from "../story-lever.m4a";
import onTheWireUrl from "../story-on-the-wire.m4a";
import powerDownUrl from "../story-power-down.m4a";
import rainEndsUrl from "../story-rain-ends.m4a";
import rainUrl from "../story-rain.m4a";
import sparkCatchUrl from "../story-spark-catch.m4a";
import sparkThrowUrl from "../story-spark-throw.m4a";
import sproingUrl from "../story-sproing.m4a";
import staticUrl from "../story-static.m4a";
import strumUrl from "../story-strum.m4a";
import surgeUrl from "../story-surge.m4a";
import tailSlideUrl from "../story-tail-slide.m4a";
import thunderUrl from "../story-thunder.m4a";
import tramBellUrl from "../story-tram-bell.m4a";
import twoThroatsUrl from "../story-two-throats.m4a";

export const STORY_COILWORKS_SOUNDS = {
  "story-answer": { url: answerUrl, gain: 0.0759 },
  "story-answer-far": { url: answerFarUrl, gain: 0.0295 },
  "story-band": { url: bandUrl, gain: 0.117 },
  "story-band-chord": { url: bandChordUrl, gain: 0.089 },
  "story-breaker": { url: breakerUrl, gain: 0.07 },
  "story-buzz": { url: buzzUrl, gain: 0.124 },
  "story-clang": { url: clangUrl, gain: 0.112 },
  "story-current": { url: currentUrl, gain: 0.052 },
  "story-fray": { url: frayUrl, gain: 0.157 },
  "story-grumble": { url: grumbleUrl, gain: 0.06 },
  "story-lever": { url: leverUrl, gain: 0.068 },
  "story-on-the-wire": { url: onTheWireUrl, gain: 0.119 },
  "story-power-down": { url: powerDownUrl, gain: 0.081 },
  "story-rain": { url: rainUrl, gain: 0.038 },
  "story-rain-ends": { url: rainEndsUrl, gain: 0.036 },
  "story-spark-catch": { url: sparkCatchUrl, gain: 0.089 },
  "story-spark-throw": { url: sparkThrowUrl, gain: 0.058 },
  "story-sproing": { url: sproingUrl, gain: 0.269 },
  "story-static": { url: staticUrl, gain: 0.089 },
  "story-strum": { url: strumUrl, gain: 0.061 },
  "story-surge": { url: surgeUrl, gain: 0.068 },
  "story-tail-slide": { url: tailSlideUrl, gain: 0.034 },
  "story-thunder": { url: thunderUrl, gain: 0.191 },
  "story-tram-bell": { url: tramBellUrl, gain: 0.191 },
  "story-two-throats": { url: twoThroatsUrl, gain: 0.155 },
} satisfies Record<string, SoundFile>;
