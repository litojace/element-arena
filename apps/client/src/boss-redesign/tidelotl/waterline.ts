// A piece that dips into the water shows only what is above the depth where
// the water turns opaque; going under, it fades out with its depth instead.
// Its picture may lie any way round, so the side to leave out is the one that
// points down.
import type Phaser from "phaser";
import { MURK } from "../../boss-tidelotl";

type Image = Phaser.GameObjects.Image;
/** What this reads of a placement (boss-tidelotl.ts). */
interface Dipped {
  key: string;
  cut?: number;
  fade?: number;
  /** The part of a piece that is going under, below its `cut`. */
  under?: boolean;
}

/** Seen through this much water: red, green and blue, each 0–1. */
const DEEP_TINT = [0.62, 0.83, 0.86];
/** A color `depth` (0–1) under: the water takes to it little by little. */
const through = (color: number, depth: number) =>
  DEEP_TINT.reduce((out, k, i) => {
    const bits = 16 - 8 * i,
      own = (color >> bits) & 255;
    return out | (Math.round(own * (1 + (k - 1) * depth)) << bits);
  }, 0);
/** Each piece going under in two: what is above the water, and what fades below. */
export function* throughWater<P extends Dipped>(pieces: Iterable<P>) {
  for (const p of pieces) {
    yield p;
    if (p.fade)
      yield {
        ...p,
        key: `${p.key}~`,
        under: true,
      };
  }
}
/**
 * How much of a light on its body shows (0–1), `y` below the surface: it fades
 * with the body, and with its depth as the body goes under.
 */
export const lightThrough = (
  { alpha, sunk = 0 }: { alpha: number; sunk?: number },
  y: number,
) => alpha * (1 - sunk * Math.min(1, Math.max(0, y / MURK)));
/** Show an image, already placed and lit, as its placement lies in the water. */
export function dip(img: Image, { cut, fade, under }: Dipped) {
  if (!under || cut === undefined || !fade) return cropAt(img, cut);
  const line = middleLine(img),
    part = line.between(cut, cut + fade);
  if (!part) return void img.setVisible(false);
  const { alpha, tintTopLeft: color } = img,
    // Its two ends: 0 deep at the surface, 1 lost to sight. The same all the
    // way across, or a tilted piece would show an edge where it is cropped.
    [first, last] = [part.from, part.to].map((at) =>
      Math.min(1, Math.max(0, (line.height(at) - cut) / fade)),
    ),
    corners = line.along
      ? [first, first, last, last]
      : [first, last, first, last],
    [a, b, c, d] = corners.map((depth) => alpha * (1 - depth)),
    [e, f, g, h] = corners.map((depth) => through(color, depth));
  cropTo(img, line.along, part).setAlpha(a, b, c, d).setTint(e, f, g, h);
}
/** Show an image, already placed, down to the height `cut` (y, in its container). */
export function cropAt(img: Image, cut = Infinity) {
  const line = middleLine(img),
    part = line.between(-Infinity, cut);
  if (!part) img.setVisible(false);
  else if (part.to - part.from < line.size) cropTo(img, line.along, part);
  else if (img.isCropped) img.setCrop();
}
interface Part {
  from: number;
  to: number;
}
const cropTo = (img: Image, along: boolean, { from, to }: Part) =>
  along
    ? img.setCrop(0, from, img.frame.width, to - from)
    : img.setCrop(from, 0, to - from, img.frame.height);
/** The line down the middle of a picture, along the side that points down more. */
function middleLine(img: Image) {
  const { width: w, height: h } = img.frame,
    // How far down the screen one of its own pixels goes, across it and along it.
    downAcross = Math.sin(img.rotation) * img.scaleX,
    downAlong = Math.cos(img.rotation) * img.scaleY,
    along = Math.abs(downAlong) >= Math.abs(downAcross),
    [step, size, origin] = along
      ? [downAlong || 1, h, img.originY * h]
      : [downAcross, w, img.originX * w],
    start =
      img.y +
      (along
        ? (0.5 - img.originX) * w * downAcross
        : (0.5 - img.originY) * h * downAlong),
    at = (y: number) =>
      Math.min(size, Math.max(0, origin + (y - start) / step));
  return {
    along,
    size,
    /** How far down the screen one of its pixels is. */
    height: (pixel: number) => start + (pixel - origin) * step,
    /** Its pixels between two heights on the screen, if there are any. */
    between(top: number, bottom: number): Part | undefined {
      const from = Math.min(at(top), at(bottom)),
        to = Math.max(at(top), at(bottom));
      return to > from ? { from, to } : undefined;
    },
  };
}
