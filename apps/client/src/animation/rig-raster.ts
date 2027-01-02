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
 * SVG image, kept beside them, never loses its picture. (Not beside a part
 * added from a sheet: whoever added it does so again. A comic's sheets, up
 * to 900 parts of them, were 67 MB that nothing drew from.)
 *
 * And they are painted again finer when the stage grows past what they were
 * painted for (`sharpen`): a turned iPad, a window made wider, a graphics
 * level picked again. They used to keep the size of the first load, and a
 * stage twice as wide then showed them stretched (22 Dec 2026).
 */
import type Phaser from "phaser";
import { onShown } from "../app/lifecycle";
import type { BakedSprite } from "../plaza/plaza-sprite";
import { addCanvasTexture } from "../canvas-texture";
import { artWidths, type RigAsset } from "./assets";
import type { SheetCell } from "./part-sheet";
import {
  FINER_FROM,
  keepMirroredInPlace,
  setResolution,
  sizedRigSvg,
} from "./rig-textures";
import { drawAtShare, shrink, type DrawnSource } from "./shrunk-texture";

/** A part kept as pixels: its pixels, and its drawing. */
interface PaintedPart {
  texture: Phaser.Textures.Texture;
  source: DrawnSource;
  /** None for one added from a sheet of many. */
  svg?: HTMLImageElement;
  pixels: BakedSprite;
  /** How much of its full size they are (RigPixels.hold). */
  held: number;
  /** Its full size. */
  width: number;
  height: number;
  /** How much of its full size it is drawn from (RigPixels.setShare). */
  share: number;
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

/** Pixels held at less than their full size are drawn from as they are down to
 *  this much of them: a copy so near their size would take as much again. */
export const NEAR_ENOUGH = 0.9;

/** The part's pixels, and the size they stand for. */
const pixelsOf = ({ pixels, held, width, height }: PaintedPart) => ({
  image: pixels,
  width: width * held,
  height: height * held,
});

/** Draw the part's texture from its pixels, shrunk if it is drawn small. */
function show(part: PaintedPart) {
  const { texture, source, pixels, width, held } = part;
  const own = part.share / held,
    share = held < 1 && own >= NEAR_ENOUGH ? 1 : own;
  if (share >= 1 && source.width === width * held) source.image = pixels;
  else drawAtShare(texture, pixelsOf(part), share);
}

/** A drawing as pixels, `width` by `height`: all of `svg`, or its `cell`. */
function painted(
  svg: HTMLImageElement,
  width: number,
  height: number,
  cell?: SheetCell,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    console.warn(
      `rig-raster: no 2D context for a ${width}×${height} part; it stays an SVG image`,
    );
    return;
  }
  if (cell)
    context.drawImage(
      svg,
      cell.x,
      cell.y,
      cell.width,
      cell.height,
      0,
      0,
      width,
      height,
    );
  else context.drawImage(svg, 0, 0, width, height);
  return canvas;
}

/** Paint the part, at its texture's full size, and draw it from that. */
function paint(part: PaintedPart) {
  const canvas = part.svg && painted(part.svg, part.width, part.height);
  if (canvas) drawFrom(part, canvas);
}

