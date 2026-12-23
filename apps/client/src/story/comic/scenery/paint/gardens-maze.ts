/** Inkwell Gardens' hedge maze on its hill (gardens-hill.ts). */
import { clamp01, css, hash01, ink, mix, trace, type Ctx } from "./brush";
import { GARDEN } from "./gardens-palette";
import { across, at, type Bend } from "./gardens-hill";
import type { Garden } from "./gardens-lamps";
import { catEyes, leafEdge, leafage } from "./gardens-plants";

/** How tall the maze stands. */
const HEDGE_H = 74;

export interface Hedge {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  /** Where along it (0 to 1) cats' eyes look out. */
  eyes?: readonly number[];
}

/** Walls of the maze, in parts of the picture's width at their own depth. */
export const MAZE: readonly Hedge[] = (() => {
  const rows: Hedge[] = [];
  const THICK = 0.045;
  const row = (
    z: number,
    spans: readonly (readonly [number, number, number?])[],
  ) => {
    for (const [a, b, eye] of spans)
      rows.push({
        x0: across(a, z),
        x1: across(b, z),
        z0: z,
        z1: z + THICK,
        eyes: eye === undefined ? undefined : [eye],
      });
  };
  row(1.32, [
    [0.475, 0.555, 0.7],
    [0.585, 0.675, 0.3],
  ]);
  row(1.48, [
    [0.475, 0.52],
    [0.55, 0.625, 0.55],
    [0.645, 0.672],
  ]);
  row(1.66, [
    [0.478, 0.575, 0.35],
    [0.605, 0.668],
  ]);
  row(1.86, [
    [0.48, 0.505],
    [0.53, 0.64],
  ]);
  row(2.08, [[0.482, 0.662]]);
  // The runs that go up the hill, joining the rows.
  const run = (part: number, z0: number, z1: number) =>
    rows.push({
      x0: across(part, z0) - 24,
      x1: across(part, z0) + 24,
      z0,
      z1,
    });
  run(0.481, 1.36, 1.98);
  run(0.669, 1.36, 1.98);
  run(0.61, 1.36, 1.5);
  run(0.535, 1.52, 1.68);
  run(0.632, 1.7, 1.88);
  run(0.575, 1.9, 2.1);
  return rows;
})();

export function hedge(c: Ctx, h: Hedge, seed: number, lamps: Garden) {
  const far = clamp01((h.z0 - 1) / 1.5);
  const quad = (pts: readonly Bend[], box = pts) => {
    trace(c, pts);
    return {
      x: Math.min(...box.map((p) => p[0])),
      y: Math.min(...box.map((p) => p[1])),
      w: Math.max(...box.map((p) => p[0])) - Math.min(...box.map((p) => p[0])),
      h: Math.max(...box.map((p) => p[1])) - Math.min(...box.map((p) => p[1])),
    };
  };
  const face = (
    pts: readonly Bend[],
    light: (
      x: number,
      y: number,
      b: { x: number; y: number; w: number; h: number },
    ) => number,
    k: number,
  ) => {
    trace(c, pts);
    c.fillStyle = css(GARDEN.hedge);
    c.fill();
    const b = quad(pts);
    leafage(c, b, seed + k, 9 / h.z0, (x, y) => light(x, y, b));
    trace(c, pts);
    ink(c, 1.5, 0.5);
  };
  const A = at(h.x0, h.z0),
    B = at(h.x1, h.z0),
    At = at(h.x0, h.z0, HEDGE_H),
    Bt = at(h.x1, h.z0, HEDGE_H),
    Ct = at(h.x1, h.z1, HEDGE_H),
    Dt = at(h.x0, h.z1, HEDGE_H);
  // The side the eye sees: the one toward the middle of the picture.
  if (Dt[0] > At[0]) face([A, At, Dt, at(h.x0, h.z1)], () => 0.6, 1);
  if (Ct[0] < Bt[0]) face([B, Bt, Ct, at(h.x1, h.z1)], () => 0.14, 1);
  // The front, dark to its foot; the top, silver.
  face([A, B, Bt, At], (_, y, b) => 0.4 - ((y - b.y) / b.h) * 0.4, 2);
  face([At, Bt, Ct, Dt], () => 0.8, 3);
  leafEdge(
    c,
    At,
    Bt,
    7 / h.z0 + 2,
    seed,
    mix(GARDEN.hedgeLit, GARDEN.hedge, 0.35),
  );
  if (far > 0) {
    trace(c, [A, B, Bt, Ct, Dt, At]);
    c.fillStyle = css(GARDEN.mist, far * 0.2);
    c.fill();
  }
  for (const e of h.eyes ?? [])
    lamps.add(
      "always",
      catEyes(
        c,
        A[0] + (B[0] - A[0]) * e,
        A[1] - (HEDGE_H / h.z0) * 0.52,
        11 / h.z0,
        (hash01(seed) - 0.5) * 0.2,
      ),
    );
}
