/**
 * The story stars landing (story/star-reveal.ts).
 */
import type { SoundFile } from "./sound-file";
import star1Url from "../star-1.m4a";
import star2Url from "../star-2.m4a";
import star3Url from "../star-3.m4a";
import starFlyUrl from "../star-fly.m4a";
import starsAllUrl from "../stars-all.m4a";

export const STAR_SOUNDS = {
  "star-1": { url: star1Url, gain: 0.653 },
  "star-2": { url: star2Url, gain: 0.728 },
  "star-3": { url: star3Url, gain: 0.94 },
  "star-fly": { url: starFlyUrl, gain: 0.071 },
  "stars-all": { url: starsAllUrl, gain: 1.246 },
} satisfies Record<string, SoundFile>;
