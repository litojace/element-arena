/**
 * How brightly a Keeper is lit in the Octave: its images' tint and its
 * glows' strength, over whatever its rig gave them this frame.
 */
import type Phaser from "phaser";

/** Unlit, a Keeper keeps this share of each colour: cool and dim, not a hole. */
const UNLIT = { r: 0.36, g: 0.34, b: 0.46 };

/** `colour` as lit by `light`, 0 (dim) to 1 (as painted). */
export function litColour(colour: number, light: number) {
  const of = (shift: number, dim: number) =>
    Math.round(((colour >> shift) & 255) * (dim + (1 - dim) * light)) << shift;
  return of(16, UNLIT.r) | of(8, UNLIT.g) | of(0, UNLIT.b);
}

/** A drawn piece as it was before it was lit, so it can be lit again. */
interface Raw {
  image: Phaser.GameObjects.Image;
  tint: number;
}
/** A figure's pieces and its glow layers. */
export class LitPieces {
  private readonly images: Raw[] = [];
  private readonly glows: {
    box: Phaser.GameObjects.Container;
    alpha: number;
  }[] = [];

  constructor(roots: readonly Phaser.GameObjects.Container[]) {
    roots.forEach((root) => this.collect(root));
  }
  private collect(box: Phaser.GameObjects.Container) {
    // An additive layer is light of its own: it dims whole.
    if (box.blendMode === 1) {
      this.glows.push({ box, alpha: box.alpha });
      return;
    }
    for (const child of box.list)
      if (child.type === "Container")
        this.collect(child as Phaser.GameObjects.Container);
      else if (child.type === "Image") {
        const image = child as Phaser.GameObjects.Image;
        this.images.push({ image, tint: image.tintTopLeft });
      }
  }
  /** Its glow layers as its rig made them: the rig sets only its images. */
  unlight() {
    for (const { box, alpha } of this.glows) box.setAlpha(alpha);
  }
  light(light: number) {
    for (const { image, tint } of this.images)
      image.setTint(litColour(tint, light));
    for (const { box, alpha } of this.glows)
      box.setAlpha(alpha * (0.25 + 0.75 * light));
  }
}
