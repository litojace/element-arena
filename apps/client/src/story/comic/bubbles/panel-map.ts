/**
 * What a panel shows, on a grid of small squares: where each figure's face
 * and body are, the lettered sounds, the caption and the props, and how bad
 * it is to cover each. Read from the panel as it stands once its camera has
 * come to rest (at-rest.ts).
 */
import { SOLID_ALPHA } from "../figure-box";
import type { Point } from "./oval";

/** The grid's squares, px. */
const CELL = 4;
/** How bad covering a px² is, by what is there. */
const WEIGHT = { words: 1.4, face: 1, body: 0.3, thing: 0.12 };
/** A figure's head: this share of it, from its crown down. */
const HEAD_SHARE = 0.46;
/** Its mouth: about this far down its head. */
const MOUTH_SHARE = 0.72;
/** Upside down (data-over), its face is here, from its top. */
const OVER = { from: 0.45, to: 0.75, mouth: 0.6 };
/** Clear px round lettering. */
const WORDS_ROOM = 2;

export interface Figure {
  who: string;
  /** Its place among the panel's actors, where the panel says. */
  actor: number | undefined;
  mouth: Point;
  /** Its head's squares, by their middles. */
  head: readonly Point[];
  /** Whether it is there at a point. */
  covers(p: Point): boolean;
}

export interface PanelMap {
  width: number;
  height: number;
  figures: readonly Figure[];
  /** What a strip at height `y` from `x0` to `x1` would cover, px² × weight. */
  strip(y: number, x0: number, x1: number): number;
}

type Rect = Pick<DOMRect, "left" | "top" | "width" | "height">;

/** The grid being filled in: each square keeps its worst weight. */
class Grid {
  readonly across: number;
  readonly down: number;
  private readonly weights: Float32Array;

  constructor(width: number, height: number) {
    this.across = Math.ceil(width / CELL);
    this.down = Math.ceil(height / CELL);
    this.weights = new Float32Array(this.across * this.down);
  }

  mark(column: number, row: number, weight: number) {
    const i = row * this.across + column;
    if (this.weights[i] < weight) this.weights[i] = weight;
  }

  block({ left, top, width, height }: Rect, weight: number, room = 0) {
    const cell = (px: number) => Math.floor(px / CELL);
    const right = Math.min(this.across - 1, cell(left + width + room));
    const foot = Math.min(this.down - 1, cell(top + height + room));
    for (let y = Math.max(0, cell(top - room)); y <= foot; y++)
      for (let x = Math.max(0, cell(left - room)); x <= right; x++)
        this.mark(x, y, weight);
  }

  /** What strips of a row cover, from running sums: one subtraction each. */
  strips(): PanelMap["strip"] {
    const { across, down, weights } = this;
    const sums = new Float32Array((across + 1) * down);
    for (let y = 0; y < down; y++)
      for (let x = 0; x < across; x++) {
        const i = y * (across + 1) + x;
        sums[i + 1] = sums[i] + weights[y * across + x];
      }
    const column = (x: number) =>
      Math.min(across, Math.max(0, Math.round(x / CELL)));
    return (y, x0, x1) => {
      const row = Math.floor(y / CELL);
      if (row < 0 || row >= down) return 0;
      const base = row * (across + 1);
      return (sums[base + column(x1)] - sums[base + column(x0)]) * CELL * CELL;
    };
  }
}

type Solid = (column: number, row: number) => boolean;

/**
 * Which squares each picture fills, standing at its place in the panel. All
 * are drawn small on one canvas, one under the other, and read back once:
 * a read waits for the GPU, whatever its size.
 */
function solidsOf(
  pictures: readonly { canvas: HTMLCanvasElement; at: Rect }[],
  { across, down }: Grid,
): Solid[] {
  if (!pictures.length) return [];
  const small = document.createElement("canvas");
  small.width = across;
  small.height = down * pictures.length;
  const pen = small.getContext("2d")!;
  pictures.forEach(({ canvas, at }, i) => {
    if (!canvas.width || !canvas.height) return;
    pen.save();
    pen.beginPath();
    pen.rect(0, i * down, across, down);
    pen.clip();
    pen.drawImage(
      canvas,
      at.left / CELL,
      i * down + at.top / CELL,
      at.width / CELL,
      at.height / CELL,
    );
    pen.restore();
  });
  const { data } = pen.getImageData(0, 0, across, small.height);
  // (Half covered: the picture's edge shrunk to one square.)
  const enough = SOLID_ALPHA / 2;
  return pictures.map(
    (_, i) => (x, y) =>
      x >= 0 &&
      y >= 0 &&
      x < across &&
      y < down &&
      data[((i * down + y) * across + x) * 4 + 3] >= enough,
  );
}

