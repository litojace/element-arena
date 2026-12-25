/** When each shot of a 2.0 Reel shows, in the Reel's frames (reels.ts). */
import { FPS } from "./plan";
import type { Reel } from "./reels";

/** Crossfade into a shot, in frames, inside both shots' lengths. */
export const FADE_FRAMES = 6;

export type Cut = {
  film: string;
  /** The Reel's frame it begins to show on, and how many it shows for. */
  start: number;
  frames: number;
  /** The frame of its film it starts on. */
  from: number;
  /** Frames of crossfade into it; 0 is a cut. */
  fade: number;
};

/** Every shot and then the end card, joined end to start. */
export function cutsOf(name: string, reel: Reel): Cut[] {
  const parts = [
    ...reel.shots,
    { film: END, from: 0, seconds: reel.end.seconds, cut: reel.end.cut },
  ];
  return parts.reduce<Cut[]>((cuts, { film, from, seconds, cut }) => {
    const last = cuts.at(-1);
    const fade = last && !cut ? FADE_FRAMES : 0;
    return [
      ...cuts,
      {
        film,
        start: last ? last.start + last.frames - fade : 0,
        frames: Math.round(seconds * FPS),
        from: Math.round(from * FPS),
        fade,
      },
    ];
  }, []);
}
/** The end card's film, drawn by draw.ts. */
export const END = "end";

export const framesOf = (cuts: Cut[]) =>
  cuts.at(-1)!.start + cuts.at(-1)!.frames;
