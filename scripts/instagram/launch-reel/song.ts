/**
 * The launch Reel's song (README.md here): the match song, once from start
 * to end, 140 beats a minute. Its full band comes in on Full Moon's strike,
 * and beats are counted from there.
 */
import { FPS } from "./plan";

const BEATS_A_MINUTE = 140;
/** Where the full band comes in, in seconds of the song as the browser decodes it. */
const BAND_IN = 6.867;
/** The frame of the Reel it comes in on: the moon hits the ground (fights.ts, the hook). */
export const BAND_FRAME = 19;

/** Where the song starts, in seconds: the end of its quiet intro. */
export const SONG_FROM = BAND_IN - BAND_FRAME / FPS;

const FRAMES_A_BEAT = (60 / BEATS_A_MINUTE) * FPS;
/** The Reel's frame (not rounded) at beat `n` of the full band. */
export const beatFrame = (n: number) => BAND_FRAME + n * FRAMES_A_BEAT;
/** How far a frame is from the nearest beat, in frames (below 0: before it). */
export const offBeat = (frame: number) =>
  frame - beatFrame(Math.round((frame - BAND_FRAME) / FRAMES_A_BEAT));
