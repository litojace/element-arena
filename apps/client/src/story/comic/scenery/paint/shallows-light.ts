/**
 * Pearlwater Shallows at other hours (chapter 2, panels 7, 7a, 9, 14 to 16):
 * the same painting in another light, laid over what is already painted and
 * nowhere else; lamps lit after; and a thing painted out of focus.
 */
import { bloom, css, type Ctx, type RGB } from "./brush";
import { SHALLOWS } from "./shallows-palette";

/** A canvas like `c`'s, with what is painted on it so far. */
function copyOf(c: Ctx) {
  const copy = document.createElement("canvas");
  copy.width = c.canvas.width;
  copy.height = c.canvas.height;
  copy.getContext("2d")!.drawImage(c.canvas, 0, 0);
  return copy;
}

/**
 * Turn everything painted on `c` to another light: multiplied by `top` at
 * height y0 easing to `foot` at y1 (the picture's units). Bare canvas stays
 * bare.
 */
export function relight(c: Ctx, y0: number, y1: number, top: RGB, foot: RGB) {
  const shape = copyOf(c);
  const { width, height } = c.canvas;
  c.save();
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, css(top));
  g.addColorStop(1, css(foot));
  c.globalCompositeOperation = "multiply";
  c.fillStyle = g;
  // The gradient is in the picture's units; the fill covers it all.
  const k = c.getTransform().a;
  c.fillRect(0, 0, width / k, height / k);
  c.globalCompositeOperation = "destination-in";
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(shape, 0, 0);
  c.restore();
  shape.width = shape.height = 0;
}

/** `paint` on a bare layer of its own, then laid over `c`: for a scene that
 *  relights what it paints without touching what is under it. */
export function onLayer(c: Ctx, paint: (c: Ctx) => void) {
  const layer = document.createElement("canvas");
  layer.width = c.canvas.width;
  layer.height = c.canvas.height;
  const l = layer.getContext("2d")!;
  l.setTransform(c.getTransform());
  paint(l);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(layer, 0, 0);
  c.restore();
  layer.width = layer.height = 0;
}

/** A lit lamp or window at (x, y): its hot heart, its warmth around it. */
export function lit(c: Ctx, x: number, y: number, r: number) {
  c.save();
  c.globalCompositeOperation = "screen";
  bloom(c, x, y, r * 5, r * 5, SHALLOWS.lampLight, 0.42);
  bloom(c, x, y, r * 2, r * 2, SHALLOWS.lampLight, 0.7);
  c.restore();
  bloom(c, x, y, r, r, SHALLOWS.duskSun, 0.95);
}

/**
 * What a low light behind everything on `c` leaves on it: a bright edge
 * `(dx, dy)` px wide on the sides that look that way (dx over 0: the left).
 */
export function rimLight(
  c: Ctx,
  { dx, dy, col, a }: { dx: number; dy: number; col: RGB; a: number },
) {
  const k = c.getTransform().a;
  const rim = copyOf(c);
  const r = rim.getContext("2d")!;
  r.globalCompositeOperation = "destination-out";
  r.drawImage(c.canvas, dx * k, dy * k);
  r.globalCompositeOperation = "source-in";
  r.fillStyle = css(col, a);
  r.fillRect(0, 0, rim.width, rim.height);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.drawImage(rim, 0, 0);
  c.restore();
  rim.width = rim.height = 0;
}
