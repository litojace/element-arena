/**
 * An atlas's frames drawn much smaller than they were painted, on a 2D
 * canvas (shrunk-texture.ts says why a canvas needs help with that).
 *
 * Each frame gets a small picture of its own: an atlas packs its pieces a
 * pixel or two apart, so shrunk as one picture their edges would run into
 * each other. The atlas itself, which a battle may share, is only read.
 *
 * Only Phaser's canvas renderer: it draws a frame's cut divided by its
 * source's `resolution`, so a frame keeps its size, its place and its origin.
 */
import type Phaser from "phaser";
import { shrink, type DrawnSource } from "./shrunk-texture";

/** What the canvas renderer reads of a frame. */
interface DrawnFrame {
  source: DrawnSource;
  cutWidth: number;
  cutHeight: number;
  canvasData: { x: number; y: number; width: number; height: number };
}

/** A frame as the atlas has it, and the share it is drawn at now. */
interface Kept {
  source: DrawnSource;
  cut: { x: number; y: number; width: number; height: number };
  share: number;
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

/** The frame's own piece of its atlas, at `share` of its size. */
function shrinkFrame({ source, cut }: Kept, share: number) {
  const { x, y, width: w, height: h } = cut;
  const piece = canvasOf(w, h);
  const g = piece.getContext("2d");
  if (!g) throw new Error(`shrunk-atlas: no 2D context for ${w}×${h}`);
  g.drawImage(source.image, x, y, w, h, 0, 0, w, h);
  const small = shrink({ image: piece, width: w, height: h }, share);
  release(piece);
  return small;
}

function drawFrom(
  frame: DrawnFrame,
  source: DrawnSource,
  cut: Kept["cut"],
): void {
  frame.source = source;
  frame.cutWidth = cut.width;
  frame.cutHeight = cut.height;
  Object.assign(frame.canvasData, cut);
}

/** Draw these frames of `texture` from `share` of their size (1: as it is). */
export function drawFramesAtShare(
  texture: Phaser.Textures.Texture,
  names: readonly string[],
  share: number,
) {
  const known = new Set(texture.getFrameNames());
  for (const name of names) {
    // (A piece with nothing in it has no frame.)
    if (!known.has(name)) continue;
    const frame = texture.get(name) as unknown as DrawnFrame;
    const own: Kept = kept.get(frame) ?? {
      source: frame.source,
      cut: { ...frame.canvasData },
      share: 1,
    };
    const next = Math.min(1, share);
    if (own.share === next) continue;
    const last = frame.source.image;
    if (next === 1) drawFrom(frame, own.source, own.cut);
    else {
      const image = shrinkFrame(own, next);
      const width = own.cut.width * next,
        height = own.cut.height * next;
      // (Its other settings, such as smoothing, stay the atlas's.)
      const source: DrawnSource = Object.assign(Object.create(own.source), {
        image,
        width,
        height,
        resolution: own.source.resolution * next,
      });
      drawFrom(frame, source, { x: 0, y: 0, width, height });
    }
    if (own.share !== 1) release(last as HTMLCanvasElement);
    kept.set(frame, { ...own, share: next });
  }
}
