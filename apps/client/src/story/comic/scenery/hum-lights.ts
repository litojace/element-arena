/**
 * The seven Keepers' lights on the thread of the Hum, first in every
 * "Previously" (hum-so-far.ts): where each hangs in the frame. The painter
 * (paint/hum-lights.ts) and the backdrops (backdrops/hum.ts) both read it.
 */
import type { SceneBox } from "../backdrops/backdrop";
import { FRAME } from "./vale-frame";

/** How many Keepers there are, a chapter each. */
export const KEEPER_LIGHTS = 7;

/** Between two lights; each one's picture is this wide, edge to edge. */
const APART = 246,
  TALL = 330;

/** The thread's height at `x`: up a step a light, as a scale goes. */
export const threadAt = (x: number) => {
  const t = (x - FRAME.w / 2) / (APART * 3);
  return 632 - t * 62 - (1 - t * t) * 12;
};

/** Light `i`'s middle, 0 for chapter 1's Keeper. */
export const lightAt = (i: number) => {
  const x = FRAME.w / 2 + (i - (KEEPER_LIGHTS - 1) / 2) * APART;
  return { x, y: threadAt(x) };
};

export const lightBox = (i: number): SceneBox => {
  const { x, y } = lightAt(i);
  return { x: x - APART / 2, y: y - TALL / 2, w: APART, h: TALL };
};

/** Its picture, out of tune or back in tune. */
export const lightPicture = (i: number, tuned: boolean) =>
  `hum-light-${i + 1}${tuned ? "-tuned" : ""}`;
