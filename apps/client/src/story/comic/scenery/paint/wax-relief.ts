/**
 * Wax with a real shape (chapter 6): a height over the rock behind it, built
 * up run by run, then lit as one soft mass. Runs melt into each other where
 * they meet, bulge where a drip stopped, and hang over what is under them.
 * For wax seen from close by; peaks-wax.ts paints it from afar.
 */
import {
  INK_WARM,
  clamp01,
  fbm,
  mix,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { PEAKS, type PeaksLight } from "./peaks-light";
import { waxColour } from "./peaks-wax";

/** One texel, in the frame's units: half a pixel at DEN_SCALE, so its edges
 *  come out smooth. */
const CELL = 0.625;
/** How wide its outline is, in texels. */
const LINE = 3;

/** One run of wax: down a wandering line, ending in a bead. */
export interface WaxRun {
  /** Its middle at height `y`. */
  x(y: number): number;
  from: number;
  to: number;
  /** Half its width at `t` of the way down, and how far it stands out. */
  half(t: number): number;
  thick: number;
  /** How much the bead at its end swells: 0 for none (it runs into a pool). */
  bead: number;
}

/** A height map over a box of the picture. */
export class WaxRelief {
  readonly w: number;
  readonly h: number;
  private readonly up: Float32Array;

  constructor(
    readonly box: { x: number; y: number; w: number; h: number },
    /** The shape under the wax, standing toward us: the steps it lies on. */
    private readonly under: (y: number) => number,
  ) {
    this.w = Math.ceil(box.w / CELL);
    this.h = Math.ceil(box.h / CELL);
    this.up = new Float32Array(this.w * this.h);
  }

  /** Lay wax `height(x, y)` thick over [x0, x1] × [y0, y1]; it melts in. */
  lay(
    [x0, x1, y0, y1]: readonly [number, number, number, number],
    height: (x: number, y: number) => number,
    melt = 9,
  ) {
    const { box, w, h, up } = this;
    const px = (v: number, max: number) =>
      Math.min(max, Math.max(0, Math.round(v / CELL)));
    for (let j = px(y0 - box.y, h); j < px(y1 - box.y, h); j++)
      for (let i = px(x0 - box.x, w); i < px(x1 - box.x, w); i++) {
        const b = height(box.x + i * CELL, box.y + j * CELL);
        if (b <= 0) continue;
        const at = j * w + i,
          a = up[at];
        // The higher of the two, rounded where they are nearly level.
        const near = a > 0 ? Math.max(0, melt - Math.abs(a - b)) : 0;
        up[at] = Math.max(a, b) + (near * near) / (4 * melt);
      }
  }

  run(r: WaxRun) {
    const long = r.to - r.from;
    const wide = Math.max(...[0, 0.25, 0.5, 0.75, 1].map((t) => r.half(t)));
    const xs = Array.from({ length: 13 }, (_, i) =>
      r.x(r.from + (i / 12) * long),
    );
    const reach = wide * (1.2 + r.bead);
    this.lay(
      [
        Math.min(...xs) - reach,
        Math.max(...xs) + reach,
        r.from - 4,
        r.to + reach,
      ],
      (x, y) => {
        const t = clamp01((y - r.from) / long);
        const end = r.half(1) * (1 + r.bead);
        const mid = r.x(Math.min(y, r.to));
        // The bead: round, hanging at the end, its neck a little thinner.
        const down = y - (r.to - end * 0.2);
        const round = 1 - ((x - mid) / end) ** 2 - (down / (end * 1.25)) ** 2;
        const bead =
          r.bead && round > 0 ? Math.sqrt(round) * r.thick * (1 + r.bead) : 0;
        if (y > r.to) return bead;
        const half = r.half(t) * (1 - r.bead * 0.35 * t);
        const u = (x - mid) / half;
        // With no bead it sinks into the pool it runs to.
        const sinks = r.bead ? 1 : clamp01((1 - t) * 7) ** 0.7;
        // It swells out of what it runs from.
        const comes = clamp01((y - r.from) / 16) ** 0.6;
        const body =
          u * u < 1 ? Math.sqrt(1 - u * u) * r.thick * sinks * comes : 0;
        return Math.max(body, bead);
      },
    );
  }

  private at(i: number, j: number) {
    if (i < 0 || j < 0 || i >= this.w || j >= this.h) return 0;
    return this.up[j * this.w + i];
  }

  /** A box blur of `from`, `r` texels out, twice: soft enough for a shade. */
  private blurred(from: Float32Array, r: number) {
    const { w, h } = this;
    let src = from;
    for (let pass = 0; pass < 4; pass++) {
      const across = pass % 2 === 0;
      const out = new Float32Array(w * h);
      const [lines, long, step, next] = across ? [h, w, 1, w] : [w, h, w, 1];
      for (let l = 0; l < lines; l++) {
        let sum = 0;
        for (let k = -r; k < long; k++) {
          if (k + r < long) sum += src[l * next + (k + r) * step];
          if (k - r - 1 >= 0) sum -= src[l * next + (k - r - 1) * step];
          if (k >= 0) out[l * next + k * step] = sum / (2 * r + 1);
        }
      }
      src = out;
    }
    return src;
  }

  /** Which bare texels lie within its outline's width of the wax. */
  private rim(mask: Float32Array) {
    const { w, h } = this;
    const out = new Uint8Array(w * h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (mask[j * w + i]) continue;
        for (let dj = -LINE; dj <= LINE && !out[j * w + i]; dj++)
          for (let di = -LINE; di <= LINE; di++) {
            const x = i + di,
              y = j + dj;
            if (x < 0 || y < 0 || x >= w || y >= h) continue;
            if (di * di + dj * dj <= LINE * LINE && mask[y * w + x]) {
              out[j * w + i] = 1;
              break;
            }
          }
      }
    return out;
  }

  /**
   * Paint it. `wet`: 0 set hard, 1 running (a gloss, and light in it).
   * `bare`: no outline (it lies on wax it is one with).
   */
  paint(
    c: Ctx,
    light: PeaksLight,
    o: { wet: number; seed: number; shade?: number; bare?: boolean },
  ) {
    const { w, h, up, box } = this;
    const { wet, seed, shade = 0.5 } = o;
    const mask = up.map((v) => (v > 0 ? 1 : 0));
    const cast = this.blurred(mask, 14);
    const around = this.blurred(up, 18);
    const near = this.rim(mask);
    const top = (i: number, j: number) => {
      const v = this.at(i, j);
      return v > 0 ? v + this.under(box.y + j * CELL) : v;
    };
    const paintAt = (x: number, y: number): RGBA => {
      const i = Math.round((x - box.x) / CELL),
        j = Math.round((y - box.y) / CELL);
      const v = this.at(i, j);
      if (v <= 0) {
        // Its outline, drawn just outside it; then the shade it throws.
        if (!o.bare && near[j * w + i]) return [...INK_WARM, 205];
        const si = Math.min(w - 1, Math.max(0, i - 20)),
          sj = Math.min(h - 1, Math.max(0, j - 14));
        return [30, 14, 34, 255 * shade * clamp01(cast[sj * w + si] * 1.3)];
      }
      const slope = (a: number, b: number, self: number) =>
        ((b > 0 ? b : self) - (a > 0 ? a : self)) / (2 * CELL);
      const self = top(i, j);
      const dx = slope(top(i - 1, j), top(i + 1, j), self),
        dy = slope(top(i, j - 1), top(i, j + 1), self);
      const n = 1 / Math.hypot(dx, dy, 1);
      // The light: from the west, high, a little before us.
      const lit = (dx * 0.52 + dy * 0.6 + 0.6) * n;
      // Creases hold their shade; a high back stands clear of it.
      const crease = clamp01((around[j * w + i] - v) / 16);
      const grainy = (fbm(x / 26, y / 34, seed, 3) - 0.5) * 0.1;
      const k = (lit - 0.62) * 0.92 - crease * 0.42 + grainy;
      let col: RGB = waxColour(light, k, 0);
      // Thin wax lets the warm rock and the light through.
      const thin = clamp01(1 - v / 15);
      col = mix(col, PEAKS.waxShade, thin * 0.34);
      if (wet) col = mix(col, PEAKS.flame, wet * (0.12 + thin * 0.2));
      const shine = clamp01((dx * 0.36 + dy * 0.44 + 0.82) * n);
      const gloss = shine ** (wet ? 34 : 18) * (wet ? 0.85 * wet : 0.2);
      return [...mix(col, [255, 248, 226], gloss), 255];
    };
    texture(c, box.x, box.y, box.w, box.h, CELL, paintAt);
  }
}
type RGBA = [number, number, number, number];
