/**
 * The close-up's brushes: the Plaza's (plaza/paint/brush.ts: the dens'
 * painted look, its light from the upper left) at this view's size, and the
 * night it is seen in. Build-time only (scripts/fishing-scene).
 *
 * Everything here is painted lit from the left, as the brushes are, and
 * saved mirrored (build.ts): this scene's sun stands on the right.
 */
import { INK_LINE } from "../../../lobby-dens/kit";
import { hex, inkCss, mix, type Ctx, type RGB } from "../../paint/brush";
import { VIEW } from "../scene-frame";

export * from "../../paint/brush";

/** View units per den drawing unit: a den is 720 units tall. */
const UNIT = VIEW.h / 720;
/** An ink line named `w` wide in den units (outlines 2-5), as drawn here. */
export const pen = (w: number) => w * INK_LINE * UNIT;

/** Stroke the current path with the pen, `w` den units wide. */
export function ink(c: Ctx, w = 2.2, a = 0.7) {
  c.lineWidth = pen(w);
  c.strokeStyle = inkCss(a);
  c.lineJoin = c.lineCap = "round";
  c.stroke();
}

/** A layer painted apart, then veiled by `k` of the air between (`haze`). */
export function far(c: Ctx, k: number, haze: RGB, draw: (s: Ctx) => void) {
  const cv = document.createElement("canvas");
  cv.width = c.canvas.width;
  cv.height = c.canvas.height;
  const s = cv.getContext("2d")!;
  s.setTransform(c.getTransform());
  draw(s);
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = "source-atop";
  s.globalAlpha = k;
  s.fillStyle = `rgb(${haze.join(",")})`;
  s.fillRect(0, 0, cv.width, cv.height);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(cv, 0, 0);
  c.restore();
  cv.width = cv.height = 0;
}

/** Draw at (x, y), `k` times its size, turned over if `flip`. */
export function at(
  c: Ctx,
  x: number,
  y: number,
  k: number,
  draw: () => void,
  flip = false,
) {
  c.save();
  c.translate(x, y);
  c.scale(flip ? -k : k, k);
  draw();
  c.restore();
}

/** The Plaza's night, as its light map leaves it: moonlit blue over the
 * day's colours, never grey. */
const MOONLIT: RGB = hex("#5f7cc4");
const DARK: RGB = hex("#0c1a40");
/**
 * A day picture seen by night: every pixel takes the moon's blue, the
 * shades sink to navy, the lit faces keep a little silver. `lift` (0..1)
 * brightens it (the water, under the moon).
 */
export function asNight(cv: HTMLCanvasElement, lift = 0) {
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  const img = c.getImageData(0, 0, cv.width, cv.height),
    d = img.data;
  const k = 0.72 + lift * 0.4;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const lum = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
    // A little of the colour goes, as it does by moonlight.
    const grey = lum * 255;
    const day: RGB = mix([d[i], d[i + 1], d[i + 2]], [grey, grey, grey], 0.22);
    const lit = day.map((v, n) => (v * MOONLIT[n]) / 255) as RGB;
    const silver = Math.max(0, lum - 0.62) * 0.5;
    const col = mix(
      mix(DARK, lit, k * (0.55 + lum * 0.55)),
      [186, 206, 255],
      silver,
    );
    d[i] = col[0];
    d[i + 1] = col[1];
    d[i + 2] = col[2];
  }
  c.putImageData(img, 0, 0);
}
