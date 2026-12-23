/**
 * What stands or floats in the Shallows' water, and the broken picture of
 * itself the water gives back (chapter 2, panels 7, 10 and 14).
 */
import { clamp01, fbm, mix, texture, tone, type Ctx, type RGB } from "./brush";
import { onLayer } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";

/**
 * Paint a thing on `c` with its reflection under it. `foot(x)` is where it
 * meets the water at x (px, the picture's units); `a` how strongly the
 * water holds it. The reflection hangs straight down, squashed as low water
 * squashes it, breaks into ripples and fades.
 */
export function standIn(
  c: Ctx,
  foot: (x: number) => number,
  a: number,
  paint: (c: Ctx) => void,
) {
  onLayer(c, (s) => {
    paint(s);
    const { width, height } = s.canvas;
    const k = s.getTransform().a;
    const from = s.getImageData(0, 0, width, height).data;
    const out = s.createImageData(width, height);
    const SQUASH = 0.62;
    for (let px = 0; px < width; px++) {
      const x = px / k,
        y0 = foot(x);
      for (let py = Math.max(0, Math.ceil(y0 * k)); py < height; py++) {
        const down = py / k - y0;
        const wave = fbm(x / 60, py / k / 3.4, 690, 2) - 0.5;
        // The farther down, the more a ripple throws it aside.
        const sx = Math.round((x + wave * (3 + down * 0.42)) * k),
          sy = Math.round((y0 - down / SQUASH) * k);
        if (sy < 0) break;
        if (sx < 0 || sx >= width) continue;
        const at = (sy * width + sx) * 4;
        const alpha = from[at + 3];
        if (!alpha) continue;
        const to = (py * width + px) * 4;
        const gap = clamp01((wave + 0.22) * 6);
        out.data[to] = from[at];
        out.data[to + 1] = from[at + 1];
        out.data[to + 2] = from[at + 2];
        out.data[to + 3] = alpha * a * gap * clamp01(1 - down / 190);
      }
    }
    // Under what stands there, which is painted over it again.
    const image = document.createElement("canvas");
    image.width = width;
    image.height = height;
    image.getContext("2d")!.putImageData(out, 0, 0);
    s.save();
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.globalCompositeOperation = "destination-over";
    s.drawImage(image, 0, 0);
    s.restore();
    image.width = image.height = 0;
  });
}

export const AFLOAT_SIZE = { w: 460, h: 120 } as const;
/** The evening's own water, close to the eye (shallows-return). */
const NEAR_WATER: RGB = [110, 146, 173];
/**
 * The water in front of someone afloat: over their belly from its waterline
 * down, foam where they push it aside, gone into the sea around it.
 */
export function afloat(c: Ctx) {
  const { w, h } = AFLOAT_SIZE;
  texture(c, 0, 0, w, h, 1, (x, y) => {
    const u = (x - w / 2) / (w / 2);
    const line = 14 + 20 * (1 - u * u) + (fbm(x / 26, 1, 680, 2) - 0.5) * 9;
    const down = y - line;
    if (down < 0) return [0, 0, 0, 0];
    const swell = fbm(x / 70, y / 9, 681, 3) - 0.5;
    const froth = fbm(x / 17, y / 5, 682, 3) - 0.5;
    const col = mix(
      tone(NEAR_WATER, swell * 0.5),
      SHALLOWS.foam,
      clamp01(1 - down / 9 + froth * 1.6) * 0.85,
    );
    const out = Math.hypot(u, down / (h - 24));
    return [...col, 255 * clamp01((1 - out) * 3) * clamp01(down)] as [
      number,
      number,
      number,
      number,
    ];
  });
}
