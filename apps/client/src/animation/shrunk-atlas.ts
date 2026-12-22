/**
 * An atlas's frames drawn much smaller than they were painted, on a 2D
 * canvas (shrunk-texture.ts says why a canvas needs help with that).
 *
 * Each frame gets a small picture of its own: an atlas packs its pieces a
 * pixel or two apart, so shrunk as one picture their edges would run into
 * each other. The atlas itself, which a battle may share, is only read.
 *
 * A frame may get a dark edge round it: a far figure in the colours of the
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

/** A dark edge round a frame's outline, `width` atlas px wide. */
export interface FrameEdge {
  color: string;
  width: number;
}

interface Cut {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A frame as the atlas has it, and how it is drawn now. */
interface Kept {
  source: DrawnSource;
  at: { x: number; y: number };
  cut: Cut;
  share: number;
  edge?: FrameEdge;
}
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

/** The frame's own piece of its atlas, at `share` of its size. */
function shrinkFrame({ source, cut }: Kept, share: number) {
  const { x, y, width: w, height: h } = cut;
  const piece = canvasOf(w, h);
  contextOf(piece).drawImage(source.image, x, y, w, h, 0, 0, w, h);
  const small = shrink({ image: piece, width: w, height: h }, share);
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
  at: Kept["at"],
  cut: Cut,
): void {
  frame.source = source;
  frame.x = at.x;
  frame.y = at.y;
  frame.cutWidth = cut.width;
  frame.cutHeight = cut.height;
  Object.assign(frame.canvasData, cut);
}

/** A copy of the frame at `share` of its size, in its `edge` if it has one. */
function drawCopy(
  frame: DrawnFrame,
  own: Kept,
  share: number,
  edge?: FrameEdge,
) {
  const small = shrinkFrame(own, share);
  const r = edge ? edge.width * share : 0,
    pad = edge ? Math.ceil(r) + 1 : 0;
  const width = own.cut.width * share + pad * 2,
    height = own.cut.height * share + pad * 2,
    resolution = own.source.resolution * share;
  // (Its other settings, such as smoothing, stay the atlas's.)
  const source: DrawnSource = Object.assign(Object.create(own.source), {
    image: edge ? edged(small, edge.color, r, pad) : small,
    width,
    height,
    resolution,
  });
  drawFrom(
    frame,
    source,
    { x: own.at.x - pad / resolution, y: own.at.y - pad / resolution },
    { x: 0, y: 0, width, height },
  );
}

/**
 * Draw these frames of `texture` from `share` of their size (1: as it is),
 * each in an `edge` if one is given.
 */
export function drawFramesAtShare(
  texture: Phaser.Textures.Texture,
  names: readonly string[],
  share: number,
  edge?: FrameEdge,
) {
  const known = new Set(texture.getFrameNames());
  for (const name of names) {
    // (A piece with nothing in it has no frame.)
    if (!known.has(name)) continue;
    const frame = texture.get(name) as unknown as DrawnFrame;
    const own: Kept = kept.get(frame) ?? {
      source: frame.source,
      at: { x: frame.x, y: frame.y },
      cut: { ...frame.canvasData },
      share: 1,
    };
    const next = Math.min(1, share);
    if (
      own.share === next &&
      own.edge?.color === edge?.color &&
      own.edge?.width === edge?.width
    )
      continue;
    const last = frame.source.image;
    if (next === 1 && !edge) drawFrom(frame, own.source, own.at, own.cut);
    else drawCopy(frame, own, next, edge);
    if (last !== own.source.image) release(last as HTMLCanvasElement);
    kept.set(frame, { ...own, share: next, edge });
  }
}
