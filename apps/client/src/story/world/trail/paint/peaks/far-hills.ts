/**
 * The hills on the Peaks' horizon. One of them burns, the comic's volcano
 * with its thread of lava (story/comic/scenery/paint/peaks-sky.ts), and it
 * stands where the road ends. The others are cold, each its own shape, so
 * no two look like the same mountain come back.
 */
import {
  clamp01,
  fbm,
  grain,
  ink,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  DUSK,
  PEAKS,
  aired,
} from "../../../../comic/scenery/paint/peaks-light";
import { farCone } from "../../../../comic/scenery/paint/peaks-sky";
import { HORIZON_Y } from "../trail-camera";

/** How far below the horizon a hill's foot goes, behind the field. */
const SUNK = 8;

/** A silhouette: [across, up] from its west foot to its east foot. */
type Outline = readonly (readonly [number, number])[];
const TWIN: Outline = [
  [-1, 0],
  [-0.62, 0.2],
  [-0.36, 0.7],
  [-0.25, 0.78],
  [-0.08, 0.47],
  [0.02, 0.54],
  [0.2, 0.98],
  [0.29, 1],
  [0.56, 0.36],
  [1, 0],
];
const RIDGE: Outline = [
  [-1, 0],
  [-0.72, 0.36],
  [-0.5, 0.42],
  [-0.24, 0.78],
  [-0.06, 0.7],
  [0.2, 1],
  [0.38, 0.8],
  [0.66, 0.4],
  [1, 0],
];
const FALLEN: Outline = [
  [-1, 0],
  [-0.56, 0.3],
  [-0.3, 0.9],
  [-0.2, 1],
  [-0.06, 0.66],
  [0.12, 0.56],
  [0.24, 0.7],
  [0.52, 0.28],
  [1, 0],
];

/** The cold hills: where, how wide, how tall, how hazed. */
const COLD = [
  { x: 340, w: 640, h: 112, seed: 15, haze: 0.62, outline: TWIN },
  { x: 1180, w: 860, h: 126, seed: 25, haze: 0.58, outline: RIDGE },
  { x: 3220, w: 640, h: 108, seed: 38, haze: 0.64, outline: FALLEN },
] as const;
/** The burning one: past the Terrace's braziers from the last stop, never
 * right above one, where its lava would read as their fire. */
const BURNING = { x: 2420, w: 840, h: 152, seed: 28, haze: 0.54 } as const;

/** How high an outline stands at `u`, its corners worn round. */
function heightAt(outline: Outline, u: number) {
  const at = (v: number) => {
    const i = outline.findIndex(([a]) => a >= v);
    if (i <= 0) return 0;
    const [a, p] = outline[i - 1],
      [b, q] = outline[i];
    return p + ((q - p) * (v - a)) / (b - a);
  };
  return (at(u - 0.05) + at(u - 0.02) + at(u + 0.02) + at(u + 0.05)) / 4;
}

function coldHill(c: Ctx, hill: (typeof COLD)[number]) {
  const { x, w, h, seed, haze, outline } = hill;
  const foot = HORIZON_Y + SUNK,
    top = foot - h;
  const pts: [number, number][] = Array.from({ length: 91 }, (_, i) => {
    const u = -1 + i / 45;
    const rough = (fbm(u * 7, 1, seed, 3) - 0.5) * h * 0.08 * (1 - Math.abs(u));
    return [x + (u * w) / 2, foot - heightAt(outline, u) * h + rough];
  });
  trace(c, pts);
  grain(c, { x: x - w / 2, y: top - 8, w, h: h + 12 }, 3, (tx, ty) => {
    const u = ((tx - x) / w) * 2;
    // Which way the slope turns: the low sun lights what falls west.
    const turn = heightAt(outline, u + 0.06) - heightAt(outline, u - 0.06);
    const down = clamp01((ty - top) / h);
    const gully = fbm((tx - x) / (16 + down * 26), ty / 90, seed + 1, 3);
    return [
      ...aired(
        DUSK,
        PEAKS.basalt,
        clamp01(turn * 2.4 + 0.5) * 0.7 - 0.45 + (gully - 0.5) * 0.55,
        haze + down * down * (0.94 - haze) * 0.8,
      ),
      255,
    ];
  });
  trace(c, pts);
  ink(c, 1.4, 0.28 * (1 - haze));
}

export function farHills(c: Ctx) {
  for (const hill of COLD) coldHill(c, hill);
  const { haze, ...volcano } = BURNING;
  farCone(c, { ...volcano, foot: HORIZON_Y + SUNK, far: haze }, DUSK);
}
