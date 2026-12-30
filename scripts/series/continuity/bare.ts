/** Where a frame has no picture: a side the painting doesn't reach, or black. */
import { bandOf, SIDES, stripAt, type Side, type Size } from "../edge-strips";

/** What is bare, and in which frames. */
export type Bare = Record<string, number[]>;
export interface BareFrame {
  /** Where the picture stops before the frame does: how deep, in pixels. */
  stops: { side: Side; deep: number }[];
  /** How much of it nothing is painted on, 0 to 1. */
  empty: number;
}
/** What nothing is painted on comes out black; a painted dark is lighter. */
const BLACK = 3,
  /** So much of a picture is black by itself: a pupil, the ink of a line. */
  EMPTY = 0.02;

/** Looks at one frame, gray and whole. */
export const bareIn = (gray: Uint8Array, size: Size): BareFrame => ({
  stops: SIDES.map((side) => ({
    side,
    deep: stripAt(bandOf(gray, side, size)),
  })).filter(({ deep }) => deep),
  empty: gray.reduce((n, v) => n + +(v <= BLACK), 0) / gray.length,
});
/** Adds to `bare` what a frame has of it. */
export function noteBare(bare: Bare, frame: number, its: BareFrame) {
  for (const what of [
    ...its.stops.map(({ side }) => `the picture stops at the ${side}`),
    ...(its.empty > EMPTY ? ["much of it is black"] : []),
  ])
    (bare[what] ??= []).push(frame);
}
