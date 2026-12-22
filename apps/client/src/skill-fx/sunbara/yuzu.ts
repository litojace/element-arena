import { mixColour } from "../../animation/colour-cycle";
import { TAU, hash, type G } from "../../fx-kits";
import { leaf } from "../../ultimate-fx/solids";

/** The fruit off Sunbara's head, whole and in wedges, in its colour. */
export const fruitTones = (color: number) => ({
  ink: mixColour(color, 0x4a1c06, 0.86),
  shade: mixColour(color, 0xe85c00, 0.5),
  peel: mixColour(color, 0xffa200, 0.38),
  lit: mixColour(color, 0xffff50, 0.45),
  pith: mixColour(color, 0xffffff, 0.8),
  flesh: mixColour(color, 0xffc400, 0.36),
  juice: mixColour(color, 0xffff50, 0.5),
  shine: 0xffffff,
});
export type FruitTones = ReturnType<typeof fruitTones>;
const LEAF = { ink: 0x1f3d14, body: 0x6cbf45 };

/** A yuzu with its leaf, turned by `turn`; the light stays upper left. */
export function yuzu(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  tones: FruitTones,
  alpha = 1,
) {
  if (alpha <= 0 || r < 1) return;
  const at = (a: number, d: number) => ({
      x: x + Math.cos(turn + a) * r * d,
      y: y + Math.sin(turn + a) * r * d,
    }),
    stalk = at(-1.57, 0.92),
    tip = at(-1.05, 1.75);
  leaf(g, stalk, at(-1.05, 1.87), r * 0.4 + 1.8, LEAF.ink, alpha, 0.5);
  leaf(g, stalk, tip, r * 0.36, LEAF.body, alpha, 0.4);
  g.fillStyle(tones.ink, alpha).fillCircle(x, y, r + 2);
  g.fillStyle(tones.shade, alpha).fillCircle(x, y, r);
  g.fillStyle(tones.peel, alpha).fillCircle(
    x - r * 0.09,
    y - r * 0.1,
    r * 0.87,
  );
  g.fillStyle(tones.lit, alpha).fillCircle(
    x - r * 0.24,
    y - r * 0.27,
    r * 0.52,
  );
  // Its pores turn with it.
  g.fillStyle(tones.shade, 0.75 * alpha);
  for (let i = 0; i < 7; i++) {
    const p = at(i * 2.4, 0.26 + 0.5 * hash(i * 3 + 1));
    g.fillCircle(p.x, p.y, Math.max(0.9, r * 0.065));
  }
  g.fillStyle(LEAF.ink, alpha).fillCircle(stalk.x, stalk.y, r * 0.13);
  g.fillStyle(tones.shine, 0.9 * alpha).fillEllipse(
    x - r * 0.38,
    y - r * 0.46,
    r * 0.42,
    r * 0.24,
  );
}

/** A wedge of it, cut side to us: peel, pith and three cells of flesh. */
export function yuzuWedge(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  tones: FruitTones,
  alpha: number,
) {
  if (alpha <= 0 || r < 1) return;
  const half = (d: number, inset: number) =>
      Array.from({ length: 11 }, (_, i) => {
        const a = turn + inset + ((Math.PI - 2 * inset) * i) / 10;
        return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
      }),
    whole = half(r, 0);
  g.lineStyle(3.6, tones.ink, alpha).strokePoints(whole, true, true);
  g.fillStyle(tones.peel, alpha).fillPoints(whole, true);
  g.fillStyle(tones.pith, alpha).fillPoints(half(r * 0.86, 0), true);
  for (let i = 0; i < 3; i++) {
    const mid = turn + ((i + 0.5) / 3) * Math.PI,
      point = (a: number, d: number) => ({
        x: x + Math.cos(mid + a) * r * d,
        y: y + Math.sin(mid + a) * r * d,
      });
    g.fillStyle(tones.flesh, alpha).fillPoints(
      [point(0, 0.14), point(-0.4, 0.68), point(0, 0.78), point(0.4, 0.68)],
      true,
    );
    const lit = point(-0.1, 0.55);
    g.fillStyle(tones.juice, alpha).fillCircle(lit.x, lit.y, r * 0.1);
  }
}

/** Drops of juice thrown out of a burst, by `k` of their flight. */
export function juice(
  g: G,
  x: number,
  y: number,
  far: number,
  n: number,
  seed: number,
  k: number,
  tones: FruitTones,
  alpha: number,
) {
  if (alpha <= 0) return;
  for (let i = 0; i < n; i++) {
    const way = ((i + 0.8 * hash(seed + i)) / n) * TAU,
      d = far * (0.55 + 0.45 * hash(seed + i * 3)) * (1 - (1 - k) ** 2),
      px = x + Math.cos(way) * d,
      py = y + Math.sin(way) * d * 0.82 - 90 * k * (1 - k),
      r = (3.2 + 2.6 * hash(seed + i * 5)) * (1 - 0.4 * k);
    g.fillStyle(tones.ink, alpha).fillCircle(px, py, r + 1.3);
    g.fillStyle(tones.juice, alpha).fillCircle(px, py, r);
    g.fillStyle(tones.shine, alpha).fillCircle(
      px - r * 0.3,
      py - r * 0.3,
      r * 0.34,
    );
  }
}
