// A piece that dips into the water shows only what is above the depth where
// the water turns opaque. Its picture may lie any way round, so the side to
// leave out is the one that points down.
import type Phaser from "phaser";

type Image = Phaser.GameObjects.Image;

/** Show an image, already placed, down to the height `cut` (y, in its container). */
export function cropAt(img: Image, cut: number | undefined) {
  if (cut === undefined) {
    if (img.isCropped) img.setCrop();
    return;
  }
  const { width: w, height: h } = img.frame,
    sin = Math.sin(img.rotation),
    cos = Math.cos(img.rotation),
    // How far down the screen one of its own pixels goes, across it and along it.
    acrossY = sin * img.scaleX,
    alongY = cos * img.scaleY,
    along = Math.abs(alongY) >= Math.abs(acrossY),
    [step, size, origin] = along
      ? [alongY, h, img.originY * h]
      : [acrossY, w, img.originX * w],
    // Where its middle line meets the cut.
    middle = along
      ? (0.5 - img.originX) * w * acrossY
      : (0.5 - img.originY) * h * alongY,
    at = origin + (cut - img.y - middle) / (step || 1),
    from = step > 0 ? 0 : Math.max(0, at),
    to = step > 0 ? Math.min(size, at) : size;
  if (to <= from) img.setVisible(false);
  else if (from <= 0 && to >= size) {
    if (img.isCropped) img.setCrop();
  } else if (along) img.setCrop(0, from, w, to - from);
  else img.setCrop(from, 0, to - from, h);
}
