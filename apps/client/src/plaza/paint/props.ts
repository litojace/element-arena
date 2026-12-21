/**
 * The Plaza's props repainted in the dens' look (docs/plaza-paint.md):
 * every baked sprite the Plaza draws that isn't greenery (lamps, benches,
 * the fountain's stone, the arch, the stage's rig, the food truck, houses,
 * animals) is taken as drawn and given what the dens' props got
 * (lobby-dens/paint-kit.ts bakeMarkups): its dark ink warmed to the dens'
 * brown, a soft shade inside the edges facing away from the light, a soft
 * light inside those facing it, a gentle fall of light and a faint grain.
 * The shapes and their lines' widths stay as drawn.
 */
import { volume } from "../../lobby-dens/paint-kit";
import type { Sprite } from "../../hub-art/gfx";

/** The dens' warm ink (paint-kit.ts bakeMarkups: #4a2e1c), as RGB. */
const WARM = [74, 46, 28] as const;

/**
 * Warm every dark, greyish pixel toward the dens' brown ink, the darker
 * the more: the Plaza's outlines were near-black and purple-black.
 */
function warmInk(c: CanvasRenderingContext2D, W: number, H: number) {
  const img = c.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const r = d[i],
      g = d[i + 1],
      b = d[i + 2];
    const lum = 0.3 * r + 0.59 * g + 0.11 * b;
    if (lum >= 72) continue;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    if (sat > 60) continue;
    const k = (1 - lum / 72) * 0.8;
    d[i] = r + (WARM[0] - r) * k;
    d[i + 1] = g + (WARM[1] - g) * k;
    d[i + 2] = b + (WARM[2] - b) * k;
  }
  c.putImageData(img, 0, 0);
}

/**
 * The prop's picture repainted, the same size as its canvas. `R` is its
 * canvas px per world px: the soft light and shade reach about 6 world px
 * in, less on a small prop (a pigeon) so it isn't all edge.
 */
export function repaintProp(s: Sprite, R: number): HTMLCanvasElement {
  const W = s.c.width,
    H = s.c.height;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(s.c, 0, 0);
  warmInk(c, W, H);
  const size = Math.min(s.w, s.h);
  volume(c, W, H, R * Math.max(0.3, Math.min(1, size / 70)));
  return cv;
}