/** The first and last rows a figure fills with more than a spark. */
function rowsOf(solid: Solid, { across, down }: Grid) {
  let first = down,
    last = -1;
  for (let y = 0; y < down; y++) {
    let filled = 0;
    for (let x = 0; x < across && filled < 2; x++) if (solid(x, y)) filled++;
    if (filled < 2) continue;
    first = Math.min(first, y);
    last = y;
  }
  return { first, last };
}

/** The rows its head takes, and its mouth's, upside down or not. */
function headRows(canvas: HTMLCanvasElement, top: number, tall: number) {
  if (canvas.dataset.over !== undefined)
    return {
      from: top + tall * OVER.from,
      to: top + tall * OVER.to,
      mouth: top + tall * OVER.mouth,
    };
  return {
    from: top,
    to: top + tall * HEAD_SHARE,
    mouth: top + tall * HEAD_SHARE * MOUTH_SHARE,
  };
}

const middleOf = (column: number, row: number): Point => ({
  x: (column + 0.5) * CELL,
  y: (row + 0.5) * CELL,
});

function figureOf(
  canvas: HTMLCanvasElement,
  at: Rect,
  solid: Solid,
  grid: Grid,
): Figure | undefined {
  const { first, last } = rowsOf(solid, grid);
  if (last <= first) return undefined;
  // One cut off by the panel's foot is taller than what shows.
  const foot = Math.max(last, (at.top + at.height * 0.97) / CELL);
  const rows = headRows(canvas, first, foot - first);
  const columns: number[] = [];
  const cells: [number, number][] = [];
  for (let y = first; y <= last; y++)
    for (let x = 0; x < grid.across; x++) {
      if (!solid(x, y)) continue;
      const inHead = y >= rows.from && y <= rows.to;
      if (inHead) {
        columns.push(x);
        cells.push([x, y]);
      }
      grid.mark(x, y, WEIGHT.body);
    }
  if (!cells.length) return undefined;
  // Its head, not a lantern held up beside it: most of those squares.
  columns.sort((a, b) => a - b);
  const share = (s: number) => columns[Math.floor((columns.length - 1) * s)];
  const [left, right] = [share(0.04), share(0.96)];
  const head = cells.filter(([x]) => x >= left && x <= right);
  for (const [x, y] of head) grid.mark(x, y, WEIGHT.face);
  return {
    who: canvas.dataset.who ?? "",
    actor:
      canvas.dataset.actor === undefined
        ? undefined
        : Number(canvas.dataset.actor),
    mouth: middleOf(share(0.5), rows.mouth),
    head: head.map(([x, y]) => middleOf(x, y)),
    covers: (p) => solid(Math.floor(p.x / CELL), Math.floor(p.y / CELL)),
  };
}

const all = <E extends Element>(root: Element, selector: string) =>
  Array.from(root.querySelectorAll<E>(selector));

/** The panel's map. Its animations are at their ends (at-rest.ts). */
export function mapPanel(panel: HTMLElement): PanelMap {
  const grid = new Grid(panel.clientWidth, panel.clientHeight);
  const frame = panel.getBoundingClientRect();
  const inPanel = (r: DOMRect): Rect => ({
    left: r.left - frame.left - panel.clientLeft,
    top: r.top - frame.top - panel.clientTop,
    width: r.width,
    height: r.height,
  });
  const rectOf = (e: Element) => inPanel(e.getBoundingClientRect());
  const pictures = all<HTMLCanvasElement>(
    panel,
    "canvas.sc-actor, canvas.sc-prop",
  )
    .filter(
      ({ style, classList }) =>
        // One that has gone by the panel's end is in nobody's way, nor is the
        // shadow of someone on a wall.
        Number(style.opacity || 1) >= 0.1 &&
        !classList.contains("is-silhouette"),
    )
    .map((canvas) => ({ canvas, at: rectOf(canvas) }));
  const figures: Figure[] = [];
  solidsOf(pictures, grid).forEach((solid, i) => {
    const { canvas, at } = pictures[i];
    if (canvas.classList.contains("sc-actor")) {
      const figure = figureOf(canvas, at, solid, grid);
      if (figure) figures.push(figure);
      return;
    }
    for (let y = 0; y < grid.down; y++)
      for (let x = 0; x < grid.across; x++)
        if (solid(x, y)) grid.mark(x, y, WEIGHT.thing);
  });
  // Sounds that go again leave room for the words that follow them.
  const lettering =
    ".sc-lettered, .sc-you, .sc-sound:not(.is-drift, .is-brief)";
  for (const e of all(panel, lettering))
    grid.block(rectOf(e), WEIGHT.words, WORDS_ROOM);
  for (const caption of all(panel, ".sc-caption")) {
    // Its lines, not its box: that is as wide as the panel.
    const range = document.createRange();
    range.selectNodeContents(caption);
    for (const line of Array.from(range.getClientRects()))
      grid.block(inPanel(line), WEIGHT.words, WORDS_ROOM);
  }
  return {
    width: panel.clientWidth,
    height: panel.clientHeight,
    figures,
    strip: grid.strips(),
  };
}
