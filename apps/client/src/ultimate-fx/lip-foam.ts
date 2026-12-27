import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { hash, type G } from "../fx-kits";
import { WATER } from "../fx-bits/water";
import { POINTS, TIP, type WavePose, type WaveSlices } from "./wave-slices";

/** Where along each slice its heads of foam start. */
const STARTS = [0.15, 0.65];
const SHADE = mixColour(WATER.foam, WATER.glass, 0.45);
/** How far the ink goes round each head, once the wave is this high: round
 * smaller ones it would make a string of beads. */
const INK = 1.8,
  INKED = 60;

/**
 * The foam that a breaking wave's lip breaks into: round heads of it, tumbling
 * over the edge. Keep one and cut the next wave's foam into it.
 */
export class LipFoam {
  /** Of each head, slice after slice: x, y and radius. */
  private readonly heads: Float64Array;
  /** How much of `heads` the last wave has: none, or all its slices. */
  private size = 0;
  /** How far the ink goes round them. */
  private ink = 0;
  constructor(most: number) {
    this.heads = new Float64Array(most * STARTS.length * 3);
  }

  /** The heads on the lip of a wave cut in `n`; `bare`: it has none. */
  cut(slices: WaveSlices, pose: WavePose, n: number, bare: boolean) {
    const size = pose.high * (0.45 + 0.55 * pose.curl),
      { heads } = this,
      { x, y } = slices;
    this.size = 0;
    if (bare || size < 14) return;
    for (let i = 0, at = 0; i < n; i++) {
      const tip = i * POINTS + TIP,
        p = tip - 1,
        q = p + POINTS;
      STARTS.forEach((f, j) => {
        const k = (pose.time * 2.2 + hash(i * 5.1 + j)) % 1;
        heads[at++] = x[p] + (x[q] - x[p]) * f + (x[tip] - x[p]) * k;
        heads[at++] = y[p] + (y[q] - y[p]) * f + (y[tip] - y[p]) * k;
        heads[at++] =
          size * (0.095 + 0.07 * hash(i * 2.3 + j)) * (1.1 - 0.35 * k);
      });
    }
    this.size = n * STARTS.length * 3;
    this.ink = INK * smoothstep(0.35 * INKED, INKED, size);
  }

  /** The heads of slice `i`: their ink, their shade, then their white tops. */
  draw(g: G, i: number, alpha: number) {
    if (!this.size) return;
    const { heads, ink } = this,
      each = STARTS.length * 3,
      from = i * each,
      end = from + each;
    if (ink > 0) {
      g.fillStyle(WATER.ink, alpha);
      for (let h = from; h < end; h += 3)
        g.fillCircle(heads[h], heads[h + 1], heads[h + 2] + ink);
    }
    g.fillStyle(SHADE, alpha);
    for (let h = from; h < end; h += 3)
      g.fillCircle(heads[h], heads[h + 1], heads[h + 2]);
    g.fillStyle(WATER.white, alpha);
    for (let h = from; h < end; h += 3) {
      const r = heads[h + 2];
      g.fillCircle(heads[h] - r * 0.2, heads[h + 1] - r * 0.25, r * 0.72);
    }
  }

  /** Whether (`px`, `py`) is under one of them. */
  covers(px: number, py: number) {
    const { heads, size } = this;
    for (let h = 0; h < size; h += 3) {
      const dx = heads[h] - px,
        dy = heads[h + 1] - py,
        r = heads[h + 2];
      if (dx * dx + dy * dy < r * r) return true;
    }
    return false;
  }
}
