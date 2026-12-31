/**
 * Light laid over a painting: a map of how much of each color falls where,
 * and the painting multiplied by it. Every place in the finale's hall is
 * painted once, plainly lit; its dim night and its waking are two maps over
 * the same stone and wood (light.ts).
 */
import type { Ctx, RGB } from "../../../../comic/scenery/paint/brush";

/** A soft round of light: where, how far, its color, how strong (1: as
 *  painted; the hall's own dark is under it). */
export interface Glow {
  x: number;
  y: number;
  rx: number;
  ry: number;
  col: RGB;
  power: number;
}

/** What a full channel of the map stands for: this much of the painting. */
const GAIN = 2.4;
/** The map's pixels per unit: light is soft, it needs few. */
const FINE = 0.25;
/** Above this a color bends toward white instead of being cut off. */
const KNEE = 196;

export class LightMap {
  private readonly g: Ctx;
  constructor(
    private readonly w: number,
    private readonly h: number,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(w * FINE);
    canvas.height = Math.ceil(h * FINE);
    const g = canvas.getContext("2d");
    if (!g) throw new Error(`trail: no 2D context for a ${w}×${h} light map`);
    g.scale(FINE, FINE);
    this.g = g;
  }

  /** The dark everything lies in: `at(x)` gives each column's own color of
   *  light, in parts of 1. */
  dark(at: (x: number) => readonly [number, number, number]) {
    for (let x = 0; x < this.w; x += 4) {
      const [r, g, b] = at(x).map((v) => Math.round((v / GAIN) * 255));
      this.g.fillStyle = `rgb(${r},${g},${b})`;
      this.g.fillRect(x, -30, 8, this.h + 60);
    }
  }

  /** Light added; none is taken away where two meet. */
  add(...glows: readonly Glow[]) {
    const { g } = this;
    g.save();
    g.globalCompositeOperation = "lighter";
    for (const { x, y, rx, ry, col, power } of glows) {
      g.save();
      g.translate(x, y);
      g.scale(1, ry / rx);
      const fall = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      for (const [at, a] of [
        [0, 1],
        [0.2, 0.86],
        [0.45, 0.5],
        [0.7, 0.18],
        [1, 0],
      ] as const) {
        const [r, gr, b] = col.map((v) =>
          Math.round(Math.min(255, (v * a * power) / GAIN)),
        );
        fall.addColorStop(at, `rgb(${r},${gr},${b})`);
      }
      g.fillStyle = fall;
      g.fillRect(-rx, -rx, rx * 2, rx * 2);
      g.restore();
    }
    g.restore();
  }

  /** Dark again: a shade over the map, 0 to 1 at each stop down it. */
  shade(stops: readonly (readonly [y: number, a: number])[]) {
    const { g } = this;
    const from = stops[0][0],
      to = stops[stops.length - 1][0];
    const fall = g.createLinearGradient(0, from, 0, to);
    for (const [y, a] of stops)
      fall.addColorStop((y - from) / (to - from), `rgba(8,6,16,${a})`);
    g.fillStyle = fall;
    g.fillRect(0, from, this.w, to - from + 20);
  }

  /** Light the painting on `c` by this map, from `edge(y)` east. */
  light(c: Ctx, edge: (y: number) => number) {
    const { a: k } = c.getTransform();
    const { width, height } = c.canvas;
    const full = document.createElement("canvas");
    full.width = width;
    full.height = height;
    const f = full.getContext("2d", { willReadFrequently: true });
    if (!f) throw new Error("trail: no 2D context to lay the light with");
    f.imageSmoothingQuality = "high";
    // The browser dithers each round of light; so many add up to a weave.
    f.filter = `blur(${5 * k}px)`;
    f.drawImage(this.g.canvas, 0, 0, this.w * k, this.h * k);
    const map = f.getImageData(0, 0, width, height).data;
    const painting = c.getImageData(0, 0, width, height);
    const px = painting.data;
    for (let row = 0; row < height; row++) {
      const from = Math.max(0, Math.round(edge(row / k) * k));
      for (let i = (row * width + from) * 4; i < (row + 1) * width * 4; i += 4)
        for (let ch = 0; ch < 3; ch++)
          px[i + ch] = bend((px[i + ch] * map[i + ch] * GAIN) / 255);
    }
    c.putImageData(painting, 0, 0);
    full.width = full.height = this.g.canvas.width = this.g.canvas.height = 0;
  }
}

const bend = (v: number) =>
  v <= KNEE ? v : 255 - (255 - KNEE) * Math.exp(-(v - KNEE) / (255 - KNEE));
