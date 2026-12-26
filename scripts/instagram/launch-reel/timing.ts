/**
 * When each shot of the launch Reel starts and how long it stays, in frames,
 * crossfades counted: every cut lands on its beat of the song (plan.ts).
 */
import { FADE_FRAMES, FPS, SHOTS, type ShotName } from "./plan";
import { beatFrame } from "./song";

export type Cut = {
  shot: ShotName;
  /** The Reel's frame it begins to show on. */
  start: number;
  /** Frames on screen, both crossfades counted. */
  frames: number;
  /** The frame of its film it starts on. */
  from: number;
};

export const CUTS: Cut[] = SHOTS.reduce<Cut[]>((cuts, s) => {
  const last = cuts.at(-1);
  const start = last ? last.start + last.frames - FADE_FRAMES : 0;
  // The next shot's crossfade has its middle on the beat.
  const end =
    "cutOn" in s
      ? Math.round(beatFrame(s.cutOn) + FADE_FRAMES / 2)
      : start + Math.round(s.seconds * FPS);
  return [
    ...cuts,
    { shot: s.shot, start, frames: end - start, from: s.from ?? 0 },
  ];
}, []);
export const TOTAL_FRAMES = CUTS.at(-1)!.start + CUTS.at(-1)!.frames;
export const TOTAL = TOTAL_FRAMES / FPS;

export function cutOf(shot: ShotName) {
  const cut = CUTS.find((c) => c.shot === shot);
  if (!cut)
    throw new Error(`launch-reel: no shot "${shot}" in SHOTS (plan.ts)`);
  return cut;
}
/** Seconds of its film a shot needs. */
export const secondsOf = (shot: ShotName) =>
  (cutOf(shot).from + cutOf(shot).frames) / FPS;
/** The Reel's frame at which frame `f` of a shot's film shows. */
export const reelFrame = (shot: ShotName, f: number) =>
  cutOf(shot).start + f - cutOf(shot).from;
