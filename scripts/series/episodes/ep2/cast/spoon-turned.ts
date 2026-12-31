/**
 * Cindrake's spoon rolled about its own handle: its open side to us, its edge,
 * or its round back, when what lies in it is turned to the mouth. As in
 * spoon.ts, in cm, its grip at (0, 0) and its bowl up.
 */
import { put, type Picture } from "../../../engine/paint";
import type { Draw } from "../../../engine/within";

const BOWL =
  "M0 -40C5.6 -40 7.4 -34 6.6 -28.5C5.9 -23 2.6 -19 0 -17.5C-2.6 -19 -5.9 -23 -6.6 -28.5C-7.4 -34 -5.6 -40 0 -40Z";
/** The bowl from behind: full, light from above on it, and the handle running
 *  out into it. */
export const backArt = (outline: string) => `
<path d="${BOWL}" fill="#cd9355" ${outline}/>
<path d="M5.800 -33C6.300 -27 3.800 -21.500 0 -18.700C-2.600 -20.300 -4.900 -23.300 -5.700 -27.300C-2.500 -23.300 3.500 -24 5.800 -33Z" fill="#a86c38" opacity=".75"/>
<path d="M-3.900 -35.300C-3 -37.300 -1.200 -38 .8 -37.700" fill="none" stroke="#f0c48c" stroke-width="1.500" stroke-linecap="round"/>
<path d="M-1.100 -17.800C-.9 -21 -.5 -23.500 0 -25.500C.5 -23.500 .9 -21 1.100 -17.800Z" fill="#dba468"/>`;

/** So wide is the edge of the bowl, against its face. */
const EDGE = 0.3;
export interface SpoonParts {
  handle: Picture;
  bowl: Picture;
  back: Picture;
  /** What lies in it: out of sight behind its back. */
  cake?: Picture;
}
/** `rolled` from 0, its open side to us, to 1, its back. */
export const spoonRolled =
  ({ handle, bowl, back, cake }: SpoonParts, rolled: number): Draw =>
  (c) => {
    const facing = Math.cos(rolled * Math.PI);
    put(c, handle);
    c.save();
    c.scale(EDGE + (1 - EDGE) * Math.abs(facing), 1);
    put(c, facing > 0 ? bowl : back);
    if (facing > 0 && cake) put(c, cake);
    c.restore();
  };
