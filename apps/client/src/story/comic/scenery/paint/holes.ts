/**
 * Pangrove's dig among the Old Columns (chapter 1): eleven of its twelve
 * neat holes, in rows (`columns-holes`, over columns.ts). The twelfth, the
 * one it comes up out of, is the panel's own (`vale-hole`).
 */
import { FRAME } from "../vale-frame";
import type { Ctx } from "./brush";
import { HOLE_SIZE, hole } from "./hole";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;

/** Each hole's middle and size, the farthest row first. */
export const HOLES: readonly (readonly [x: number, y: number, k: number])[] = [
  [0.345, 0.752, 0.11],
  [0.4, 0.748, 0.11],
  [0.455, 0.75, 0.11],
  [0.51, 0.747, 0.11],
  [0.565, 0.751, 0.11],
  [0.737, 0.8, 0.15],
  [0.435, 0.806, 0.16],
  [0.497, 0.803, 0.16],
  [0.558, 0.807, 0.16],
  [0.315, 0.888, 0.22],
  [0.69, 0.892, 0.22],
];

function holes(c: Ctx) {
  for (const [x, y, k] of HOLES) {
    c.save();
    c.translate(W * x - (HOLE_SIZE.w / 2) * k, H * y - HOLE_SIZE.h * 0.52 * k);
    c.scale(k, k);
    hole(c);
    c.restore();
  }
}

export const HOLES_SET = {
  id: "holes",
  pictures: {
    "columns-holes": { w: W, h: H, scale: DEN_SCALE, paint: holes },
  },
} satisfies ScenerySet;
