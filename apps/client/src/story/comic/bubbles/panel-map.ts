/**
 * What a panel shows, on a grid of small squares: where each figure's face
 * and body are, the lettered sounds, the caption, the props and what the page
 * speaks of, and how bad it is to cover each. Read from the panel as it stands
 * once its camera has come to rest (at-rest.ts).
 */
import type { FaceSpot } from "../cast/guest";
import { SOLID_ALPHA } from "../figure-box";
import { bodyOf, type Solid } from "./figure-body";
import type { Point } from "./oval";

/** The grid's squares, px. */
const CELL = 4;
/** How bad covering a px² is, by what is there. */
const WEIGHT = {
  words: 1.4,
  face: 1,
  /** The ends of its ears or antennae. At a face's weight they pushed
   *  bubbles out of their reading order on a full page (ch5.mirrors in
   *  Japanese); at half of it Lumoth's were covered (ch5.court in Korean). */
  tips: 0.75,
  beside: 0.6,
  body: 0.3,
  thing: 0.12,
};
/**
 * A figure's head, in shares of its height from its ears' tips down: the
 * champions' chins are at 0.49 to 0.75 (skins/head-shape.ts), so all but
 * the lowest are whole in this.
 */
const HEAD = { from: 0, to: 0.72, mouth: 0.6 };
/** Upside down (data-over): the same, from its feet. */
const OVER = {
  from: 1 - HEAD.to,
  to: 1 - HEAD.from,
  mouth: 1 - HEAD.mouth,
};
/** Clear px round lettering. */
const WORDS_ROOM = 2;
/** Clear px round a small thing the page speaks of (ScenePiece.keepClear). */
const KEEP_ROOM = 2;
/** Clear room round the narrator's band, in its letters' size: nearer, a name
 *  under it reads as one more line of it. */
const BAND_ROOM = 0.45;

export interface Figure {
  who: string;
  /** Its place among the panel's actors, where the panel says. */
  actor: number | undefined;
  /** An Echo of who it looks like. */
  echo: boolean;
  mouth: Point;
  /** High on its head: where a tail goes when someone is before its mouth. */
  brow: Point;
  /** The middle of its picture and how wide that is, px. */
  stands: Point & { width: number };
  /** A thing: covering it, or crossing it with a tail, hides nobody. */
  faceless: boolean;
  /** Its head's squares, by their middles. */
  head: readonly Point[];
  /** The box its head is in, px. */
  headBox: FaceSpot;
  /** Its head to the tips of its antennae and ears, too thin to fill a
   *  square: what every bubble, and another's tail, keeps off, */
  rim: readonly Point[];
  /** and the box, px, that is in. */
  rimBox: FaceSpot;
  /** Whether a tail coming for it has reached it at a point, */
  covers(p: Point): boolean;
  /** and the box, px, outside which it never has. */
  coversIn: FaceSpot;
}

/**
 * Who says a bubble: the actor its data names (ComicBubble.from), else the
 * real one of that name rather than an Echo of them, wherever each is listed.
 */
export function speakerIn<F extends Pick<Figure, "who" | "actor" | "echo">>(
  figures: readonly F[],
  who: string,
  actor?: number,
): F | undefined {
  if (actor !== undefined) return figures.find((f) => f.actor === actor);
  const named = figures.filter((f) => f.who === who);
  return named.find((f) => !f.echo) ?? named[0];
}

export interface PanelMap {
  width: number;
  height: number;
  figures: readonly Figure[];
  /** What a strip at height `y` from `x0` to `x1` would cover, px² × weight. */
  strip(y: number, x0: number, x1: number): number;
}

type Rect = Pick<DOMRect, "left" | "top" | "width" | "height">;

/** The squares a picture fills, and those it only touches as well. */
interface Painted {
  solid: Solid;
  touched: Solid;
}

/** The grid being filled in: each square keeps its worst weight. */
class Grid {
  readonly across: number;
  readonly down: number;
  private readonly weights: Float32Array;

