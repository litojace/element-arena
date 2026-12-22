// A boss's painted pieces, packed on one page. Each piece is painted once in
// its own box, gets the shared dark outline, is trimmed to its pixels and
// laid on the page. A frame of the fight only places images from it.
import { canvas2d } from "../../app/canvas2d";
import { wash, type Ctx } from "./brush";
import { cellsOf, type AlphaMap } from "./cells";
import { hiddenBy, reachRound } from "./hidden";
import { cellName, type Splits } from "./split";

/** A round place on a piece, in its units. */
export interface Spot {
  x: number;
  y: number;
  r: number;
  /** How far out it is whole, of its radius (a little under half). */
  core?: number;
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
  outline?: {
    color: string;
    width: number;
    /** The piece is see-through: none of the line lies under it. */
    hollow?: boolean;
  };
  /** Where it melts into the piece it grows from, outline and all. */
  fades?: Spot[];
  /** Pieces fixed over it, moving with it: what they always hide is left out. */
  under?: string[];
  /** The piece it swings behind, and where on that one its joint is. */
  hangs?: { behind: string; at: { x: number; y: number } };
  /** Never melted, though a fade reaches it: a paw held close to its joint. */
  keep?: Spot;
  /** Never cut in cells: added light would show a line where they meet. */
  whole?: boolean;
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
  /** The pieces in more than one cell. */
  splits: Splits;
}

const PAGE_WIDTH = 2048;
const PAD = 8;
/** The piece's own pixels kept round each cell, for its edges to filter into. */
const RIM = 1;
/** Another cell is worth it for this many square units less to blend. */
const WORTH = 800;
/** How far inside a cover's edge a piece still goes on under it (units). */
const TUCK = 3;
/** A swinging piece's root is left out this far of the way to its cover's edge: a squash brings the edge nearer. */
const ROOT = 0.72;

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
  { color, width, hollow }: NonNullable<PieceSpec["outline"]>,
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
  if (hollow) {
    out.ctx.globalCompositeOperation = "destination-out";
    out.ctx.drawImage(ink.canvas, 0, 0);
    out.ctx.globalCompositeOperation = "source-over";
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
  for (const { x, y, r, core } of fades)
    wash(ctx, x, y, r, r, "rgba(0,0,0,1)", "rgba(0,0,0,0)", 0, core);
}

const pixelsOf = (canvas: HTMLCanvasElement, why: string) =>
  canvas2d(canvas, why, { willReadFrequently: true }).getImageData(
    0,
    0,
    canvas.width,
    canvas.height,
  );
function alphaOf(canvas: HTMLCanvasElement, name: string): AlphaMap {
  const { width: w, height: h, data } = pixelsOf(canvas, `${name}: its alpha`);
  return {
    w,
    h,
    at: Uint8Array.from({ length: w * h }, (_, i) => data[i * 4 + 3]),
  };
}

/** A piece on its own canvas. */
interface Painted {
  spec: PieceSpec;
  art: HTMLCanvasElement;
}
function paintPiece(spec: PieceSpec): Painted {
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
  return { spec, art };
}

/** Leave out what the pieces fixed over this one always hide. */
function wipeHidden({ spec, art }: Painted, painted: Map<string, Painted>) {
  if (!spec.under) return;
  const { name, box, q } = spec;
  const cover = surface(art.width, art.height, `${name}: what covers it`);
  for (const over of spec.under) {
    const it = painted.get(over);
    if (!it)
      throw Error(`boss piece "${name}" is under "${over}": not painted`);
    const k = q / it.spec.q;
    cover.ctx.setTransform(
      k,
      0,
      0,
      k,
      PAD - PAD * k + (it.spec.box[0] - box[0]) * q,
      PAD - PAD * k + (it.spec.box[1] - box[1]) * q,
    );
    cover.ctx.drawImage(it.art, 0, 0);
  }
  const hidden = hiddenBy(alphaOf(cover.canvas, name), Math.ceil(TUCK * q)),
    ctx = canvas2d(art, `${name}: what it shows`),
    pixels = pixelsOf(art, `${name}: what it shows`);
  hidden.forEach((is, i) => is && (pixels.data[i * 4 + 3] = 0));
  ctx.putImageData(pixels, 0, 0);
}

