/**
 * Dry leaves big enough to look at (the finale's hollow, seen close): two
 * halves off a rib, one turned to the light and one away, veins, spots and a
 * nibbled edge.
 */
import { ROOTS } from "./roots-palette";
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";

export interface Leaf {
  /** Where its stalk is, how long it is, which way it points (radians). */
  x: number;
  y: number;
  long: number;
  way: number;
  /** How wide of its length: lying flat about 0.42, on its edge less. */
  wide?: number;
  /** How far its tip bends off that way, in shares of its length. */
  bend?: number;
  /** How much light is on it, 0 to 1. */
  light: number;
  /** Green left in it, 0 to 1. */
  fresh?: number;
  seed: number;
}

export function leaf(c: Ctx, l: Leaf) {
  const { x, y, long, way, wide = 0.42, bend = 0.12, light, seed } = l;
  const r = rng(seed * 7 + 3);
  /** Along its rib, and out to a side (-1 or 1) of it. */
  const at = (t: number, side: number, out = 1): readonly [number, number] => {
    const half =
      Math.sin(Math.PI * Math.min(1, t * 1.04) ** 0.78) * long * wide * 0.5;
    const nibble = 1 + (fbm(t * 9, side * 3 + seed, seed, 2) - 0.5) * 0.26;
    const u = t * long,
      v = side * out * half * nibble + bend * long * t * t;
    return [
      x + Math.cos(way) * u - Math.sin(way) * v,
      y + Math.sin(way) * u + Math.cos(way) * v,
    ];
  };
  const steps = Array.from({ length: 25 }, (_, i) => i / 24);
  const outline = [
    ...steps.map((t) => at(t, -1)),
    ...[...steps].reverse().map((t) => at(t, 1)),
  ];
  const xs = outline.map((p) => p[0]),
    ys = outline.map((p) => p[1]);
  const box = {
    x: Math.min(...xs) - 2,
    y: Math.min(...ys) - 2,
    w: Math.max(...xs) - Math.min(...xs) + 4,
    h: Math.max(...ys) - Math.min(...ys) + 4,
  };
  const dry = mix(ROOTS.leaf, r() < 0.4 ? ROOTS.rust : ROOTS.bark, r() * 0.5);
  const own = mix(dry, ROOTS.moss, l.fresh ?? 0);
  // Which half looks up, to the light.
  const upper = Math.cos(way) >= 0 ? -1 : 1;
  trace(c, outline);
  grain(c, box, 1.6, (px, py) => {
    const dx = px - x,
      dy = py - y;
    const u = (dx * Math.cos(way) + dy * Math.sin(way)) / long,
      v = (-dx * Math.sin(way) + dy * Math.cos(way)) / long - bend * u * u;
    const half = Math.sign(v) === upper ? 0.26 : -0.3;
    // Between the veins it bellies up a little.
    const vein = Math.abs(((u * 7 - Math.abs(v) * 9) % 1) + 1) % 1;
    const belly = Math.sin(vein * Math.PI) * 0.22;
    const spots = fbm(px / 9, py / 9, seed + 60, 3) - 0.5;
    const k = half + belly + spots * 0.7 - 0.12 + light * 0.35;
    const col: RGB =
      k > 0
        ? mix(own, ROOTS.barkLit, clamp01(k) * 0.75)
        : mix(own, ROOTS.earthDeep, clamp01(-k) * 1.1);
    return [...mix(ROOTS.earthDeep, col, 0.22 + 0.78 * light), 255];
  });
  trace(c, outline);
  ink(c, 3, 0.85);
  // The rib and its veins.
  c.beginPath();
  steps.forEach((t, i) => {
    const p = at(t * 0.97, 0);
    if (i) c.lineTo(...p);
    else c.moveTo(...p);
  });
  ink(c, 2.4, 0.6);
  for (let i = 1; i <= 6; i++)
    for (const side of [-1, 1]) {
      const t = i / 7.4;
      c.beginPath();
      c.moveTo(...at(t, 0));
      c.quadraticCurveTo(
        ...at(t + 0.05, side, 0.5),
        ...at(t + 0.13, side, 0.86),
      );
      ink(c, 1.3, 0.36);
    }
  // Its stalk.
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x - Math.cos(way) * long * 0.12, y - Math.sin(way) * long * 0.12);
  c.lineWidth = pen(6.7);
  c.strokeStyle = css(mix(ROOTS.earthDeep, ROOTS.bark, light * 0.7));
  c.stroke();
}
