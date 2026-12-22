/** When each shot of the launch Reel starts, crossfades counted (plan.ts). */
import { FADE, SHOTS, type ShotName } from "./plan";

export type Cut = { shot: ShotName; start: number; seconds: number };

export const CUTS: Cut[] = SHOTS.reduce<Cut[]>((cuts, s) => {
  const last = cuts.at(-1);
  return [
    ...cuts,
    { ...s, start: last ? last.start + last.seconds - FADE : 0 },
  ];
}, []);
export const TOTAL = CUTS.at(-1)!.start + CUTS.at(-1)!.seconds;
