/**
 * Where a side stands in a briefing's picture: row after row along the
 * floor, each row on one line. A later row stands further back: higher up
 * the floor, and smaller by as much as the floor's own lines say.
 */
import type { PanelSpot } from "../story/comic/comic-types";

/** A stretch of the picture, in shares of its width. */
export interface Stretch {
  from: number;
  to: number;
}
export interface LineUp {
  /** The picture's width over its height. */
  shape: number;
  /** The floor's eye line, percent of the height. */
  eye: number;
  /** Where the front row's feet are, percent of the height. */
  front: number;
  /** And the furthest row's, at most. */
  furthest: number;
  /** How tall the front row may stand, percent of the height. */
  tall: number;
  /** Where the way back runs: later rows to the right, or to the left. */
  back: "right" | "left";
}

/** A figure's width over its height, ears and gear counted in. */
export const WIDE = 0.86;
/** How far each row is behind the one before, percent of the height. */
const STEP = 6.5;
/** Neighbours in a row stand this near, in shares of their width. */
const BESIDE = 0.88;
/** A row starts this far into the one before it, in shares of a width. */
const BEHIND = 0.78;

/** The spots of `rows` (how many in each, nearest first), left to right. */
export function standRows(
  rows: readonly number[],
  stretch: Stretch,
  { shape, eye, front, furthest, tall, back }: LineUp,
): PanelSpot[][] {
  const step = Math.min(
    STEP,
    (furthest - front) / Math.max(1, rows.length - 1),
  );
  const bottoms = rows.map((_, r) => front + r * step);
  const scale = bottoms.map((b) => (eye - b) / (eye - front));
  // Everyone's middle along the floor, for figures one high, nearest first.
  let edge = 0;
  const middles = rows.map((n, r) => {
    const wide = WIDE * scale[r];
    const row = Array.from(
      { length: n },
      (_, i) => edge + wide / 2 + i * wide * BESIDE,
    );
    edge = row[n - 1] + wide / 2 - wide * (1 - BEHIND);
    return row;
  });
  const last = rows.length - 1;
  const long = middles[last].at(-1)! + (WIDE * scale[last]) / 2;
  const room = (stretch.to - stretch.from) * shape * 100;
  const height = Math.min(tall, room / long);
  // They come from the right: the nearest stands at its stretch's start.
  const start =
    back === "right"
      ? stretch.from * shape * 100
      : ((stretch.from + stretch.to) / 2) * shape * 100 - (long * height) / 2;
  return middles.map((row, r) => {
    const spots = row.map((m) => ({
      x: (start + (back === "right" ? m : long - m) * height) / shape,
      bottom: bottoms[r],
      height: height * scale[r],
    }));
    return back === "right" ? spots : spots.reverse();
  });
}
