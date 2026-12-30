/**
 * How fire that is worked out dot by dot looks: the game's colors from smoke
 * to a near-white heart, and the clouds its rim and its heat waver by. What
 * burns, and where, is said by whoever uses it (fireball.ts, fire-trail.ts).
 */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { newCanvas } from "../../../engine/paint";
import { clamp, mix } from "../../../engine/time";

/** From smoke to the heart: how hot, and its color. */
const HEAT: readonly (readonly [number, number, number, number])[] = [
  [0, 92, 70, 66],
  [0.1, 150, 62, 34],
  [0.22, 236, 84, 24],
  [0.42, 255, 134, 34],
  [0.64, 255, 194, 62],
  [0.84, 255, 238, 150],
  [1, 255, 252, 232],
];
const STEPS = 512;

/** Every heat's color, `STEPS` of them. */
function heatTable() {
  return Uint8ClampedArray.from({ length: STEPS * 3 }, (_, i) => {
    const heat = Math.floor(i / 3) / (STEPS - 1),
      above = Math.max(
        1,
        HEAT.findIndex(([at]) => at >= heat),
      ),
      [low, high] = [HEAT[above - 1], HEAT[above]];
    return mix(
      low[1 + (i % 3)],
      high[1 + (i % 3)],
      (heat - low[0]) / (high[0] - low[0]),
    );
  });
}
const TILE = 256;
/** Soft clouds from 0 to 1 on a tile that repeats. */
export function cloudTile(seed: number) {
  const luck = rng(seed),
    sum = new Float32Array(TILE * TILE);
  for (const [cells, much] of [
    [8, 0.55],
    [16, 0.28],
    [32, 0.17],
  ] as const) {
    const knots = Array.from({ length: cells * cells }, () => luck()),
      knot = (x: number, y: number) => knots[(y % cells) * cells + (x % cells)],
      soft = (k: number) => k * k * (3 - 2 * k);
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++) {
        const [u, v] = [(x * cells) / TILE, (y * cells) / TILE],
          [i, j] = [Math.floor(u), Math.floor(v)],
          [p, q] = [soft(u - i), soft(v - j)];
        sum[y * TILE + x] +=
          much *
          mix(
            mix(knot(i, j), knot(i + 1, j), p),
            mix(knot(i, j + 1), knot(i + 1, j + 1), p),
            q,
          );
      }
  }
  const dot = (i: number, j: number) =>
    sum[(j & (TILE - 1)) * TILE + (i & (TILE - 1))];
  return (x: number, y: number) => {
    const [i, j] = [Math.floor(x), Math.floor(y)],
      [p, q] = [x - i, y - j];
    return (
      (dot(i, j) * (1 - p) + dot(i + 1, j) * p) * (1 - q) +
      (dot(i, j + 1) * (1 - p) + dot(i + 1, j + 1) * p) * q
    );
  };
}

const COLORS = heatTable();

/** A patch of a picture, in dots. */
export interface Patch {
  left: number;
  top: number;
  wide: number;
  tall: number;
}
/** What burns at a dot: how hot, and how much of it is seen, 0 to 1. */
export interface Burns {
  heat: number;
  seen: number;
}
/** The patch round discs that burn, with so much room for tongues. */
export function patchRound(
  discs: readonly { x: number; y: number; r: number }[],
  room: number,
): Patch {
  const left = Math.floor(Math.min(...discs.map((b) => b.x - b.r)) - room),
    top = Math.floor(Math.min(...discs.map((b) => b.y - b.r)) - room);
  return {
    ...{ left, top },
    wide: Math.ceil(Math.max(...discs.map((b) => b.x + b.r)) + room) - left,
    tall: Math.ceil(Math.max(...discs.map((b) => b.y + b.r)) + room) - top,
  };
}
export function paintHeat(
  { left, top, wide, tall }: Patch,
  at: (x: number, y: number) => Burns | undefined,
) {
  const { canvas, c } = newCanvas(wide, tall),
    dots = c.createImageData(wide, tall),
    { data } = dots;
  for (let j = 0; j < tall; j++)
    for (let i = 0; i < wide; i++) {
      const burns = at(left + i, top + j);
      if (!burns) continue;
      const dot = (j * wide + i) * 4,
        tone = Math.round(clamp(burns.heat) * (STEPS - 1)) * 3;
      for (let k = 0; k < 3; k++) data[dot + k] = COLORS[tone + k];
      data[dot + 3] = 255 * clamp(burns.seen);
    }
  c.putImageData(dots, 0, 0);
  return canvas;
}
