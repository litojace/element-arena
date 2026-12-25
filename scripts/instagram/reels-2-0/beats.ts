/** A song's beats in the Reel's frames, to cut and move on them. */
import { FPS } from "./plan";

/** Beats a minute, and the second its first beat falls on (docs/music.md). */
export const SONGS = {
  "pvp-alt": { bpm: 146, first: 0 },
} as const;

/** One beat, in frames (not whole). */
export const beatFrames = (song: keyof typeof SONGS) =>
  (60 / SONGS[song].bpm) * FPS;

/**
 * Where in the song a Reel starts so that beat `beat` falls on its frame
 * `frame`, in seconds.
 */
export const songFrom = (
  song: keyof typeof SONGS,
  beat: number,
  frame: number,
) => SONGS[song].first + (beat * beatFrames(song) - frame) / FPS;