/** Leave out a swinging piece's root: round its joint, it never swings out. */
function wipeRoot({ spec, art }: Painted, painted: Map<string, Painted>) {
  if (!spec.hangs) return;
  const { behind, at } = spec.hangs,
    cover = painted.get(behind);
  if (!cover)
    throw Error(
      `boss piece "${spec.name}" hangs behind "${behind}": not painted`,
    );
  const { box, q } = cover.spec,
    reach = reachRound(
      alphaOf(cover.art, behind),
      PAD + (at.x - box[0]) * q,
      PAD + (at.y - box[1]) * q,
    );
  const ctx = canvas2d(art, `${spec.name}: its root`);
  ctx.setTransform(
    spec.q,
    0,
    0,
    spec.q,
    PAD - spec.box[0] * spec.q,
    PAD - spec.box[1] * spec.q,
  );
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(0, 0, (reach / q) * ROOT, 0, Math.PI * 2);
  ctx.fill();
}

/** The piece's cells, where its joint is in each. */
function cut({ spec: { name, box, q, whole }, art }: Painted) {
  const map = alphaOf(art, name),
    cells = cellsOf(map, whole ? Infinity : WORTH * q * q);
  if (!cells.length) throw Error(`boss piece "${name}" painted nothing`);
  if (
    cells.some(
      ({ x, y, w, h }) => !x || !y || x + w === map.w || y + h === map.h,
    )
  )
    throw Error(`boss piece "${name}" is cut by its box`);
  return cells.map((cell, n) => ({
    name: cellName(name, n),
    art,
    cell,
    q,
    ox: (PAD - box[0] * q - cell.x) / q,
    oy: (PAD - box[1] * q - cell.y) / q,
  }));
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
    const span = Math.ceil((cells[i].w + RIM * 2) / COLUMN);
    if (span > columns)
      throw Error(`boss piece ${cells[i].w} px wide is wider than the page`);
    let best = { x: 0, y: Infinity };
    for (let c = 0; c + span <= columns; c++) {
      const y = Math.max(...skyline.subarray(c, c + span));
      if (y < best.y) best = { x: c, y };
    }
    skyline.fill(best.y + cells[i].h + RIM * 2, best.x, best.x + span);
    spots[i] = { x: best.x * COLUMN + RIM, y: best.y + RIM };
  }
  return { spots, height: Math.max(...skyline) };
}

export function paintAtlas(specs: PieceSpec[]): Atlas {
  const painted = new Map<string, Painted>();
  for (const spec of specs) {
    if (painted.has(spec.name))
      throw Error(`boss piece "${spec.name}" is painted twice`);
    painted.set(spec.name, paintPiece(spec));
  }
  // A cover that was wiped itself hides a little less: never too much.
  for (const piece of painted.values()) {
    wipeHidden(piece, painted);
    wipeRoot(piece, painted);
  }
  const cells = [...painted.values()].map(cut);
  const all = cells.flat(),
    { spots, height } = pack(all.map((c) => c.cell));
  const { canvas, ctx } = surface(PAGE_WIDTH, height, "a boss's atlas page");
  const frames: Atlas["frames"] = {};
  all.forEach(({ name, art, cell, q, ox, oy }, i) => {
    const { x, y } = spots[i],
      w = cell.w + RIM * 2,
      h = cell.h + RIM * 2;
    ctx.drawImage(
      art,
      cell.x - RIM,
      cell.y - RIM,
      w,
      h,
      x - RIM,
      y - RIM,
      w,
      h,
    );
    frames[name] = { x, y, w: cell.w, h: cell.h, q, ox, oy };
  });
  const splits: Splits = {};
  for (const [first, ...rest] of cells)
    if (rest.length) splits[first.name] = rest.map((c) => c.name);
  return { canvas, frames, splits };
}
