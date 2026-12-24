/**
 * A stage's rig parts kept as pixels, painted once.
 *
 * The menus' stages (shop-preview.ts: the Lobby, the Shop, the Wardrobe, the
 * pick room) draw a fighter's rig with Phaser's canvas renderer, and their
 * parts come from Phaser's SVG loader, which leaves each texture as an
 * `<img>` whose source is the SVG. WebGL uploads such an image once. A 2D
 * canvas does not: every `drawImage` of an SVG image renders its vectors
 * again, so a stage rendered every part's paths, masks, patterns and filters
 * sixty times a second. A Mythical's parts are the heaviest drawings in the
 * game (Goldmend's light layers each carry a blur), and its stage is where
 * the owner saw the lag (15 Dec 2026). Measured in Chromium, four draws a
 * frame of one SVG image: 2 ms of raster work with 10 paths in it, 123 ms
 * with 3,000; a painted copy costs 3 ms whatever it shows. On a GPU the
 * same work lands in the browser's GPU process, where the game's own frame
 * timer never sees it (docs/network-performance.md, "A stage's rig is
 * painted once").
 *
 * So a stage asks for its rig textures to be kept as pixels: each part is
 * painted once into a canvas the moment its texture is added, and drawn
 * from that. Battles already do this ahead of time (fighter-prepaint.ts),
 * and the Plaza for the same reason (plaza/plaza-sprite.ts).
 *
 * The pixels are painted again when the page is shown after being hidden:
 * Safari may let a canvas's pixels go meanwhile (rig-health.ts), and the
 * SVG image, kept beside them, never loses its picture.
 *
 * And they are painted again finer when the stage grows past what they were
 * painted for (`sharpen`): a turned iPad, a window made wider, a graphics
 * level picked again. They used to keep the size of the first load, and a
 * stage twice as wide then showed them stretched (22 Dec 2026).
 */
import type Phaser from "phaser";
import { onShown } from "../app/lifecycle";
import type { BakedSprite } from "../plaza/plaza-sprite";
import { artWidths, type RigAsset } from "./assets";
import { sizedRigSvg } from "./rig-textures";

/** What Phaser's canvas renderer draws a texture from (TextureSource). */
interface PartSource {
  image: CanvasImageSource;
  width: number;
  height: number;
  /** Texture pixels per art unit (rig.ts sizes its images by it). */
  resolution: number;
}
/** A part kept as pixels: its drawing, and the pixels it is drawn from. */
interface PaintedPart {
  texture: Phaser.Textures.Texture;
  source: PartSource;
  svg: HTMLImageElement;
  pixels: BakedSprite;
  /** Counts its paintings, so a slower hand-over never replaces a newer one. */
  painting: number;
}

/** Let a part's pixels go (a canvas's memory, or a bitmap's). */
function release(pixels: BakedSprite) {
  if ("close" in pixels) pixels.close();
  else pixels.width = pixels.height = 0;
}

/**
 * The same pixels as a bitmap, ready for the GPU, where the browser has
 * them. The canvas keeps its pixels until the bitmap is drawn in its place:
 * a frame can come in between (the comic paints its stills as soon as its
 * parts are loaded), and an empty canvas fails the whole frame. So not the
 * Plaza's `handOver`, which empties it first.
 */
async function toBitmap(canvas: HTMLCanvasElement) {
  if (typeof createImageBitmap !== "function") return;
  try {
    return await createImageBitmap(canvas);
  } catch {
    return; // The canvas stays: it draws the same, a little slower.
  }
}

/** The part's drawing as pixels, at its texture's size. */
function paint(part: PaintedPart) {
  const { source, svg } = part;
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext("2d");
  if (!context) {
    console.warn(
      `rig-raster: no 2D context for a ${source.width}×${source.height} part; it stays an SVG image`,
    );
    return;
  }
  context.drawImage(svg, 0, 0, source.width, source.height);
  const previous = part.pixels;
  const painting = ++part.painting;
  part.pixels = source.image = canvas;
  if (previous !== canvas && previous !== (svg as unknown)) release(previous);
  void toBitmap(canvas).then((bitmap) => {
    if (!bitmap) return;
    if (part.painting !== painting || part.pixels !== canvas)
      return release(bitmap);
    part.pixels = source.image = bitmap;
    release(canvas);
  });
}

/** A drawing decoded and ready to paint. */
async function decoded(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

/** A stage's rig parts, kept as pixels. */
export interface RigPixels {
  /**
   * Paint these parts again at `scale` texture pixels per art unit, those
   * painted coarser: one after the other, each swapped in place, so the rig
   * on show keeps its pose and never blinks. A newer call ends an older one.
   */
  sharpen(assets: readonly RigAsset[], scale: number): Promise<void>;
}

/**
 * Keep this scene's rig part textures as pixels from now on (a scene drawn
 * by the canvas renderer: see above). Only rig parts (the keys
 * animation/assets.ts made), and only those still an SVG image: a part
 * painted ahead (fighter-prepaint.ts) is a canvas already. Ends with the
 * scene.
 */
export function keepRigPartsAsPixels(scene: Phaser.Scene): RigPixels {
  const parts = new Map<string, PaintedPart>();
  const added = (key: string, texture: Phaser.Textures.Texture) => {
    if (!artWidths.has(key)) return;
    const source = texture.source[0] as unknown as PartSource | undefined;
    const svg = source?.image;
    if (!source || !(svg instanceof HTMLImageElement)) return;
    const part: PaintedPart = {
      texture,
      source,
      svg,
      pixels: svg as unknown as BakedSprite,
      painting: 0,
    };
    parts.set(key, part);
    paint(part);
  };
  const removed = (key: string) => {
    const part = parts.get(key);
    if (!part) return;
    parts.delete(key);
    part.painting++;
    if (part.pixels !== (part.svg as unknown)) release(part.pixels);
  };
  const repaint = () => {
    for (const part of parts.values()) paint(part);
  };
  scene.textures.on("addtexture", added);
  scene.textures.on("removetexture", removed);
  const stopShown = onShown(repaint);
  scene.events.once("destroy", () => {
    scene.textures.off("addtexture", added);
    scene.textures.off("removetexture", removed);
    stopShown();
    for (const key of [...parts.keys()]) removed(key);
  });
  let run = 0;
  return {
    async sharpen(assets, scale) {
      const mine = ++run;
      for (const { key, url, width, height } of assets) {
        const part = parts.get(key),
          w = Math.round(width * scale),
          h = Math.round(height * scale);
        if (!part || part.source.width >= w) continue;
        const sized = sizedRigSvg(url, w, h);
        if (!sized) continue;
        let svg: HTMLImageElement;
        try {
          svg = await decoded(sized);
        } catch (error) {
          console.warn(
            `rig-raster: ${key} did not decode at ${w}×${h}; it stays at ${part.source.width}×${part.source.height}`,
            error,
          );
          continue;
        }
        // Meanwhile a newer call may have begun, or the part have gone.
        if (mine !== run) return;
        if (parts.get(key) !== part) continue;
        part.svg = svg;
        part.source.width = w;
        part.source.height = h;
        part.source.resolution = w / width;
        part.texture.get().setSize(w, h);
        paint(part);
      }
    },
  };
}
