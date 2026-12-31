import {
  type Ctx,
  type RGB,
  W,
  H,
  WALL_FOOT,
  valueNoise,
  clamp01,
  texture,
} from "./kit";

/**
 * Wind-piled drifts of sand or snow along an open court's left, right and
 * front edges, where the ground runs on past them: they show how far a
 * fighter can go. The drifts are a field of heights, wandering, high here and
 * low there; only their sunlight and their shade are laid over the ground
 * already painted, so its grain and ripples run on over them. The floor, the
 * apron and the surround all lay the same field, so they meet.
 */
export interface DriftLook {
  /** The slope facing the sun, and the crest. */
  sun: RGB;
  /** The slope facing away, and the shadow past it. */
  shade: RGB;
  /** How strong the light and the shade lie on the ground, 0–1. */
  sunAlpha: number;
  shadeAlpha: number;
  /**
   * Fresh ground under the drifts, where the court's own light stops at its
   * edge and would show as a line (Frostbite Lake's morning grade).
   */
  bed?: (x: number, y: number) => RGB;
}

/** How high the drifts stand at most (world px). */
const HIGH = 30;
/** From the crest to the inner and the outer foot (px across the edge). */
const INNER = 32,
  OUTER = 50;
/** Where the crest runs: a little inside the edge, past a fighter's feet. */
const CREST = -4;
/** The sun: the upper left. */
const SX = -0.72,
  SY = -0.69;
/** How far the longest shadow falls. */
const FALL = 30;

const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** The smaller of two, rounded where they are near each other. */
const softMin = (a: number, b: number, k: number) => {
  const h = clamp01(0.5 + (b - a) / (2 * k));
  return b + (a - b) * h - k * h * (1 - h);
};

/** The drifts' height at a point of the world. */
function height(x: number, y: number) {
  const inward = softMin(Math.min(x, W - x), H - y, 90);
  if (inward > 60 || inward < -80) return 0;
  const wander =
    (valueNoise(x / 130, y / 130, 1311) - 0.5) * 17 +
    (valueNoise(x / 38, y / 38, 1313) - 0.5) * 7;
  const e = -inward - CREST + wander;
  const broad = 0.75 + valueNoise(x / 170, y / 170, 1317) * 0.6;
  const up = e < 0 ? 1 + e / (INNER * broad) : 1 - e / (OUTER * broad);
  if (up <= 0) return 0;
  // Round at the feet, a soft crest; heaps and saddles along it.
  const heap = 0.62 + smooth(0.2, 0.8, valueNoise(x / 88, y / 88, 1319)) * 0.38;
  const lumps = (valueNoise(x / 13, y / 13, 1321) - 0.5) * 0.09;
  return HIGH * heap * (smooth(0, 1.12, up) + lumps * up);
}

/** The strips (world px: x, y, w, h) that hold the drifts: left, right, front. */
const REACH = 84;
const STRIPS = [
  [-REACH, WALL_FOOT - 6, REACH + 100, H - WALL_FOOT + 6 + REACH],
  [W - 100, WALL_FOOT - 6, REACH + 100, H - WALL_FOOT + 6 + REACH],
  [100, H - 100, W - 200, REACH + 100],
] as const;

/** The bed under the drifts: whole at the court's edge, gone at their feet. */
function layBed(c: Ctx, bed: (x: number, y: number) => RGB, cell: number) {
  for (const [x0, y0, w, h] of STRIPS)
    texture(c, x0, y0, w, h, cell, (x, y) => {
      const inward = softMin(Math.min(x, W - x), H - y, 90);
      const [r, g, b] = bed(x, y);
      const a = smooth(66, 6, inward) * smooth(-78, -14, inward);
      return [r, g, b, Math.round(a * 255)];
    });
}

/** The drifts' light and shade over the ground, at `cell` px a texel. */
export function courtDrifts(c: Ctx, look: DriftLook, cell: number) {
  if (look.bed) layBed(c, look.bed, cell);
  for (const [x0, y0, w, h] of STRIPS) {
    // Every height once, with room round the strip for slopes and shadows.
    const pad = Math.ceil(FALL / cell) + 1;
    const cols = Math.ceil(w / cell) + 2 * pad,
      rows = Math.ceil(h / cell) + 2 * pad;
    const field = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++)
        field[j * cols + i] = height(
          x0 + (i - pad + 0.5) * cell,
          y0 + (j - pad + 0.5) * cell,
        );
    texture(c, x0, y0, w, h, cell, (x, y) => {
      const i = Math.round((x - x0) / cell - 0.5) + pad,
        j = Math.round((y - y0) / cell - 0.5) + pad;
      const at = (di: number, dj: number) => field[(j + dj) * cols + i + di];
      const here = at(0, 0);
      const gx = (at(1, 0) - at(-1, 0)) / (2 * cell),
        gy = (at(0, 1) - at(0, -1)) / (2 * cell);
      const facing = -(gx * SX + gy * SY);
      // Its shadow: what stands between here and the low sun.
      let hidden = 0;
      for (let d = 6; d <= FALL; d += 5) {
        const over =
          at(Math.round((SX * d) / cell), Math.round((SY * d) / cell)) -
          here -
          d * 0.5;
        hidden = Math.max(hidden, over);
      }
      const top = smooth(HIGH * 0.38, HIGH * 0.85, here);
      const lit = clamp01(facing * 1.05) + top * 0.42;
      const dark = clamp01(
        Math.max(-facing * 0.95, smooth(0, 12, hidden) * 0.5),
      );
      const net = lit * look.sunAlpha - dark * look.shadeAlpha;
      const [r, g, b] = net > 0 ? look.sun : look.shade;
      return [r, g, b, Math.round(clamp01(Math.abs(net)) * 255)];
    });
  }
}
