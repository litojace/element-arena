/**
 * A rig as it stands this frame, copied: the same images at the same places
 * from the same atlas, so nothing moves or changes when a live rig gives way
 * to its copy, and a standing Keeper costs no work of ours a frame.
 */
import type Phaser from "phaser";

type Piece = Phaser.GameObjects.GameObject;
type Box = Phaser.GameObjects.Container;
type Picture = Phaser.GameObjects.Image;
type Lines = Phaser.GameObjects.Graphics;

const isBox = (o: Piece): o is Box => o.type === "Container";
const isPicture = (o: Piece): o is Picture => o.type === "Image";
const isLines = (o: Piece): o is Lines => o.type === "Graphics";

/** Copy `from` (what of it shows) into the scene, at its depth. */
export function frozenCopy(from: Box): Box {
  return copyBox(from).setDepth(from.depth);
}

function place<T extends Box | Picture | Lines>(copy: T, from: T): T {
  return copy
    .setPosition(from.x, from.y)
    .setRotation(from.rotation)
    .setScale(from.scaleX, from.scaleY)
    .setAlpha(from.alpha)
    .setBlendMode(from.blendMode) as T;
}

function copyBox(from: Box): Box {
  const { scene } = from;
  const copy = place(scene.add.container(0, 0), from);
  for (const child of from.list) {
    if (isBox(child)) {
      if (child.visible) copy.add(copyBox(child));
    } else if (isPicture(child)) {
      if (child.visible) copy.add(copyPicture(child));
    } else if (isLines(child)) {
      if (child.visible && child.commandBuffer.length)
        copy.add(copyLines(child));
    } else
      throw new Error(
        `A Keeper's rig has a ${child.type}: teach frozen-copy.ts`,
      );
  }
  return copy;
}

function copyPicture(from: Picture): Picture {
  const copy = place(
    from.scene.add.image(0, 0, from.texture.key, from.frame.name),
    from,
  )
    .setOrigin(from.originX, from.originY)
    .setFlip(from.flipX, from.flipY)
    .setTint(from.tintTopLeft);
  const crop = (from as unknown as { _crop?: Phaser.Geom.Rectangle })._crop;
  if (from.isCropped && crop)
    copy.setCrop(crop.x, crop.y, crop.width, crop.height);
  return copy;
}

function copyLines(from: Lines): Lines {
  const copy = place(from.scene.add.graphics(), from);
  copy.commandBuffer = [...from.commandBuffer];
  return copy;
}
