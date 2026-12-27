/** A song's beats in the Reel's frames, to cut and move on them. */
import { FPS } from "./plan";

/** Beats a minute, and the second its first beat falls on (docs/music.md). */
export const SONGS = {
  "pvp-alt": { bpm: 146, first: 0 },
  // Measured: its onsets fall on 140 a minute from its first sample.
  raid: { bpm: 140, first: 0 },
  // Measured too; its bars open on its second beat, as its first strong hit
  // does (9.0 s: docs/music.md, the story's cue).
  pvp: { bpm: 140, first: 60 / 140 },
  // Exactly 75 bars from its first sample (docs/music.md).
  lobby: { bpm: 105, first: 0 },
  // Measured as the raid's: 150 a minute from its first sample.
  spire: { bpm: 150, first: 0 },
} as const;
export type Song = keyof typeof SONGS;

/** One beat, in frames (not whole). */
export const beatFrames = (song: Song) => (60 / SONGS[song].bpm) * FPS;

/**
 * Where in the song a Reel starts so that beat `beat` falls on its frame
 * `frame`, in seconds.
 */
export const songFrom = (song: Song, beat: number, frame: number) =>
  SONGS[song].first + (beat * beatFrames(song) - frame) / FPS;

/**
 * How long each shot shows (s), one after the other and `beats` long each, so
 * that every cut falls on the frame nearest its beat.
 */
export function onBeats(song: Song, beats: number[]): number[] {
  let beat = 0;
  const frame = () => Math.round(beat * beatFrames(song));
  return beats.map((n) => {
    const start = frame();
    beat += n;
    return (frame() - start) / FPS;
  });
}
