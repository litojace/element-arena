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
import { fbm, hash01, hex, inkCss, mix, texture, type RGBA } from "./brush";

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

/**
 * The fishing dock (plaza-fishing.ts dockSprite: the same box, anchored at
 * its deck's top-left), painted: planks of weathered wood with grain and
 * knots, each its own tone, a shaded near edge, posts into the water and
 * the warm hairline between the planks.
 */
export function dock(c: CanvasRenderingContext2D, w: number, h: number) {
  const edge = 6,
    n = 7,
    pw = w / n;
  c.fillStyle = "rgba(10,40,70,.28)";
  c.fillRect(4, h + edge - 1, w - 2, 6);
  for (const px of [26, w * 0.62, w - 8]) {
    c.fillStyle = "#3f2816";
    c.fillRect(px - 3, h, 6, edge + 9);
    c.fillStyle = "rgba(255,230,190,.18)";
    c.fillRect(px - 3, h, 1.5, edge + 9);
  }
  const lit = hex("#c39066"),
    mid = hex("#a2734a"),
    deep = hex("#6e4a2e");
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h + edge);
  c.clip();
  texture(c, 0, 0, w, h + edge, 0.5, (x, y) => {
    if (y > h) {
      // The near edge, in its own shade.
      const g = fbm(x / 6, y / 1.2, 52, 2) - 0.5;
      return [...mix(deep, mid, 0.25 + g * 0.5), 255] as RGBA;
    }
    const k = Math.floor(x / pw);
    const tone = (hash01(k, 51) - 0.5) * 0.35;
    const grain = fbm(x / 9, y / 0.9, 53 + k, 3) - 0.5;
    const knot = Math.hypot(
      ((x % pw) - pw * hash01(k, 54)) / 2.4,
      (y - h * hash01(k, 55)) / 1.6,
    );
    let col = mix(mid, lit, 0.45 + tone + grain * 0.7 - (y / h) * 0.15);
    if (knot < 1.6) col = mix(col, deep, 0.6 * (1 - knot / 1.6));
    return [...col, 255] as RGBA;
  });
  c.restore();
  c.strokeStyle = inkCss(0.75);
  c.lineWidth = 1.1;
  c.beginPath();
  for (let i = 1; i < n; i++) {
    c.moveTo(i * pw, 0);
    c.lineTo(i * pw, h);
  }
  c.rect(0, 0, w, h + edge);
  c.moveTo(0, h);
  c.lineTo(w, h);
  c.stroke();
  c.fillStyle = "#4a3020";
  for (let i = 0; i < n; i++)
    for (const ny of [6, h - 6]) {
      c.beginPath();
      c.arc(i * pw + pw / 2, ny, 1, 0, Math.PI * 2);
      c.fill();
    }
}
