import type Phaser from "phaser";

/** One picture placed this frame (see FxPictures.draw), in world px. */
export interface PicturePlace {
  /** The texture and frame. */
  texture: string;
  frame: string;
  x: number;
  y: number;
  /** The point of the frame that sits on (x, y), as shares of its size. */
  originX: number;
  originY: number;
  scaleX: number;
  scaleY: number;
  /** What it is drawn over and under (the scene's depths). */
  depth: number;
  alpha?: number;
  rotation?: number;
  tint?: number;
}

/**
 * Pictures an effect is made of (sculpted rock, water), part of the effects
 * engine (fx-engine.ts, `fx.picture`): pooled images placed again every
 * frame, their area counted like the glows'. Their textures are loaded
 * before the fight; one that is missing is not drawn.
 */
export class FxPictures {
  private readonly pool: Phaser.GameObjects.Image[] = [];
  /** Its images, shown or waiting for a fuller frame. */
  get images(): readonly Phaser.GameObjects.Image[] {
    return this.pool;
  }
  /** How many have been placed this frame. */
  used = 0;
  /** How many are shown from before this frame: the rest are hidden already. */
  private shown = 0;
  /** What has been placed this frame, in world px². */
  area = 0;

  constructor(private readonly scene: Phaser.Scene) {}
  /** Makes the first `count` images ahead, hidden. */
  prepare(count: number) {
    while (this.pool.length < count)
      this.pool.push(this.scene.add.image(0, 0, "__DEFAULT").setVisible(false));
  }
  begin() {
    // Counted here, not as the last frame ended: a hit that comes between two
    // frames places its first pictures then.
    this.shown = this.used;
    this.used = 0;
    this.area = 0;
  }
  draw(p: PicturePlace) {
    const alpha = Math.min(1, p.alpha ?? 1);
    if (alpha <= 0.01 || !p.scaleX || !p.scaleY) return;
    if (!this.scene.textures.exists(p.texture)) return;
    let image = this.pool[this.used];
    if (!image) {
      image = this.scene.add.image(0, 0, p.texture, p.frame);
      this.pool.push(image);
    }
    this.used++;
    image
      .setTexture(p.texture, p.frame)
      .setOrigin(p.originX, p.originY)
      .setPosition(p.x, p.y)
      .setScale(p.scaleX, p.scaleY)
      .setRotation(p.rotation ?? 0)
      .setAlpha(alpha)
      .setTint(p.tint ?? 0xffffff)
      .setVisible(true);
    // Setting a depth sorts the whole scene again, even to the same one.
    if (image.depth !== p.depth) image.setDepth(p.depth);
    this.area += Math.abs(image.displayWidth * image.displayHeight);
  }
  end() {
    for (let i = this.used; i < this.shown; i++) this.pool[i].setVisible(false);
  }
  destroy() {
    for (const image of this.pool) image.destroy();
    this.pool.length = 0;
  }
}
