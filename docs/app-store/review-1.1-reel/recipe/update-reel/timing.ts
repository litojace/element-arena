/**
 * When each shot of the version 1.1 Reel starts and how long it stays, in
 * frames, crossfades counted: each crossfade's middle is on a beat.
 */
import { SHOTS, type ShotName } from "./plan";
import { FRAMES_A_BEAT } from "./song";

/** Crossfade between shots, in frames, counted in both shots' lengths. */
export const FADE_FRAMES = 8;

const beatsBefore = (i: number) =>
  SHOTS.slice(0, i).reduce((sum, s) => sum + s.beats, 0);
const cutAt = (i: number) => Math.round(beatsBefore(i) * FRAMES_A_BEAT);

export const CUTS = SHOTS.map(({ shot }, i) => {
  const start = i ? cutAt(i) - FADE_FRAMES / 2 : 0;
  const end =
    i === SHOTS.length - 1 ? cutAt(i + 1) : cutAt(i + 1) + FADE_FRAMES / 2;
  return { shot, start, frames: end - start };
});
export const TOTAL_FRAMES = cutAt(SHOTS.length);

export function framesOf(shot: ShotName) {
  const cut = CUTS.find((c) => c.shot === shot);
  if (!cut)
    throw new Error(`update-reel: no shot "${shot}" in SHOTS (plan.ts)`);
  return cut.frames;
}
/** The frame the end card's button is tapped on: three beats after the cut. */
export const PRESS_AT = Math.round(cutAt(SHOTS.length - 1) + 3 * FRAMES_A_BEAT);
