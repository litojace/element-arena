/**
 * What a balloon must not cover in a panel, on a grid of `CELL` px squares:
 * faces most of all, then bodies, hands and what they hold, lettered sound
 * and the caption. Read from the panel's own stills where the camera rests.
 */
import type { Point } from "./balloon-outline";

export const CELL = 4;
const FACE = 1;
const BODY = 0.3;
const WORDS = 1.4;
const THING = 0.12;
/** The head's share of a figure, from its crown down. */
const HEAD_SHARE = 0.46;
const SOLID = 110;

export interface Figure {
  who: string;
  /** Its solid cells. */
  covers(p: Point): boolean;
  /** About where its mouth is. */
  mouth: Point;
  /** Its head's crown. */
  crown: Point;
}

export interface PanelMap {
  width: number;
  height: number;
  figures: Map<string, Figure>;
  /** The weight covered by a strip of row `y` from `x0` to `x1`, in px². */
  strip(y: number, x0: number, x1: number): number;
}

type Rect = { left: number; top: number; width: number; height: number };

export function mapPanel(panel: HTMLElement): PanelMap {
  const width = panel.clientWidth,
    height = panel.clientHeight;
  const across = Math.ceil(width / CELL),
    down = Math.ceil(height / CELL);
  const weight = new Float32Array(across * down);
  const origin = panel.getBoundingClientRect();
  const rectOf = (e: Element): Rect => {
    const r = e.getBoundingClientRect();
    return {
      left: r.left - origin.left - panel.clientLeft,
      top: r.top - origin.top - panel.clientTop,
      width: r.width,
      height: r.height,
    };
  };
  const mark = (col: number, row: number, w: number) => {
    const i = row * across + col;
    if (weight[i] < w) weight[i] = w;
  };
  const block = (r: Rect, w: number, grow = 0) => {
    for (
      let y = Math.max(0, Math.floor((r.top - grow) / CELL));
      y < Math.min(down, (r.top + r.height + grow) / CELL);
      y++
    )
      for (
        let x = Math.max(0, Math.floor((r.left - grow) / CELL));
        x < Math.min(across, (r.left + r.width + grow) / CELL);
        x++
      )
        mark(x, y, w);
  };
  /** A picture's solid cells in the panel. */
  const solid = (canvas: HTMLCanvasElement) => {
    const r = rectOf(canvas);
    const small = document.createElement("canvas");
    small.width = across;
    small.height = down;
    const g = small.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(canvas, r.left / CELL, r.top / CELL, r.width / CELL, r.height / CELL);
    const data = g.getImageData(0, 0, across, down).data;
    return (col: number, row: number) =>
      col >= 0 && row >= 0 && col < across && row < down &&
      data[(row * across + col) * 4 + 3] >= SOLID;
  };
  const figures = new Map<string, Figure>();
  for (const canvas of Array.from(
    panel.querySelectorAll<HTMLCanvasElement>("canvas.sc-actor"),
  )) {
    if (Number(canvas.style.opacity || 1) < 0.1) continue;
    const is = solid(canvas);
    let top = down, foot = 0;
    for (let y = 0; y < down; y++) {
      let run = 0;
      for (let x = 0; x < across; x++) if (is(x, y)) run++;
      if (run >= 2) {
        top = Math.min(top, y);
        foot = y;
      }
    }
    if (top >= foot) continue;
    // A figure cut by the panel's foot is taller than what shows.
    const r = rectOf(canvas);
    const tall = Math.max(foot - top, ((r.top + r.height) / CELL - top) * 0.9);
    const chin = top + tall * HEAD_SHARE;
    let sum = 0, count = 0;
    for (let y = top; y <= foot; y++)
      for (let x = 0; x < across; x++)
        if (is(x, y)) {
          mark(x, y, y <= chin ? FACE : BODY);
          if (y <= chin && y > top + tall * 0.12) {
            sum += x;
            count++;
          }
        }
    const x = ((count ? sum / count : 0) + 0.5) * CELL;
    figures.set(canvas.dataset.who!, {
      who: canvas.dataset.who!,
      covers: (p) => is(Math.floor(p.x / CELL), Math.floor(p.y / CELL)),
      mouth: { x, y: (top + tall * HEAD_SHARE * 0.72) * CELL },
      crown: { x, y: top * CELL },
    });
  }
  for (const canvas of Array.from(
    panel.querySelectorAll<HTMLCanvasElement>("canvas.sc-prop"),
  )) {
    const is = solid(canvas);
    for (let y = 0; y < down; y++)
      for (let x = 0; x < across; x++) if (is(x, y)) mark(x, y, THING);
  }
  for (const words of Array.from(panel.querySelectorAll(".sc-lettered")))
    block(rectOf(words), WORDS, 4);
  for (const words of Array.from(panel.querySelectorAll(".sc-you")))
    block(rectOf(words), WORDS);
  for (const words of Array.from(panel.querySelectorAll<HTMLElement>(".sc-sound")))
    if (!words.matches(".is-drift, .is-brief")) block(rectOf(words), WORDS);
  const caption = panel.querySelector(".sc-caption");
  if (caption) {
    const range = document.createRange();
    range.selectNodeContents(caption);
    for (const line of Array.from(range.getClientRects()))
      block(
        {
          left: line.left - origin.left - panel.clientLeft,
          top: line.top - origin.top - panel.clientTop,
          width: line.width,
          height: line.height,
        },
        WORDS,
        2,
      );
  }
  // Each row's running sum, so a strip is one subtraction.
  const sums = new Float32Array((across + 1) * down);
  for (let y = 0; y < down; y++)
    for (let x = 0; x < across; x++)
      sums[y * (across + 1) + x + 1] =
        sums[y * (across + 1) + x] + weight[y * across + x];
  const clampCol = (x: number) => Math.min(across, Math.max(0, Math.round(x / CELL)));
  return {
    width,
    height,
    figures,
    strip(y, x0, x1) {
      const row = Math.floor(y / CELL);
      if (row < 0 || row >= down) return 0;
      const base = row * (across + 1);
      return (sums[base + clampCol(x1)] - sums[base + clampCol(x0)]) * CELL * CELL;
    },
  };
}
