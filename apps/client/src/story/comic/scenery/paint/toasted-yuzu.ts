/**
 * The yuzu Sunbara brings Prismell (chapter 5): a whole one, its skin
 * dimpled, with the brown stripe a prism lance left across it.
 */
import {
  castShade,
  clamp01,
  css,
  grain,
  ink,
  mix,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";

export const YUZU = { w: 200, h: 200 } as const;
const PEEL: RGB = [246, 158, 38];
const PEEL_LIT: RGB = [255, 214, 96];
const TOAST: RGB = [120, 64, 26];
const LEAF: RGB = [92, 156, 62];
const FRUIT = { x: 100, y: 118, r: 66 } as const;

const round = (c: Ctx) => {
  c.beginPath();
  c.ellipse(FRUIT.x, FRUIT.y, FRUIT.r, FRUIT.r * 0.94, 0, 0, Math.PI * 2);
};

export function toastedYuzu(c: Ctx) {
  const { x, y, r } = FRUIT;
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x, y + r * 0.92, r * 0.9, r * 0.17, 0, 0, Math.PI * 2);
    g.fill();
  });
  const dimples = rng(5);
  const pits = Array.from({ length: 46 }, () => {
    const a = dimples() * Math.PI * 2,
      d = Math.sqrt(dimples()) * r * 0.9;
    return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.94] as const;
  });
  round(c);
  grain(c, { x: x - r, y: y - r, w: r * 2, h: r * 2 }, 1, (px, py) => {
    // Lit from the front left, where the light of the hall is.
    const u = (px - x) / r,
      v = (py - y) / r;
    const lit = clamp01(0.62 - u * 0.42 - v * 0.5);
    let col = mix(tone(PEEL, -0.2), PEEL_LIT, lit);
    // The stripe: straight across, darkest in its middle.
    const off = Math.abs(v - u * 0.22 - 0.06);
    if (off < 0.17) col = mix(col, TOAST, clamp01((0.17 - off) / 0.08) * 0.86);
    return [...col, 255];
  });
  for (const [px, py] of pits) {
    c.beginPath();
    c.arc(px, py, 1.7, 0, Math.PI * 2);
    c.fillStyle = css(tone(PEEL, -0.34), 0.4);
    c.fill();
  }
  round(c);
  ink(c, 3.4);
  // Its glint, its stalk and one leaf.
  c.beginPath();
  c.ellipse(x - r * 0.42, y - r * 0.5, 13, 7, -0.6, 0, Math.PI * 2);
  c.fillStyle = css([255, 250, 226], 0.9);
  c.fill();
  trace(c, [
    [x - 5, y - r * 0.88],
    [x - 3, y - r - 14],
    [x + 6, y - r - 15],
    [x + 6, y - r * 0.88],
  ]);
  c.fillStyle = css(tone(LEAF, -0.4));
  c.fill();
  ink(c, 2.6);
  c.beginPath();
  c.moveTo(x + 3, y - r - 10);
  c.quadraticCurveTo(x + 24, y - r - 48, x + 66, y - r - 28);
  c.quadraticCurveTo(x + 40, y - r - 2, x + 3, y - r - 10);
  c.fillStyle = css(LEAF);
  c.fill();
  ink(c, 2.8);
  c.beginPath();
  c.moveTo(x + 8, y - r - 13);
  c.quadraticCurveTo(x + 32, y - r - 28, x + 56, y - r - 27);
  ink(c, 1.6, 0.6);
}
