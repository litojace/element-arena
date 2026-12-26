/**
 * Where things stand in the Coliseum's bowl: its heights, its rows of seats
 * and its tall column, for every painter that draws in it (arena.ts,
 * crowd.ts). A painter never imports another's (scripts/story-paint).
 */
import { FRAME } from "../vale-frame";
import type { ColumnShape } from "./stonework";

const { w: W, h: H } = FRAME;
/**
 * Heights: the rim of the seats, low enough that a caption stands on clear
 * sky, the wall's top, its foot on the sand.
 */
export const RIM = H * 0.2,
  WALL_FOOT = H * 0.7;
/** Where the wall round the floor starts, under the front row of seats. */
export const WALL_TOP = H * 0.37;

/** The one ruined column that stands taller than the wall. */
export const TALL_COLUMN: ColumnShape = {
  x: W * 0.2,
  y: H * 0.8,
  h: 500,
  r: 62,
  seed: 31,
};

export const ROWS = 5;
/** The top of a row of seats, the last one the rim: curving up at the sides. */
export const seatTop = (row: number) => (x: number) => {
  const up = (WALL_TOP - RIM) * (row / (ROWS - 1));
  return WALL_TOP - up - ((x / W - 0.5) * 2) ** 2 * (26 + up * 0.32);
};