  constructor(
    readonly width: number,
    height: number,
  ) {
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

/**
 * Which squares each picture fills, standing at its place in the panel. All
 * are drawn small on one canvas, one under the other, and read back once:
 * a read waits for the GPU, whatever its size. Each is there twice: shrunk
 * quickly, and smoothly, since the quick way steps over a line as thin as an
 * antenna.
 */
function solidsOf(
  pictures: readonly { canvas: HTMLCanvasElement; at: Rect }[],
  { across, down }: Grid,
): Painted[] {
  if (!pictures.length) return [];
  const small = document.createElement("canvas");
  small.width = across;
  small.height = down * pictures.length * 2;
  const pen = small.getContext("2d")!;
  const shrunk = (
    { canvas, at }: (typeof pictures)[number],
    i: number,
    quality: ImageSmoothingQuality,
  ) => {
    if (!canvas.width || !canvas.height) return;
    pen.save();
    pen.imageSmoothingQuality = quality;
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
  };
  pictures.forEach((picture, i) => {
    shrunk(picture, i, "low");
    shrunk(picture, pictures.length + i, "high");
  });
  const { data } = pen.getImageData(0, 0, across, small.height);
  const filled =
    (i: number, enough: number): Solid =>
    (x, y) =>
      x >= 0 &&
      y >= 0 &&
      x < across &&
      y < down &&
      data[((i * down + y) * across + x) * 4 + 3] >= enough;
  // (Half covered: the picture's edge shrunk to one square.)
  return pictures.map((_, i) => ({
    solid: filled(i, SOLID_ALPHA / 2),
    touched: filled(pictures.length + i, SOLID_ALPHA / 4),
  }));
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

/** A box marked on a figure (Guest.face, Guest.crown), where the figure is. */
function markedIn(mark: string, whole: FaceSpot): FaceSpot {
  const { left, right, top, bottom } = JSON.parse(mark) as FaceSpot;
  const across = (share: number) =>
    whole.left + (whole.right - whole.left) * share;
  const down = (share: number) =>
    whole.top + (whole.bottom - whole.top) * share;
  return {
    left: across(left),
    right: across(right),
    top: down(top),
    bottom: down(bottom),
  };
}

/** Where its head is, and how far down the figure its mouth. */
function headIn(
  { dataset }: HTMLCanvasElement,
  whole: FaceSpot,
): FaceSpot & { mouth: number } {
  if (dataset.face) {
    const face = markedIn(dataset.face, whole);
    return { ...face, mouth: (face.top + face.bottom) / 2 };
  }
  const { left, right, top, bottom } = whole;
  const down = (share: number) => top + (bottom - top) * share;
  const head = dataset.over === undefined ? HEAD : OVER;
  return {
    left,
    right,
    top: down(head.from),
    bottom: down(head.to),
    mouth: down(head.mouth),
  };
}

const middleOf = (column: number, row: number): Point => ({
  x: (column + 0.5) * CELL,
  y: (row + 0.5) * CELL,
});

/** The px box of squares from `left` to `right` and `top` to `bottom`. */
const inPx = ({ left, right, top, bottom }: FaceSpot): FaceSpot => ({
  left: left * CELL,
  right: (right + 1) * CELL,
  top: top * CELL,
  bottom: (bottom + 1) * CELL,
});

/** The squares round all of a figure, the tip of a whisker too. */
function boxRound(solid: Solid, { across, down }: Grid): FaceSpot {
  const box = { left: across, right: 0, top: down, bottom: 0 };
  for (let y = 0; y < down; y++)
    for (let x = 0; x < across; x++)
      if (solid(x, y)) {
        box.left = Math.min(box.left, x);
        box.right = Math.max(box.right, x);
        box.top = Math.min(box.top, y);
        box.bottom = y;
      }
  return box;
}

/** The box round both. */
const roundBoth = (a: FaceSpot, b: FaceSpot = a): FaceSpot => ({
  left: Math.min(a.left, b.left),
  right: Math.max(a.right, b.right),
  top: Math.min(a.top, b.top),
  bottom: Math.max(a.bottom, b.bottom),
});

/** A figure's head with its thin parts: whatever `touched` has over the
 *  head, and beside it no wider than the head. With its face marked, that
 *  and its `crown`. */
function rimOf(
  canvas: HTMLCanvasElement,
  touched: Solid,
  head: FaceSpot,
  crown: FaceSpot | undefined,
  grid: Grid,
): { squares: [number, number][]; box: FaceSpot } {
  const whole = bodyOf(touched, grid);
  // (With a face low on it, or head down, what is over that isn't its head.)
  const plain =
    canvas.dataset.face === undefined && canvas.dataset.over === undefined;
  const all = boxRound(whole, grid);
  const box = plain
    ? {
        left: Math.min(head.left, all.left),
        right: Math.max(head.right, all.right),
        top: Math.min(head.top, all.top),
        bottom: head.bottom,
      }
    : roundBoth(head, crown);
  const isIn = (x: number, y: number, spot: FaceSpot) =>
    x >= spot.left && x <= spot.right && y >= spot.top && y <= spot.bottom;
  /** Beside its head is not of it; over it is, or, marked, its crown is. */
  const isRim = (x: number, y: number) =>
    isIn(x, y, head) || (plain ? y < head.top : !!crown && isIn(x, y, crown));
  const squares: [number, number][] = [];
  for (let y = Math.max(0, Math.floor(box.top)); y <= box.bottom; y++)
    for (let x = Math.floor(box.left); x <= box.right; x++)
      if (isRim(x, y) && whole(x, y)) squares.push([x, y]);
  return { squares, box };
}

function figureOf(
  canvas: HTMLCanvasElement,
  at: Rect,
  painted: Painted,
  grid: Grid,
): Figure | undefined {
  const solid = bodyOf(painted.solid, grid);
  const { first, last } = rowsOf(solid, grid);
  if (last <= first) return undefined;
  const filled: [number, number][] = [];
  let [from, to] = [grid.across, 0];
  for (let y = first; y <= last; y++)
    for (let x = 0; x < grid.across; x++)
      if (solid(x, y)) {
        filled.push([x, y]);
        from = Math.min(from, x);
        to = Math.max(to, x);
      }
  const faceless = canvas.dataset.faceless !== undefined;
  for (const [x, y] of filled)
    grid.mark(x, y, faceless ? WEIGHT.thing : WEIGHT.body);
  // One cut off by the panel's edge is larger than what shows. (Its picture
  // is hardly larger than it is.)
  const whole: FaceSpot = {
    left: at.left < 0 ? at.left / CELL : from,
    right: at.left + at.width > grid.width ? (at.left + at.width) / CELL : to,
    top: first,
    bottom: Math.max(last, (at.top + at.height * 0.97) / CELL),
  };
  const box = headIn(canvas, whole);
  const { crown } = canvas.dataset;
  const cells = filled.filter(
    ([x, y]) =>
      x >= box.left && x <= box.right && y >= box.top && y <= box.bottom,
  );
  if (!cells.length) return undefined;
  // Its head, not a lantern held up beside it: most of those squares.
  const columns = cells.map(([x]) => x).sort((a, b) => a - b);
  const share = (s: number) => columns[Math.floor((columns.length - 1) * s)];
  const [left, right] = [share(0.04), share(0.96)];
  const head = cells.filter(([x]) => x >= left && x <= right);
  const headIsIn = { left, right, top: box.top, bottom: box.bottom };
  const headBox = inPx(headIsIn);
  const rim = rimOf(
    canvas,
    painted.touched,
    headIsIn,
    crown ? markedIn(crown, whole) : undefined,
    grid,
  );
  // A face low on a figure is pointed at over the rest of it (a turtle's,
  // under its shell), but never over its crown (a snail's eyes on their
  // stalks); any other tail stops at the figure's edge.
  const facesAndCrown = new Set(
    [...head, ...(crown ? rim.squares : [])].map(
      ([x, y]) => y * grid.across + x,
    ),
  );
  const reached: Solid = canvas.dataset.face
    ? (x, y) => facesAndCrown.has(y * grid.across + x)
    : solid;
  if (!faceless) {
    for (const [x, y] of rim.squares) grid.mark(x, y, WEIGHT.tips);
    for (const [x, y] of head) grid.mark(x, y, WEIGHT.face);
  }
  return {
    who: canvas.dataset.who ?? "",
    actor:
      canvas.dataset.actor === undefined
        ? undefined
        : Number(canvas.dataset.actor),
    echo: canvas.dataset.echo !== undefined,
    stands: {
      x: at.left + at.width / 2,
      y: at.top + at.height / 2,
      width: at.width,
    },
    faceless,
    mouth: middleOf(share(0.5), box.mouth),
    brow: middleOf(share(0.5), box.top + (box.mouth - box.top) * 0.45),
    head: head.map(([x, y]) => middleOf(x, y)),
    headBox,
    rim: rim.squares.map(([x, y]) => middleOf(x, y)),
    rimBox: inPx(rim.box),
    coversIn: canvas.dataset.face
      ? crown
        ? inPx(rim.box)
        : headBox
      : inPx(boxRound(solid, grid)),
    covers: (p) => reached(Math.floor(p.x / CELL), Math.floor(p.y / CELL)),
  };
}

/** The pictures a panel's bubbles keep off: who and what is in it, and a wave
 *  that stands there (one that only passes is gone by its end). */
const PICTURES =
  "canvas.sc-actor, canvas.sc-prop, .sc-figures > .sc-water.is-endless > canvas";

const all = <E extends Element>(root: Element, selector: string) =>
  Array.from(root.querySelectorAll<E>(selector));

/**
 * The figures and things the bubbles are placed round. One that has gone by
 * the panel's end is in nobody's way, unless it said something first: its
 * bubble points at where it stood.
 */
function shownIn(panel: HTMLElement): HTMLCanvasElement[] {
  // (Somebody at an old picture's back has no face to keep clear.)
  const pictures = all<HTMLCanvasElement>(panel, PICTURES).filter(
    ({ classList }) => !classList.contains("is-faded"),
  );
  const stays = ({ style }: HTMLElement) => Number(style.opacity || 1) >= 0.1;
  const staying = new Set(pictures.filter(stays).map((c) => c.dataset.who));
  const speakers = new Set(
    all<HTMLElement>(panel, ".sc-bubble").map((b) => b.dataset.who),
  );
  return pictures.filter(
    (c) =>
      stays(c) ||
      (c.dataset.who !== undefined &&
        speakers.has(c.dataset.who) &&
        !staying.has(c.dataset.who)),
  );
}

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
  const pictures = shownIn(panel).map((canvas) => ({
    canvas,
    at: rectOf(canvas),
  }));
  const figures: Figure[] = [];
  solidsOf(pictures, grid).forEach((painted, i) => {
    const { canvas, at } = pictures[i];
    if (canvas.classList.contains("is-background")) return;
    // Someone's shadow on a wall has no face, but it is what is looked at. A
    // dark crowd in the scenery's own layer is scenery.
    const shape = canvas.classList.contains("is-silhouette");
    if (shape && canvas.closest(".sc-layer")) return;
    for (let y = 0; y < grid.down; y++)
      for (let x = 0; x < grid.across; x++)
        if (painted.solid(x, y))
          grid.mark(x, y, shape ? WEIGHT.body : WEIGHT.thing);
    if (shape || !canvas.classList.contains("sc-actor")) return;
    const figure = figureOf(canvas, at, painted, grid);
    if (figure) figures.push(figure);
  });
  for (const e of all(panel, "[data-keep-clear]"))
    grid.block(rectOf(e), WEIGHT.face, KEEP_ROOM);
  // Sounds that go again leave room for the words that follow them.
  const lettering =
    ".sc-lettered, .sc-you, .sc-sound:not(.is-drift, .is-brief)";
  for (const e of all(panel, lettering))
    grid.block(rectOf(e), WEIGHT.words, WORDS_ROOM);
  for (const caption of all(panel, ".sc-caption")) {
    // As wide as its lines, up to the panel's top. (Its box is as wide as the
    // panel.)
    const range = document.createRange();
    range.selectNodeContents(caption);
    const lines = inPanel(range.getBoundingClientRect());
    const band = { ...lines, top: 0, height: lines.top + lines.height };
    const room = BAND_ROOM * parseFloat(getComputedStyle(caption).fontSize);
    grid.block(band, WEIGHT.words, room);
    // Beside them too, if it can: a name in their row reads as part of them.
    const row = { ...band, left: 0, width: panel.clientWidth };
    grid.block(row, WEIGHT.beside, room);
  }
  return {
    width: panel.clientWidth,
    height: panel.clientHeight,
    figures,
    strip: grid.strips(),
  };
}
