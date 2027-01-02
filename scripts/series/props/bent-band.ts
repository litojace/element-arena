/** How the band of slipped goggles bends (props/goggles.ts draws them). */
import { clamp } from "../engine/time";

/** From the brow's middle, in rig units: as far as the glasses go with the
 *  brass loops on them, and where the band's end begins, which is cut aslant
 *  along the head's edge. */
export const GLASSES = 18.6,
  EDGE = 22.6;
/** How much of the glasses' turn the band has, so far from the middle: less
 *  and less at one rate, since it is pulled straight from loop to edge. */
export const turnedAt = (x: number) =>
  1 - clamp((Math.abs(x) - GLASSES) / (EDGE - GLASSES));

type Matrix = [number, number, number, number, number, number];
/** What a slip by `askew` radians does to the sliver round `x`: a turn as
 *  far as the glasses go, nothing at the band's end. */
export function bentAt(x: number, askew: number): Matrix {
  const k = turnedAt(x),
    step = 1e-3,
    grows = (turnedAt(x + step) - turnedAt(x - step)) / (2 * step),
    cos = Math.cos(askew) - 1,
    sin = Math.sin(askew);
  const arm = x * grows,
    [across, up] = [cos * arm, sin * arm];
  return [
    ...([1 + k * cos + across, k * sin + up] as const),
    ...([-k * sin, 1 + k * cos, -across * x, -up * x] as const),
  ];
}
