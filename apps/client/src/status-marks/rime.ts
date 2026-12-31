import type Phaser from "phaser";
import { sizeByResolution } from "../animation/rig-textures";

/**
 * Rime on a frozen fighter: a band of blue-white along whatever faces up and
 * left (its head, ears, shoulders, what it holds), where the light falls and
 * frost settles. It is the fighter's own parts, filled pale, a little higher
 * and just behind it: the body itself stays whole, its ink line too.
 */
const RIME = 0xe2f6ff;
/** How far past the fighter's outline it shows, in its rig's units. */
const LEFT = 1.4,
  UP = 3.2;
/** Behind its body, before what stands behind it. */
const JUST_BEHIND = 1e-5;
/** Made with the scene: enough for a match, more only if a crowd freezes. */
const FIGHTERS = 4,
  PARTS = 28;
const NORMAL = 0;
/** Parts whose rime is behind the head or body whichever way they turn, by
 * their texture's name (animation/assets.ts, rigKey). */
const COVERED = /-(eyes|leg[LR])\b/;

interface Coat {
  layer: Phaser.GameObjects.Container;
  parts: Phaser.GameObjects.Image[];
}

export class Rime {
  private coats: Coat[] = [];
  private used = 0;

  constructor(private scene: Phaser.Scene) {
    for (let i = 0; i < FIGHTERS; i++) this.coats.push(this.coat());
  }
  private part(layer: Phaser.GameObjects.Container) {
    const image = sizeByResolution(this.scene.add.image(0, 0, "__DEFAULT"));
    layer.add(image);
    return image;
  }
  private coat(): Coat {
    const layer = this.scene.add.container(0, 0).setVisible(false);
    return {
      layer,
      parts: Array.from({ length: PARTS }, () => this.part(layer)),
    };
  }

  /** Before the fighters are drawn: last frame's rime is gone. */
  begin() {
    for (let i = 0; i < this.used; i++) this.coats[i]!.layer.setVisible(false);
    this.used = 0;
  }

  /** Lay it behind `root`, a fighter's rig as posed this frame. */
  cover(root: Phaser.GameObjects.Container, lit: number) {
    if (lit <= 0 || !root.visible) return;
    const coat = (this.coats[this.used++] ??= this.coat());
    coat.layer
      .setVisible(true)
      .setPosition(root.x, root.y)
      .setScale(root.scaleX, root.scaleY)
      .setRotation(root.rotation)
      .setAlpha(root.alpha * lit)
      .setDepth(root.depth - JUST_BEHIND);
    let n = 0;
    for (const child of root.list) {
      const from = child as Phaser.GameObjects.Image;
      // Lights and see-through pieces gather no frost.
      if (
        from.type !== "Image" ||
        !from.visible ||
        from.blendMode !== NORMAL ||
        from.alpha < 1 ||
        COVERED.test(from.texture.key)
      )
        continue;
      const to = (coat.parts[n++] ??= this.part(coat.layer));
      if (to.texture.key !== from.texture.key) to.setTexture(from.texture.key);
      to.setVisible(true)
        .setOrigin(from.originX, from.originY)
        .setPosition(from.x - LEFT, from.y - UP)
        .setScale(from.scaleX, from.scaleY)
        .setRotation(from.rotation)
        .setFlip(from.flipX, from.flipY)
        .setTintFill(RIME);
    }
    for (; n < coat.parts.length; n++) coat.parts[n]!.setVisible(false);
  }
}
