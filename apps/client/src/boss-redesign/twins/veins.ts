// The lightning in a bell: three ways it runs, one fading into the next.
import type { Ctx } from "../kit/brush";
import { forked, paintBolts, type Bolt } from "./bolt";
import { COLORS } from "./palette";
import { bellPath, type Pre } from "./shape";

export const VEINS_BOX: [number, number, number, number] = [-46, -38, 46, 32];
export const VEINS = [0, 1, 2];

const RUNS: [number, number, number, number, number][][] = [
  [
    [-6, -26, -33, 4, 11],
    [12, -27, 34, 0, 23],
    [-22, 18, -36, 6, 5],
    [3, -30, 6, -8, 47],
    [36, 18, 22, -4, 61],
  ],
  [
    [2, -28, -24, -8, 41],
    [20, -20, 37, 10, 7],
    [-34, 12, -20, -4, 17],
    [-12, -26, -36, -8, 53],
    [30, 20, 14, 10, 67],
  ],
  [
    [-16, -22, -37, 8, 29],
    [4, -28, 27, -10, 31],
    [33, 14, 24, -2, 13],
    [20, -22, 38, 2, 37],
    [-28, 20, -16, 8, 73],
  ],
];
export function paintVeins(ctx: Ctx, pre: Pre, n: number) {
  const bolts: Bolt[] = RUNS[n].flatMap(([x0, y0, x1, y1, seed], i) =>
    forked({ x: x0, y: y0 }, { x: x1, y: y1 }, seed, i === 2 ? 0.7 : 1),
  );
  // In the bell, never past its skin.
  ctx.clip(bellPath(pre));
  paintBolts(
    ctx,
    bolts,
    COLORS[pre].spark,
    pre === "fz" ? "#fffbe0" : "#f0fbff",
  );
}

export const ARC_BOX: [number, number, number, number] = [-22, -14, 22, 14];
/** A little arc that jumps off its skin. */
export function paintArc(ctx: Ctx, pre: Pre, n: number) {
  paintBolts(
    ctx,
    forked({ x: -14, y: 3 }, { x: 14, y: -2 }, n ? 71 : 57, 0.9),
    COLORS[pre].glow,
    "#ffffff",
  );
}
