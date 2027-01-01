import type Phaser from "phaser";
import { putAwayKey } from "./assets";
import { approach, eased } from "./presence-fade";
import { pivotOf, sizeByResolution, turnAbout } from "./rig-textures";
import type { TwinOrder } from "./twin-order";

/** How long the mallet takes to go from the paw, and to come back (ms). */
const PUT_AWAY = 100;

/**
 * The mallet a rig's arm is drawn with, while a move swings a bigger one
 * (AnimationPose.swinging): it fades out of the paw and back in after, so
 * there is one mallet. The arm shows its drawing without the mallet, and a
 * twin over it, the arm as it always is, fades. A costume that holds
 * something else has no such drawing (art/held-piece.ts) and keeps it.
 */
export class HeldMallet {
  /** How much of it is in the paw, 0 to 1. */
  private there = 1;
  private twin?: Phaser.GameObjects.Image;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly arm: Phaser.GameObjects.Image,
    private readonly twins: TwinOrder,
  ) {}

  /** Once the arm is posed; `key` is the texture it has with its mallet. */
  show(key: string, swinging: boolean, dtMs: number) {
    this.there = approach(this.there, !swinging, dtMs, PUT_AWAY, PUT_AWAY);
    const away = putAwayKey(key),
      apart = this.there < 1 && this.scene.textures.exists(away);
    wear(this.arm, apart ? away : key, this.arm);
    if (apart) this.fade(this.held(key), key);
    else this.twin?.setVisible(false);
  }

  /** The arm with its mallet, over the arm without; made at its first swing. */
  private held(key: string) {
    if (this.twin) return this.twin;
    const twin = sizeByResolution(this.scene.add.image(0, 0, key));
    this.twins.add(twin);
    return (this.twin = twin);
  }

  private fade(twin: Phaser.GameObjects.Image, key: string) {
    const { arm } = this;
    wear(twin, key, arm);
    this.twins.seat(twin, arm);
    twin
      .setPosition(arm.x, arm.y)
      .setScale(arm.scaleX, arm.scaleY)
      .setRotation(arm.rotation)
      .setTint(arm.tintTopLeft)
      .setVisible(arm.visible)
      .setAlpha(arm.alpha * eased(this.there));
  }
}

/**
 * Shows `key` on an image turned about the arm's own pivot, to the arm's side.
 * A new texture brings the pivot of the view it was drawn for, and an arm may
 * show another view's, mirrored (mirrored-art.ts).
 */
function wear(
  image: Phaser.GameObjects.Image,
  key: string,
  arm: Phaser.GameObjects.Image,
) {
  // Before its texture changes: it may be the arm's own image.
  const pivot = pivotOf(arm);
  if (image.texture.key !== key) image.setTexture(key);
  turnAbout(image, pivot, arm.flipX);
}
