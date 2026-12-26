import type Phaser from "phaser";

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
 */
const KEY = "fx-veil";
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
  [0.47, 0],
  [0.993, 0.35],
  [1.422, 1],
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

/** How it is laid `k` of the way through (0 to 1): it rises fast, holds and
 * eases out, the wash a little ahead of the dim. `dark`: without the wash. */
export function veilAt(k: number, color: number, dark: boolean) {
  const shown = k < 0.12 ? k / 0.12 : k < 0.5 ? 1 : 2 - 2 * k,
    // The picture's alpha is the dim's: the wash is as much weaker as this.
    share = dark ? 0 : (WASH / DIM) * (1 - k),
    part = (shift: number) =>
      Math.round(((color >> shift) & 255) * share) << shift;
  return {
    alpha: (dark ? DARK : DIM) * shown,
    tint: part(16) | part(8) | part(0),
  };
}

/** Its texture, made once a game. Without WebGL there is none, and no veil. */
export function makeVeil({ sys, textures }: Phaser.Scene) {
  const renderer = sys.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
  if (!renderer?.gl || textures.exists(KEY)) return;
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
  private readonly image?: Phaser.GameObjects.Image;
  constructor(private readonly scene: Phaser.Scene) {
    if (scene.textures.exists(KEY))
      this.image = scene.add.image(0, 0, KEY).setScrollFactor(0).setDepth(4.9);
  }
  hide() {
    this.image?.setVisible(false);
  }
  /** Lays it as `veilAt` says. */
  show(k: number, color: number, dark: boolean) {
    const { width, height, zoom } = this.scene.cameras.main,
      { alpha, tint } = veilAt(k, color, dark),
      scale = PAST / SIZE / (zoom || 1);
    this.image
      ?.setVisible(true)
      .setPosition(width / 2, height / 2)
      .setScale(width * scale, height * scale)
      .setTint(tint)
      .setAlpha(alpha);
  }
  destroy() {
    this.image?.destroy();
  }
}
