/**
 * Where Inkpurr's copies sit in Inkwell Gardens (chapter 3, panel 1), in
 * the frame's units. The painter (paint/gardens-copies.ts) draws each to its
 * box; the backdrop (backdrops/gardens.ts) lays it there and brings its grin
 * in as the camera passes.
 */
import type { SceneBox } from "../backdrops/backdrop";
import { FRAME } from "./vale-frame";

/** Where the top of the Lantern Yard's wall shows (paint/gardens-yard.ts). */
export const WALL_TOP = 442;
/** How far apart its pillars stand, one gap in the middle of the frame. */
export const PILLAR_SPAN = 480;

export interface CopyPlace {
  /** What it sits on, across and at its top. */
  x: number;
  y: number;
  /** Its size: 1 is the raid's. */
  size: number;
  /** The raid's facings: 0 at us, 1 a little to our right, 7 to our left. */
  facing: number;
  /** Paws thrown up, or resting. */
  paws: "up" | "rest";
  /** When its grin shows, ms: the camera comes down from the moon. */
  at: number;
}

/** From the Yard's wall down to the water. */
export const COPIES: readonly CopyPlace[] = [
  { x: 1545, y: 207, size: 0.54, facing: 0, paws: "rest", at: 800 },
  { x: 2050, y: 246, size: 0.5, facing: 7, paws: "rest", at: 950 },
  { x: 1255, y: 246, size: 0.5, facing: 1, paws: "up", at: 1150 },
  { x: 1662, y: 327, size: 0.52, facing: 7, paws: "rest", at: 1300 },
  { x: 985, y: 272, size: 0.56, facing: 0, paws: "rest", at: 1450 },
  { x: 2330, y: 246, size: 0.5, facing: 7, paws: "up", at: 1600 },
  { x: 2225, y: 348, size: 0.6, facing: 7, paws: "rest", at: 1750 },
  { x: 2570, y: 484, size: 0.66, facing: 0, paws: "up", at: 1900 },
  { x: 2700, y: 452, size: 0.7, facing: 7, paws: "rest", at: 2050 },
  { x: 1885, y: 402, size: 0.66, facing: 1, paws: "up", at: 2250 },
  { x: 2330, y: 458, size: 0.78, facing: 7, paws: "rest", at: 2450 },
  { x: 1795, y: 486, size: 0.7, facing: 0, paws: "rest", at: 2650 },
  { x: 1400, y: 486, size: 0.76, facing: 1, paws: "rest", at: 2850 },
];

/**
 * The Lantern Yard's wall in panel 8, shoulder to shoulder, some behind on
 * the pillars: they come and go together, so they are one picture. Placed by
 * a rule, not in a row: size, height and facing vary along the wall.
 */
export const CROWD: readonly CopyPlace[] = Array.from(
  { length: 26 },
  (_, i) => {
    const vary = (k: number) => ((i * k) % 7) / 6;
    const along = 230 + i * 126 + vary(3) * 44;
    const gaps = (along - FRAME.w / 2) / PILLAR_SPAN;
    const pillar = FRAME.w / 2 + (Math.floor(gaps) + 0.5) * PILLAR_SPAN;
    const up = Math.abs(along - pillar) < 62;
    return {
      x: Math.round(up ? pillar : along),
      y: up ? WALL_TOP - 30 : WALL_TOP + 4,
      size: 0.58 + vary(5) * 0.28,
      facing: along < 1500 ? 1 : along > 2100 ? 7 : 0,
      paws: i % 4 === 2 ? "up" : "rest",
      at: 0,
    };
  },
);

/** The part of the frame the wall's crowd covers. */
export const CROWD_BOX: SceneBox = {
  x: 120,
  y: WALL_TOP - 190,
  w: 3380,
  h: 220,
};

/** Room for one of size 1, its foot at the bottom's `FOOT`. */
const ROOM = { w: 220, h: 200 };
export const FOOT = 20;

/** The part of the frame a copy's picture covers. */
export const copyBox = ({ x, y, size }: CopyPlace): SceneBox => ({
  x: Math.round(x - (ROOM.w * size) / 2),
  y: Math.round(y - (ROOM.h - FOOT) * size),
  w: Math.round(ROOM.w * size),
  h: Math.round(ROOM.h * size),
});

export const copyPicture = (i: number) => `gardens-copy-${i + 1}`;
