/**
 * An atlas's frames drawn much smaller than they were painted, on a 2D
 * canvas (shrunk-texture.ts says why a canvas needs help with that).
 *
 * Each frame gets a small picture of its own: an atlas packs its pieces a
 * pixel or two apart, so shrunk as one picture their edges would run into
 * each other. The atlas itself, which a battle may share, is only read.
 *
 * A piece cut in several cells (boss-redesign/kit/split.ts) is put together
 * first and shrunk whole: shrunk one by one, its cells let the background
 * through where they meet. Its first cell then draws all of it.
 *
 * A piece may get a dark edge round it: a far figure in the colours of the
 * sky behind it is lost without one.
 *
 * Only Phaser's canvas renderer: it draws a frame's cut divided by its
 * source's `resolution`, so a frame keeps its size, its place and its origin.
 */
import type Phaser from "phaser";
import { shrink, type DrawnSource } from "./shrunk-texture";

/** What the canvas renderer reads of a frame. */
interface DrawnFrame {
  source: DrawnSource;
  /** Where in the frame its cut is drawn. */
  x: number;
  y: number;
  cutWidth: number;
  cutHeight: number;
  canvasData: { x: number; y: number; width: number; height: number };
}

/** A dark edge round a piece's outline, `width` atlas px wide. */
export interface FrameEdge {
  color: string;
  width: number;
}

/** A piece of an atlas, by its frames' names. */
export interface AtlasPiece {
  name: string;
  /** Its further cells, `dx` and `dy` atlas px from the first one's corner. */
  cells?: readonly { name: string; dx: number; dy: number }[];
}

interface Cut {
  x: number;
  y: number;
  width: number;
  height: number;
}
interface Spot {
  x: number;
  y: number;
}

/** A frame as the atlas has it, `off` the first cell's corner. */
interface OwnCell {
  frame: DrawnFrame;
  source: DrawnSource;
  at: Spot;
  cut: Cut;
  off: Spot;
}
/** A piece as the atlas has it, and how it is drawn now. */
interface Kept {
  cells: readonly [OwnCell, ...OwnCell[]];
  share: number;
  edge?: FrameEdge;
}
/** By the piece's first frame. */
const kept = new WeakMap<DrawnFrame, Kept>();

const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
};
const release = (canvas: HTMLCanvasElement) => {
  canvas.width = canvas.height = 0;
};

const contextOf = (canvas: HTMLCanvasElement) => {
  const g = canvas.getContext("2d");
  if (!g)
    throw new Error(
      `shrunk-atlas: no 2D context for ${canvas.width}×${canvas.height}`,
    );
  return g;
};

/** The box round a piece's cells, from the first one's corner, on whole
 *  pixels of the atlas: put together, none of its pixels is blurred. */
function boxOf(cells: Kept["cells"]): Cut {
  const { x: cutX, y: cutY } = cells[0].cut;
  const along = (starts: number[], ends: number[], cut: number) => {
    const least = Math.min(...starts);
    const start = Math.floor(least + cut) - cut;
    return { start, size: Math.ceil(Math.max(...ends) - start) };
  };
  const across = along(
    cells.map(({ off }) => off.x),
    cells.map(({ off, cut }) => off.x + cut.width),
    cutX,
  );
  const down = along(
    cells.map(({ off }) => off.y),
    cells.map(({ off, cut }) => off.y + cut.height),
    cutY,
  );
  return {
    x: across.start,
    y: down.start,
    width: across.size,
    height: down.size,
  };
}

/** The whole piece, its cells put together, at `share` of its size. */
function shrinkPiece({ cells }: Kept, box: Cut, share: number) {
  const piece = canvasOf(box.width, box.height);
  const g = contextOf(piece);
  for (const { source, cut, off } of cells) {
    const { x, y, width: w, height: h } = cut;
    g.drawImage(source.image, x, y, w, h, off.x - box.x, off.y - box.y, w, h);
  }
  const full = { image: piece, width: box.width, height: box.height };
  const small = shrink(full, share);
  release(piece);
  return small;
}

/** How many ways out from the piece its edge is drawn. */
const EDGE_STEPS = 16;

