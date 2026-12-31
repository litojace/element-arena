import type Phaser from "phaser";

/** The most pairs of corners a strip has. */
export const STRIP_PAIRS = 72;
/** Room for one number across and one down for every corner. */
export const stripNumbers = () => new Float32Array(STRIP_PAIRS * 4);

/** One strip of a picture placed this frame, in world px. */
export interface StripPlace {
  texture: string;
  frame: string;
  /** How many pairs of corners it has, one on each side. */
  pairs: number;
  /** x and y of each corner, left then right, from one end to the other. */
  corners: Float32Array;
  /** Where in the picture each corner is: shares of its width and height. */
  spots: Float32Array;
  /** How strong it is at each pair, 0 to 1. */
  strengths: Float32Array;
  alpha: number;
  depth: number;
}

/**
 * Pictures bent to a shape (fire wound round a funnel), part of the effects
 * engine (fx-engine.ts, `fx.strip`): one draw call each, however it bends.
 * Pooled and placed again every frame, as FxPictures are.
 */
export class FxStrips {
  private readonly pool: Phaser.GameObjects.Rope[] = [];
  private used = 0;
  /** What has been placed this frame, in world px². */
  area = 0;
  constructor(private readonly scene: Phaser.Scene) {}

  /** Every strip it has, shown or hidden. */
  get strips(): readonly Phaser.GameObjects.Rope[] {
    return this.pool;
  }
  /** Makes the first `count` ahead, hidden. */
  prepare(count: number) {
    while (this.pool.length < count) this.pool.push(this.make());
  }
  begin() {
    this.used = 0;
    this.area = 0;
  }
  draw(p: StripPlace) {
    if (p.alpha <= 0.01 || p.pairs < 2) return;
    if (!this.scene.textures.exists(p.texture)) return;
    this.prepare(this.used + 1);
    const strip = this.pool[this.used++];
    strip.setTexture(p.texture, p.frame).setAlpha(p.alpha);
    fill(strip.vertices, p.corners, p.pairs);
    fill(strip.uv, p.spots, p.pairs);
    ontoTexture(strip);
    for (let i = 0; i < STRIP_PAIRS; i++)
      strip.alphas[i * 2] = strip.alphas[i * 2 + 1] =
        p.strengths[Math.min(i, p.pairs - 1)];
    // Its corners are given: Phaser must not work them out from its points.
    strip.dirty = false;
    if (strip.depth !== p.depth) strip.setDepth(p.depth);
    strip.setVisible(true);
    this.area += areaOf(p);
  }
  end() {
    for (let i = this.used; i < this.pool.length; i++)
      this.pool[i].setVisible(false);
  }
  destroy() {
    for (const strip of this.pool) strip.destroy();
    this.pool.length = 0;
  }

  private make() {
    const points = Array.from({ length: STRIP_PAIRS }, () => ({ x: 0, y: 0 }));
    return this.scene.add
      .rope(0, 0, "__DEFAULT", undefined, points)
      .setTintFill(false)
      .setVisible(false);
  }
}
/** `from`'s pairs into `to`, the last one again for those it has no use for. */
function fill(to: Float32Array, from: Float32Array, pairs: number) {
  const n = pairs * 4;
  for (let i = 0; i < to.length; i++) to[i] = from[i < n ? i : n - 4 + (i % 4)];
}
/** Its places in the picture, as places in the texture the picture is on. */
function ontoTexture({ uv, frame }: Phaser.GameObjects.Rope) {
  const { u0, v0, u1, v1 } = frame;
  for (let i = 0; i < uv.length; i += 2) {
    uv[i] = u0 + (u1 - u0) * uv[i];
    uv[i + 1] = v0 + (v1 - v0) * uv[i + 1];
  }
}
/** About: each stretch as wide as its middle. */
function areaOf({ corners: c, pairs }: StripPlace) {
  let area = 0;
  for (let i = 4; i < pairs * 4; i += 4) {
    const wide = (c[i + 2] - c[i] + c[i - 2] - c[i - 4]) / 2,
      tall = (c[i + 1] + c[i + 3] - c[i - 3] - c[i - 1]) / 2;
    area += Math.abs(wide * tall);
  }
  return area;
}
