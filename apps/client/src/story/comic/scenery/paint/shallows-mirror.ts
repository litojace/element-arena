/**
 * What stands or floats in the Shallows' water, and the broken picture of
 * itself the water gives back (chapter 2, panels 7, 10 and 14).
 */
import { clamp01, fbm, type Ctx } from "./brush";
import { onLayer } from "./shallows-light";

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
