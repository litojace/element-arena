// A boss's painted pieces, packed on one page. Each piece is painted once in
// its own box, gets the shared dark outline, is trimmed to its pixels and
// laid on the page. A frame of the fight only places images from it.
import { canvas2d } from "../../app/canvas2d";
import { wash, type Ctx } from "./brush";

/** A round place on a piece, in its units. */
export interface Spot {
  x: number;
  y: number;
  r: number;
}
/** One piece to paint, in the boss's own units; (0, 0) is its joint. */
export interface PieceSpec {
  name: string;
  /** Left, top, right, bottom: roomy, the page keeps only what is painted. */
  box: [number, number, number, number];
  /** Page pixels per unit. */
  q: number;
  paint(ctx: Ctx): void;
  /** The outline round its silhouette (none: a glow, or a mark on a piece). */
  outline?: { color: string; width: number };
  /** Where it melts into the piece it grows from, outline and all. */
  fades?: Spot[];
  /** Never melted, though a fade reaches it: a paw held close to its joint. */
  keep?: Spot;
}
/** A piece on the page: its cell in pixels and its joint in units. */
export interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
  q: number;
  ox: number;
  oy: number;
}
export interface Atlas {
  canvas: HTMLCanvasElement;
  frames: Record<string, Frame>;
}

const PAGE_WIDTH = 2048;
const PAD = 8;
/** Empty pixels between cells, so no cell's edge filters into the next. */
const GAP = 2;

const surface = (w: number, h: number, what: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  // Read back to trim: a canvas in memory costs a fraction of the GPU's.
  return { canvas, ctx: canvas2d(canvas, what, { willReadFrequently: true }) };
};

/** The piece's silhouette, spread by the outline's width, under the piece. */
function outlined(
  art: HTMLCanvasElement,
  { color, width }: NonNullable<PieceSpec["outline"]>,
  q: number,
  name: string,
) {
  const { width: w, height: h } = art;
  const ink = surface(w, h, `${name}: its silhouette`);
  ink.ctx.drawImage(art, 0, 0);
  // Harden soft edges first, so the line has one weight all round.
  for (let i = 0; i < 3; i++) ink.ctx.drawImage(ink.canvas, 0, 0);
  ink.ctx.globalCompositeOperation = "source-in";
  ink.ctx.fillStyle = color;
  ink.ctx.fillRect(0, 0, w, h);
  const out = surface(w, h, `${name}: its outline`);
  const reach = width * q,
    steps = Math.max(12, Math.ceil(reach * 6));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    out.ctx.drawImage(ink.canvas, Math.cos(a) * reach, Math.sin(a) * reach);
  }
  out.ctx.drawImage(art, 0, 0);
  return out.canvas;
}

/** Clear a piece softly round the places where it joins another. */
function melt(ctx: Ctx, fades: Spot[], keep?: Spot) {
  if (keep) {
    const rest = new Path2D();
    rest.rect(-1e4, -1e4, 2e4, 2e4);
    rest.arc(keep.x, keep.y, keep.r, 0, Math.PI * 2);
    ctx.clip(rest, "evenodd");
  }
  ctx.globalCompositeOperation = "destination-out";
  for (const { x, y, r } of fades)
    wash(ctx, x, y, r, r, "rgba(0,0,0,1)", "rgba(0,0,0,0)");
}

/** The smallest cell that holds every painted pixel. */
function trim(canvas: HTMLCanvasElement, name: string) {
  const { width: w, height: h } = canvas;
  const data = canvas2d(canvas, `${name}: to trim`, {
    willReadFrequently: true,
  }).getImageData(0, 0, w, h).data;
  let x0 = w,
    y0 = h,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 3) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = y;
      }
  if (x1 < 0) throw Error(`boss piece "${name}" painted nothing`);
  if (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1)
    throw Error(`boss piece "${name}" is cut by its box`);
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function paintPiece(spec: PieceSpec) {
  const { name, box, q } = spec;
  const w = Math.ceil((box[2] - box[0]) * q) + PAD * 2,
    h = Math.ceil((box[3] - box[1]) * q) + PAD * 2;
  const { canvas, ctx } = surface(w, h, `boss piece "${name}"`);
  ctx.translate(PAD - box[0] * q, PAD - box[1] * q);
  ctx.scale(q, q);
  spec.paint(ctx);
  const art = spec.outline ? outlined(canvas, spec.outline, q, name) : canvas;
  if (spec.fades) {
    const over = canvas2d(art, `${name}: its joints`);
    over.setTransform(q, 0, 0, q, PAD - box[0] * q, PAD - box[1] * q);
    melt(over, spec.fades, spec.keep);
  }
  const cell = trim(art, name);
  return {
    name,
    art,
    cell,
    q,
    ox: (PAD - box[0] * q - cell.x) / q,
    oy: (PAD - box[1] * q - cell.y) / q,
  };
}

/** Where each cell goes: tallest first, each at the lowest free spot. */
function pack(cells: { w: number; h: number }[]) {
  const COLUMN = 4,
    columns = PAGE_WIDTH / COLUMN,
    skyline = new Int32Array(columns);
  const spots = cells.map(() => ({ x: 0, y: 0 }));
  const order = cells
    .map((_, i) => i)
    .sort((a, b) => cells[b].h - cells[a].h || cells[b].w - cells[a].w);
  for (const i of order) {
    const span = Math.ceil((cells[i].w + GAP) / COLUMN);
    if (span > columns)
      throw Error(`boss piece ${cells[i].w} px wide is wider than the page`);
    let best = { x: 0, y: Infinity };
    for (let c = 0; c + span <= columns; c++) {
      const y = Math.max(...skyline.subarray(c, c + span));
      if (y < best.y) best = { x: c, y };
    }
    skyline.fill(best.y + cells[i].h + GAP, best.x, best.x + span);
    spots[i] = { x: best.x * COLUMN, y: best.y };
  }
  return { spots, height: Math.max(...skyline) };
}

export function paintAtlas(specs: PieceSpec[]): Atlas {
  const pieces = specs.map(paintPiece);
  const { spots, height } = pack(pieces.map((p) => p.cell));
  const { canvas, ctx } = surface(PAGE_WIDTH, height, "a boss's atlas page");
  const frames: Atlas["frames"] = {};
  pieces.forEach(({ name, art, cell, q, ox, oy }, i) => {
    const { x, y } = spots[i];
    ctx.drawImage(art, cell.x, cell.y, cell.w, cell.h, x, y, cell.w, cell.h);
    if (frames[name]) throw Error(`boss piece "${name}" is painted twice`);
    frames[name] = { x, y, w: cell.w, h: cell.h, q, ox, oy };
  });
  return { canvas, frames };
}