/** `piece` over a `color` edge `r` px wide, with `pad` px of room round it. */
function edged(
  piece: HTMLCanvasElement,
  color: string,
  r: number,
  pad: number,
) {
  const shape = canvasOf(piece.width, piece.height);
  const s = contextOf(shape);
  s.drawImage(piece, 0, 0);
  s.globalCompositeOperation = "source-in";
  s.fillStyle = color;
  s.fillRect(0, 0, shape.width, shape.height);
  const out = canvasOf(piece.width + pad * 2, piece.height + pad * 2);
  const g = contextOf(out);
  for (let i = 0; i < EDGE_STEPS; i++) {
    const a = (i / EDGE_STEPS) * Math.PI * 2;
    g.drawImage(shape, pad + Math.cos(a) * r, pad + Math.sin(a) * r);
  }
  g.drawImage(piece, pad, pad);
  release(shape);
  release(piece);
  return out;
}

function drawFrom(
  frame: DrawnFrame,
  source: DrawnSource,
  at: Spot,
  cut: Cut,
): void {
  frame.source = source;
  frame.x = at.x;
  frame.y = at.y;
  frame.cutWidth = cut.width;
  frame.cutHeight = cut.height;
  Object.assign(frame.canvasData, cut);
}

const ONE_PIXEL: Cut = { x: 0, y: 0, width: 1, height: 1 };

let empty: HTMLCanvasElement | undefined;
/**
 * A source with nothing on it, for a cell its piece's first one draws. One
 * pixel, not none: Phaser never draws an image made on a frame without a
 * size, even once the frame has its own again (TextureCrop.setFrame).
 */
const nothingFrom = (atlas: DrawnSource): DrawnSource =>
  Object.assign(Object.create(atlas), {
    image: (empty ??= canvasOf(1, 1)),
    width: 1,
    height: 1,
    resolution: 1,
  });

/** Draw the piece from a copy at `share` of its size, in its `edge` if any. */
function drawCopy(own: Kept, share: number, edge?: FrameEdge) {
  const [first, ...rest] = own.cells;
  const box = boxOf(own.cells);
  const small = shrinkPiece(own, box, share);
  const r = edge ? edge.width * share : 0,
    pad = edge ? Math.ceil(r) + 1 : 0;
  const width = box.width * share + pad * 2,
    height = box.height * share + pad * 2,
    full = first.source.resolution,
    resolution = full * share;
  // (Its other settings, such as smoothing, stay the atlas's.)
  const source: DrawnSource = Object.assign(Object.create(first.source), {
    image: edge ? edged(small, edge.color, r, pad) : small,
    width,
    height,
    resolution,
  });
  const at = {
    x: first.at.x + box.x / full - pad / resolution,
    y: first.at.y + box.y / full - pad / resolution,
  };
  drawFrom(first.frame, source, at, { x: 0, y: 0, width, height });
  for (const cell of rest)
    drawFrom(cell.frame, nothingFrom(cell.source), cell.at, ONE_PIXEL);
}

/** The piece as the atlas has it, before anything here has drawn it. */
function ownOf(
  first: DrawnFrame,
  texture: Phaser.Textures.Texture,
  { cells = [] }: AtlasPiece,
): Kept {
  const cell = (frame: DrawnFrame, off: Spot): OwnCell => ({
    frame,
    source: frame.source,
    at: { x: frame.x, y: frame.y },
    cut: { ...frame.canvasData },
    off,
  });
  return {
    cells: [
      cell(first, { x: 0, y: 0 }),
      ...cells.map(({ name, dx, dy }) =>
        cell(texture.get(name) as unknown as DrawnFrame, { x: dx, y: dy }),
      ),
    ],
    share: 1,
  };
}

/**
 * Draw this piece of `texture` from `share` of its size (1: as it is), in an
 * `edge` if one is given.
 */
export function drawPieceAtShare(
  texture: Phaser.Textures.Texture,
  piece: AtlasPiece,
  share: number,
  edge?: FrameEdge,
) {
  // (A piece with nothing in it has no frame.)
  if (!texture.has(piece.name)) return;
  const first = texture.get(piece.name) as unknown as DrawnFrame;
  const own = kept.get(first) ?? ownOf(first, texture, piece);
  const next = Math.min(1, share);
  if (
    own.share === next &&
    own.edge?.color === edge?.color &&
    own.edge?.width === edge?.width
  )
    return;
  const last = first.source.image;
  if (next === 1 && !edge)
    for (const { frame, source, at, cut } of own.cells)
      drawFrom(frame, source, at, cut);
  else drawCopy(own, next, edge);
  if (last !== own.cells[0].source.image) release(last as HTMLCanvasElement);
  kept.set(first, { ...own, share: next, edge });
}
