import { mixColour } from "../animation/colour-cycle";
import { hash, type G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import { fillRim } from "../graphics-list/outline-rim";

/**
 * Cut crystal for Auralynx's ultimate: six-sided points with a lit, a middle
 * and a shaded facet, light inside, standing out of broken floor. Light
 * falls from the upper left. Tools only.
 */
export type Pt = { x: number; y: number };
export interface CrystalTones {
  ink: number;
  lit: number;
  mid: number;
  shade: number;
  /** Light inside it and along its edges. */
  core: number;
}
const WHITE = 0xffffff;
const facet = new BandShape();
/** The three colours her crystal splits light into. */
export const PRISM = [0xff9ed8, 0x8fe9ff, 0xffe08a] as const;
/** One crystal's tones, tinged by `hue` as a prism's side is. */
export const crystalTones = (color: number, hue: number): CrystalTones => {
  const body = mixColour(color, hue, 0.42);
  return {
    ink: 0x2c2358,
    lit: mixColour(body, WHITE, 0.62),
    mid: mixColour(body, WHITE, 0.06),
    shade: mixColour(body, 0x3a2a86, 0.5),
    core: mixColour(hue, WHITE, 0.6),
  };
};

/** One point standing at (x, y), leaning over by `lean` at its tip. */
export function crystalPoint(
  g: G,
  x: number,
  y: number,
  wide: number,
  high: number,
  lean: number,
  tones: CrystalTones,
  alpha: number,
) {
  if (high < 2 || alpha <= 0) return;
  // Three facets show: their feet follow the round of the stone.
  const neck = Math.max(0.3, 1 - (wide * 1.7) / high),
    at = (u: number, v: number): Pt => ({
      x: x + u * wide + lean * v,
      y: y - high * v + (v === 0 ? wide * 0.34 * (1 - u * u) : 0),
    }),
    tip = at(0.08, 1),
    left = [at(-1, 0), at(-0.92, neck)],
    ridge1 = [at(-0.36, 0), at(-0.32, neck - 0.05)],
    ridge2 = [at(0.5, 0), at(0.46, neck - 0.04)],
    right = [at(1, 0), at(0.92, neck)];
  fillRim(
    g.fillStyle(tones.ink, alpha),
    [left[0], ridge1[0], ridge2[0], right[0], right[1], tip, left[1]],
    4.4,
  );
  // Each facet only where it shows: two edges up to the tip.
  for (const [tone, one, other] of [
    [tones.mid, ridge1, ridge2],
    [tones.lit, left, ridge1],
    [tones.shade, ridge2, right],
  ] as const) {
    facet.begin();
    for (const i of [0, 1])
      facet.add(one[i].x, one[i].y, other[i].x, other[i].y);
    facet.add(tip.x, tip.y, tip.x, tip.y);
    facet.fill(g.fillStyle(tone, alpha));
  }
  // Light held in it: a pale slip up the middle facet, bright edges.
  g.fillStyle(tones.core, 0.65 * alpha).fillPoints(
    [
      at(-0.18, 0.1),
      at(0.18, 0.06),
      at(0.2, neck * 0.62),
      at(-0.12, neck * 0.8),
    ],
    true,
  );
  g.lineStyle(1.3, WHITE, 0.9 * alpha).strokePoints(
    [ridge1[0], ridge1[1], tip],
    false,
  );
  g.lineStyle(1, WHITE, 0.45 * alpha).strokePoints([ridge2[1], tip], false);
}

/** A cluster: one tall point and two small ones at its foot. */
export function crystalCluster(
  g: G,
  x: number,
  y: number,
  wide: number,
  high: number,
  lean: number,
  tones: CrystalTones,
  alpha: number,
  seed: number,
) {
  const side = hash(seed) > 0.5 ? 1 : -1;
  crystalPoint(
    g,
    x - side * wide * 0.95,
    y - 1,
    wide * 0.55,
    high * (0.42 + 0.14 * hash(seed + 2)),
    lean * 0.4 - side * 7,
    tones,
    alpha,
  );
  crystalPoint(g, x, y, wide, high, lean, tones, alpha);
  crystalPoint(
    g,
    x + side * wide * 0.85,
    y + wide * 0.3,
    wide * 0.5,
    high * (0.26 + 0.12 * hash(seed + 5)),
    lean * 0.3 + side * 6,
    tones,
    alpha,
  );
}

/** A loose splinter of it, turned by `turn`. */
export function crystalShard(
  g: G,
  x: number,
  y: number,
  size: number,
  turn: number,
  tones: CrystalTones,
  alpha: number,
) {
  if (alpha <= 0 || size < 0.5) return;
  const c = Math.cos(turn),
    s = Math.sin(turn),
    at = (u: number, v: number): Pt => ({
      x: x + (u * c - v * s) * size,
      y: y + (u * s + v * c) * size,
    }),
    tip = at(0, -1.5),
    foot = at(0.1, 1.1),
    l = at(-0.55, 0.2),
    r = at(0.6, -0.1);
  fillRim(g.fillStyle(tones.ink, alpha), [tip, r, foot, l], 3);
  g.fillStyle(tones.lit, alpha).fillTriangle(
    tip.x,
    tip.y,
    foot.x,
    foot.y,
    l.x,
    l.y,
  );
  g.fillStyle(tones.shade, alpha).fillTriangle(
    tip.x,
    tip.y,
    foot.x,
    foot.y,
    r.x,
    r.y,
  );
}
