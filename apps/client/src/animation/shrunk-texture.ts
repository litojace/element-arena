/**
 * A texture drawn much smaller than it was painted, on a 2D canvas.
 *
 * `drawImage` reads four pixels round each point it draws: under half a
 * picture's size it skips the ones between, so outlines came out in steps
 * and thin lines broke up (a comic's champions on a phone, drawn five times
 * smaller than their parts, 22 Dec 2026). So the picture is halved until it
 * is near its size, once, and the texture draws from that copy every frame:
 * smooth, and fewer pixels to read than the big one.
 *
 * Only for a texture of one frame, and only Phaser's canvas renderer: it
 * divides a frame's cut by its source's `resolution` (see rig-textures.ts),
 * so what is drawn keeps its size and place.
 */
import type Phaser from "phaser";
import { setResolution } from "./rig-textures";

/** What Phaser's canvas renderer draws a texture from (TextureSource). */
export interface DrawnSource {
  image: CanvasImageSource;
  width: number;
  height: number;
  resolution: number;
}

/** A picture at its full size, in pixels. */
export interface FullPicture {
  image: CanvasImageSource;
  width: number;
  height: number;
}

/** `full` at `share` of its size, halved on the way: no pixel is skipped. */
export function shrink(full: FullPicture, share: number): HTMLCanvasElement {
  let from = full.image,
    w = full.width,
    h = full.height;
  for (;;) {
    const step = Math.max(0.5, (share * full.width) / w);
    const next = document.createElement("canvas");
    // The size may end on part of a pixel: the drawing keeps its exact scale.
    next.width = Math.max(1, Math.ceil(w * step));
    next.height = Math.max(1, Math.ceil(h * step));
    const g = next.getContext("2d");
    if (!g)
      throw new Error(
        `shrunk-texture: no 2D context for ${next.width}×${next.height}`,
      );
    g.drawImage(from, 0, 0, w, h, 0, 0, w * step, h * step);
    if (from !== full.image) {
      const done = from as HTMLCanvasElement;
      done.width = done.height = 0;
    }
    from = next;
    w *= step;
    h *= step;
    if (w <= share * full.width * 1.0001) return next;
  }
}

/** The copies made here, so one that is replaced gives its memory back. */
const copies = new WeakSet<object>();

/** Draw `texture` from `p`, whose size stands for the whole texture. */
function drawFrom(texture: Phaser.Textures.Texture, p: FullPicture) {
  const source = texture.source[0] as unknown as DrawnSource;
  const old = source.image;
  const resolution = (source.resolution * p.width) / source.width;
  source.image = p.image;
  source.width = p.width;
  source.height = p.height;
  texture.get().setSize(p.width, p.height);
  setResolution(texture, resolution);
  if (copies.has(old)) {
    const copy = old as HTMLCanvasElement;
    copy.width = copy.height = 0;
  }
}

/** Draw `texture` from `full` at `share` of its size (1: `full` itself). */
export function drawAtShare(
  texture: Phaser.Textures.Texture,
  full: FullPicture,
  share: number,
) {
  if (share >= 1) return drawFrom(texture, full);
  const image = shrink(full, share);
  copies.add(image);
  drawFrom(texture, {
    image,
    width: full.width * share,
    height: full.height * share,
  });
}