/** Draw the part from `canvas`, its pixels from now on, `held` of its size. */
function drawFrom(part: PaintedPart, canvas: HTMLCanvasElement, held = 1) {
  const previous = part.pixels;
  const painting = ++part.painting;
  part.pixels = canvas;
  part.held = held;
  show(part);
  if (previous !== canvas && previous !== (part.svg as unknown))
    release(previous);
  void toBitmap(canvas).then((bitmap) => {
    if (!bitmap) return;
    if (part.painting !== painting || part.pixels !== canvas)
      return release(bitmap);
    part.pixels = bitmap;
    // (A shrunk copy is the same picture already.)
    if (part.source.image === canvas) show(part);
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

/** The fewest texture px an art unit a part is drawn from: clear of where its
 *  size is no longer known, or a rounding error drew it a tenth too big. */
const LEAST_RESOLUTION = FINER_FROM * 1.01;
/** `share`, or the least a part may be drawn from and still know its size. */
const atLeast = (key: string, { width }: PaintedPart, share: number) =>
  Math.min(
    1,
    Math.max(share, (LEAST_RESOLUTION * artWidths.get(key)!) / width),
  );

/** A scene's rig parts, kept as pixels. */
export interface RigPixels {
  /** Add the part `key` as a texture, painted from its `cell` of `sheet`
   *  (part-sheet.ts), which isn't kept; or paint the one added before again. */
  add(key: string, sheet: HTMLImageElement, cell: SheetCell): void;
  /**
   * Keep only `share` of the part `key`'s size from now on, and let its finer
   * pixels go: `add` brings them back. What holds as little is left alone.
   */
  hold(key: string, share: number): void;
  /**
   * Draw the part `key` from a copy at `share` of its size, for a figure
   * that stands much smaller than its parts were painted
   * (shrunk-texture.ts); 1: from the full pixels again. A key that is no
   * part here is left alone.
   */
  setShare(key: string, share: number): void;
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
    const source = texture.source[0] as unknown as DrawnSource | undefined;
    const svg = source?.image;
    if (!source || !(svg instanceof HTMLImageElement)) return;
    const part: PaintedPart = {
      texture,
      source,
      svg,
      pixels: svg as unknown as BakedSprite,
      held: 1,
      width: source.width,
      height: source.height,
      share: 1,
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
  const stopShown = onShown(repaint),
    stopMirrors = keepMirroredInPlace(scene);
  scene.events.once("destroy", () => {
    scene.textures.off("addtexture", added);
    scene.textures.off("removetexture", removed);
    stopShown();
    stopMirrors();
    for (const key of [...parts.keys()]) removed(key);
  });
  let run = 0;
  return {
    add(key, sheet, cell) {
      const { width, height } = cell;
      const canvas = painted(sheet, width, height, cell);
      const known = parts.get(key);
      if (canvas && known) return drawFrom(known, canvas);
      const texture = canvas && addCanvasTexture(scene.textures, key, canvas);
      if (!texture) return;
      const part: PaintedPart = {
        texture,
        source: texture.source[0] as unknown as DrawnSource,
        pixels: canvas,
        held: 1,
        width,
        height,
        share: 1,
        painting: 0,
      };
      parts.set(key, part);
      drawFrom(part, canvas);
    },
    hold(key, share) {
      const part = parts.get(key);
      if (!part) return;
      const held = atLeast(key, part, share);
      if (held < part.held)
        drawFrom(part, shrink(pixelsOf(part), held / part.held), held);
    },
    setShare(key, share) {
      const part = parts.get(key);
      if (!part) return;
      const next = atLeast(key, part, share);
      if (next === part.share) return;
      part.share = next;
      show(part);
    },
    async sharpen(assets, scale) {
      const mine = ++run;
      for (const { key, url, width, height } of assets) {
        const part = parts.get(key),
          w = Math.round(width * scale),
          h = Math.round(height * scale);
        if (!part || part.width >= w) continue;
        const sized = sizedRigSvg(url, w, h);
        if (!sized) continue;
        let svg: HTMLImageElement;
        try {
          svg = await decoded(sized);
        } catch (error) {
          console.warn(
            `rig-raster: ${key} did not decode at ${w}×${h}; it stays at ${part.width}×${part.height}`,
            error,
          );
          continue;
        }
        // Meanwhile a newer call may have begun, or the part have gone.
        if (mine !== run) return;
        if (parts.get(key) !== part) continue;
        part.svg = svg;
        part.width = part.source.width = w;
        part.height = part.source.height = h;
        part.texture.get().setSize(w, h);
        setResolution(part.texture, w / width);
        paint(part);
      }
    },
  };
}
