/** The cartoon sounds of the champions' gestures
 * (story/comic/cues/gestures.ts). */
import type { SoundFile } from "./sound-file";
import start1Url from "../story-gesture-start-1.m4a";
import start2Url from "../story-gesture-start-2.m4a";
import start3Url from "../story-gesture-start-3.m4a";
import start4Url from "../story-gesture-start-4.m4a";
import cheer1Url from "../story-gesture-cheer-1.m4a";
import cheer2Url from "../story-gesture-cheer-2.m4a";
import cheer3Url from "../story-gesture-cheer-3.m4a";
import shrug1Url from "../story-gesture-shrug-1.m4a";
import shrug2Url from "../story-gesture-shrug-2.m4a";
import shrug3Url from "../story-gesture-shrug-3.m4a";
import shrug4Url from "../story-gesture-shrug-4.m4a";
import point1Url from "../story-gesture-point-1.m4a";
import point2Url from "../story-gesture-point-2.m4a";
import point3Url from "../story-gesture-point-3.m4a";
import offer1Url from "../story-gesture-offer-1.m4a";
import offer2Url from "../story-gesture-offer-2.m4a";
import offer3Url from "../story-gesture-offer-3.m4a";
import proud1Url from "../story-gesture-proud-1.m4a";
import proud2Url from "../story-gesture-proud-2.m4a";
import proud3Url from "../story-gesture-proud-3.m4a";
import laugh1Url from "../story-gesture-laugh-1.m4a";
import laugh2Url from "../story-gesture-laugh-2.m4a";
import wave1Url from "../story-gesture-wave-1.m4a";

export const STORY_GESTURE_SOUNDS = {
  "story-gesture-start-1": { url: start1Url, gain: 0.12 },
  "story-gesture-start-2": { url: start2Url, gain: 0.106 },
  "story-gesture-start-3": { url: start3Url, gain: 0.124 },
  "story-gesture-start-4": { url: start4Url, gain: 0.0976 },
  "story-gesture-cheer-1": { url: cheer1Url, gain: 0.112 },
  "story-gesture-cheer-2": { url: cheer2Url, gain: 0.102 },
  "story-gesture-cheer-3": { url: cheer3Url, gain: 0.109 },
  "story-gesture-shrug-1": { url: shrug1Url, gain: 0.0984 },
  "story-gesture-shrug-2": { url: shrug2Url, gain: 0.0833 },
  "story-gesture-shrug-3": { url: shrug3Url, gain: 0.0665 },
  "story-gesture-shrug-4": { url: shrug4Url, gain: 0.0959 },
  "story-gesture-point-1": { url: point1Url, gain: 0.0926 },
  "story-gesture-point-2": { url: point2Url, gain: 0.0799 },
  "story-gesture-point-3": { url: point3Url, gain: 0.121 },
  "story-gesture-offer-1": { url: offer1Url, gain: 0.0665 },
  "story-gesture-offer-2": { url: offer2Url, gain: 0.0698 },
  "story-gesture-offer-3": { url: offer3Url, gain: 0.0799 },
  "story-gesture-proud-1": { url: proud1Url, gain: 0.115 },
  "story-gesture-proud-2": { url: proud2Url, gain: 0.113 },
  "story-gesture-proud-3": { url: proud3Url, gain: 0.145 },
  "story-gesture-laugh-1": { url: laugh1Url, gain: 0.0774 },
  "story-gesture-laugh-2": { url: laugh2Url, gain: 0.069 },
  "story-gesture-wave-1": { url: wave1Url, gain: 0.0606 },
} satisfies Record<string, SoundFile>;
