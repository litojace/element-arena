import type Phaser from "phaser";
import { addCanvasTexture } from "../canvas-texture";

/**
 * What an ultimate lays over the whole view (`Fx.ultimate`): the view's edges
 * dim, and a wash of the champion's colour spreads from its middle. The two
 * are one picture, because a layer over the whole view is the dearest thing a
 * frame paints: twice the layers, twice the time.
 *
 * WebGL draws a picture by adding its red, green and blue to what is there,
 * after its alpha has darkened that. So one picture with the wash's light in
 * its colours and the dim in its alpha does both. A canvas can't hold light
 * without alpha: the texture is made from its pixels.
 *
 * Without WebGL nothing blends like that: there the dim and the wash stay two
 * pictures, one over the other.
 */
const KEY = "fx-veil",
  DIM_KEY = "fx-veil-dim",
  /** The effects' own glow (fx-engine.ts), and its side. */
  WASH_KEY = "fx-glow",
  WASH_SIZE = 128,
  /** Phaser.BlendModes.ADD: Phaser itself loads later (phaser-runtime.ts). */
  ADD = 1;
/** The picture's side, and how far past the view it reaches (for a shake). */
const SIZE = 256,
  PAST = 1.15;
/** The wash reaches a little further out than the picture. */
const WASH_REACH = 1.3;
/** How strong the dim gets, for a shadow move and for the others, and how
 * strong the wash does. */
const DARK = 0.75,
  DIM = 0.5,
  WASH = 0.22;

type Stops = readonly (readonly [at: number, value: number])[];
/** The dim by the distance from the middle, 1 at the picture's edge. */
const DIM_STOPS: Stops = [
  [60 / 128, 0],
  [127.1 / 128, 0.35],
  [182 / 128, 1],
];
/** The wash by the distance from the middle, 1 as far as it reaches. */
const WASH_STOPS: Stops = [
  [0, 1],
  [0.18, 0.75],
  [0.45, 0.22],
  [1, 0],
];
/** Between `stops`, in a straight line; past them, the nearest. */
function between(stops: Stops, at: number) {
  const next = stops.findIndex(([stop]) => at <= stop);
  if (next < 0) return stops[stops.length - 1][1];
  if (next === 0) return stops[0][1];
  const [a, from] = stops[next - 1],
    [b, to] = stops[next];
  return from + ((to - from) * (at - a)) / (b - a);
}

/** The picture's pixels: the wash in its colours, the dim in its alpha. */
export function veilPixels() {
  const pixels = new Uint8Array(SIZE * SIZE * 4),
    half = SIZE / 2;
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const far = Math.hypot(x + 0.5 - half, y + 0.5 - half) / half,
        wash = between(WASH_STOPS, (far * PAST) / WASH_REACH),
        at = (y * SIZE + x) * 4;
      pixels.fill(Math.round(255 * wash), at, at + 3);
      pixels[at + 3] = Math.round(255 * between(DIM_STOPS, far));
    }
  return pixels;
}

/** The wash's strength against the dim's, `k` of the way through. */
const washShare = (k: number, dark: boolean) =>
  dark ? 0 : (WASH / DIM) * (1 - k);

/** How it is laid `k` of the way through (0 to 1): it rises fast, holds and
 * eases out, the wash a little ahead of the dim. `dark`: without the wash. */
export function veilAt(k: number, color: number, dark: boolean) {
  const shown = k < 0.12 ? k / 0.12 : k < 0.5 ? 1 : 2 - 2 * k,
    // The picture's alpha is the dim's: the wash is as much weaker as this.
    share = washShare(k, dark),
    part = (shift: number) =>
      Math.round(((color >> shift) & 255) * share) << shift;
  return {
    alpha: (dark ? DARK : DIM) * shown,
    tint: part(16) | part(8) | part(0),
  };
}

/** The dim alone, as a canvas can hold it. */
export function makeDim(textures: Phaser.Textures.TextureManager) {
  if (textures.exists(DIM_KEY)) return;
  const canvas = document.createElement("canvas"),
    c = canvas.getContext("2d")!,
    half = SIZE / 2,
    furthest = DIM_STOPS[DIM_STOPS.length - 1][0],
    dark = c.createRadialGradient(half, half, 0, half, half, furthest * half);
  canvas.width = canvas.height = SIZE;
  for (const [at, value] of DIM_STOPS)
    dark.addColorStop(at / furthest, `rgba(0,0,0,${value})`);
  c.fillStyle = dark;
  c.fillRect(0, 0, SIZE, SIZE);
  addCanvasTexture(textures, DIM_KEY, canvas);
}

/** Its texture, made once a game: without WebGL, the dim's. */
export function makeVeil({ sys, textures }: Phaser.Scene) {
  const renderer = sys.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
  if (!renderer?.gl) return makeDim(textures);
  if (textures.exists(KEY)) return;
  const { LINEAR, CLAMP_TO_EDGE, RGBA } = renderer.gl;
  textures.addGLTexture(
    KEY,
    renderer.createTexture2D(
      0,
      LINEAR,
      LINEAR,
      CLAMP_TO_EDGE,
      CLAMP_TO_EDGE,
      RGBA,
      veilPixels(),
      SIZE,
      SIZE,
      // Not multiplied by its alpha: it has light where it has none.
      false,
    ),
  );
}

/** The veil over one scene's view, under its words and buttons. */
export class ScreenVeil {
  /** The one picture, or the dim where the wash is a picture of its own. */
  private readonly image: Phaser.GameObjects.Image;
  private readonly wash?: Phaser.GameObjects.Image;
  /** `together`: as one picture, which only WebGL can draw. */
  constructor(
    private readonly scene: Phaser.Scene,
    together = scene.textures.exists(KEY),
  ) {
    const over = (key: string, depth: number) =>
      scene.add
        .image(0, 0, key)
        .setScrollFactor(0)
        .setDepth(depth)
        .setVisible(false);
    this.image = over(together ? KEY : DIM_KEY, 4.9);
    if (!together) this.wash = over(WASH_KEY, 4.95).setBlendMode(ADD);
  }
  hide() {
    this.image.setVisible(false);
    this.wash?.setVisible(false);
  }
  /** Lays it as `veilAt` says. */
  show(k: number, color: number, dark: boolean) {
    const { width, height, zoom } = this.scene.cameras.main,
      { alpha, tint } = veilAt(k, color, dark),
      lay = (image: Phaser.GameObjects.Image, size: number, past: number) =>
        image
          .setVisible(true)
          .setPosition(width / 2, height / 2)
          .setScale(
            (width * past) / size / (zoom || 1),
            (height * past) / size / (zoom || 1),
          );
    lay(this.image, SIZE, PAST).setAlpha(alpha);
    if (!this.wash) this.image.setTint(tint);
    // A canvas draws no tint, so the wash is weakened by its alpha alone.
    else
      lay(this.wash, WASH_SIZE, WASH_REACH)
        .setTint(color)
        .setAlpha(alpha * washShare(k, dark));
  }
  destroy() {
    this.image.destroy();
    this.wash?.destroy();
  }
}
