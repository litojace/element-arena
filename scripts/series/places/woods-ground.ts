/** The lie of the land out of doors: numbers only, for scripts and pictures. */
import {
  FRAME as VALE_FRAME,
  HORIZON,
} from "../../../apps/client/src/story/comic/scenery/vale-frame";

export const EYE_LINE = VALE_FRAME.h * HORIZON;
/** A champion's height with its feet at `y`: the camera is as high. */
export const tallAt = (y: number) => y - EYE_LINE;
/** The stretch of the Vale painted: its left end and its width. */
export const LAND = { from: 1000, wide: 1500 } as const;
/** Its middle: with the camera there, the far hills are where they were
 *  painted. */
export const LAND_MIDDLE = LAND.from + LAND.wide / 2;
