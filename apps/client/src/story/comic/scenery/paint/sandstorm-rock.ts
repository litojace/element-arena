/**
 * Sandstorm Canyon's rock (courts/sandstorm-canyon.ts): red sandstone in
 * bands, as walls and mesas, as rubble, and as hoodoos under their caps.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hex,
  ink,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { aired, peaksShade, type PeaksLight } from "./peaks-light";

/** The court's sandstone. */
const BANDS: readonly RGB[] = [
  "#9b4a2b",
  "#b65f38",
  "#8e3c27",
  "#c46a42",
  "#a2462c",
  "#cf9466",
  "#9c4b33",
  "#b5563a",
].map(hex);

/**
 * Banded sandstone per texel: beds of rock, each its own red, bent a
 * little; `band` is a bed's height. Matte: a wall breaks into faces about
 * `relief` wide, each one flat tone by the way it turns, a few of them
 * parted by a crack that wanders down and closes.
 */
export function sandstoneAt(
  x: number,
  y: number,
  o: { band: number; relief: number; seed: number; k: number },
  light: PeaksLight,
  far: number,
): RGB {
  const { band, relief, seed, k } = o;
  const bend =
    y + (fbm(x / (band * 9), y / (band * 5), seed, 3) - 0.5) * band * 1.3;
  const bed = Math.floor(bend / band);
  const v = bend / band - bed;
  const col = BANDS[Math.floor(hash01(bed, seed + 1) * BANDS.length)];
  const at =
    x / relief + (fbm(x / (relief * 0.8), y / 46, seed + 9, 4) - 0.5) * 1.5;
  const face = Math.floor(at);
  const off = Math.min(at - face, face + 1 - at) * relief;
  let lit = k + (hash01(face, seed + 7) - 0.5) * 0.36;
  const crack = face + (at - face > 0.5 ? 1 : 0);
  // Open for part of its way down only, thinner to its ends.
  const open = clamp01((fbm(y / 90, crack * 3, seed + 8, 2) - 0.46) * 9);
  lit -= clamp01(open * 1.7 - off / 1.7) * 0.5;
  lit += (fbm(x / 13, y / 6, seed + 3, 3) - 0.5) * 0.42;
  lit += (fbm(x / 3.4, y / 2.6, seed + 5, 2) - 0.5) * 0.2;
  // Each bed's lip stands out a little; its foot is undercut.
  if (v < 0.1) lit += 0.14;
  if (v > 0.86) lit -= 0.3 * hash01(bed, seed + 4) + 0.1;
  return aired(light, col, lit, far);
}

export interface Mass {
  /** The skyline, left to right. */
  top: readonly (readonly [number, number])[];
  foot: number;
  band: number;
  relief: number;
  seed: number;
  k: number;
  far: number;
}

/** A wall or a mesa: its skyline cut in steps, straight down to its foot. */
export function mass(c: Ctx, m: Mass, light: PeaksLight) {
  const rim: [number, number][] = [];
  for (let i = 1; i < m.top.length; i++) {
    const [ax, ay] = m.top[i - 1],
      [bx, by] = m.top[i];
    const n = Math.max(2, Math.round((bx - ax) / 14));
    for (let j = 0; j < n; j++) {
      const x = ax + ((bx - ax) * j) / n;
      const y = ay + ((by - ay) * j) / n;
      rim.push([x, y + (fbm(x / 34, 2, m.seed + 5, 3) - 0.5) * m.band * 0.7]);
    }
  }
  rim.push([...m.top[m.top.length - 1]] as [number, number]);
  const x0 = rim[0][0],
    x1 = rim[rim.length - 1][0];
  const shape = () => trace(c, [[x0, m.foot], ...rim, [x1, m.foot]]);
  const y0 = Math.min(...rim.map(([, y]) => y));
  shape();
  grain(
    c,
    { x: x0, y: y0, w: x1 - x0, h: m.foot - y0 },
    m.far > 0.3 ? 2.4 : 1.7,
    (x, y) => {
      const down = clamp01((y - m.foot + 150) / 150);
      return [
        ...sandstoneAt(x, y, { ...m, k: m.k - down * 0.2 }, light, m.far),
        255,
      ];
    },
  );
  shape();
  ink(c, 2.6, 0.7 * (1 - m.far * 1.4));
}

/** Rubble banked at a wall's foot. */
export function talus(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  seed: number,
  light: PeaksLight,
  far: number,
) {
  const r = rng(seed);
  const n = Math.round((x1 - x0) / 26);
  for (let i = 0; i < n; i++)
    rock(
      c,
      x0 + r() * (x1 - x0),
      y + (r() - 0.3) * 18,
      6 + r() * r() * 30,
      seed + i,
      light,
      far,
    );
}

/** A lump of sandstone: facets by which way each turns, flat on its foot. */
export function rock(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const r = rng(seed * 7 + 3);
  const n = 7;
  const pts: [number, number][] = Array.from({ length: n }, (_, i) => {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    const d = s * (0.8 + r() * 0.32);
    return [
      x + Math.cos(a) * d,
      i === 0 || i === n - 1 ? y : y + Math.sin(a) * d * 0.74,
    ];
  });
  if (s > 7)
    peaksShade(
      c,
      (g) => {
        g.beginPath();
        g.ellipse(x + s * 0.5, y, s * 1.3, s * 0.17, 0, 0, Math.PI * 2);
        g.fill();
      },
      0.42 * (1 - far),
      s * 0.1,
    );
  const col = BANDS[Math.floor(r() * BANDS.length)];
  const crest = [x - s * 0.1, y - s * 0.44] as const;
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % n];
    const mx = (a[0] + b[0]) / 2 - crest[0],
      my = (a[1] + b[1]) / 2 - crest[1];
    const lit = -(mx * 0.8 + my * 0.7) / (Math.hypot(mx, my) || 1);
    trace(c, [a, b, crest]);
    c.fillStyle = css(aired(light, col, lit * 0.46 + (r() - 0.5) * 0.1, far));
    c.fill();
  });
  trace(c, pts);
  ink(c, Math.min(2.3, 1 + s / 40), 0.75 * (1 - far));
}

/** A hoodoo: a waisted column of soft beds under one hard, flat cap. */
export function hoodoo(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const w = h * 0.3;
  const lean = (hash01(seed, 1) - 0.5) * h * 0.08;
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + w * 0.8, y, w * 1.5, w * 0.16, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.5 * (1 - far),
    w * 0.1,
  );
  const neck = y - h * 0.82;
  // Half its width at height t (0 foot, 1 neck): beds bulge, joints pinch.
  const half = (t: number) =>
    w *
    (0.6 - t * 0.27) *
    (1 + 0.13 * Math.sin(t * 17 + seed) + (fbm(t * 9, seed, 5, 2) - 0.5) * 0.3);
  const side = (e: -1 | 1) =>
    Array.from({ length: 29 }, (_, i): [number, number] => {
      const t = i / 28;
      return [x + lean * t + e * half(t), y - (y - neck) * t];
    });
  const column = () => trace(c, [...side(-1), ...side(1).reverse()]);
  const paint = (
    box: { x: number; y: number; w: number; h: number },
    k: number,
  ) =>
    grain(c, box, 1.5, (tx, ty) => {
      // Three rough faces, not a turned post: sun, front and shade.
      const u =
        (tx - x - lean * clamp01((y - ty) / h)) / w +
        (fbm(tx / 14, ty / 17, seed + 11, 3) - 0.5) * 0.44;
      const face = u < -0.13 ? 0.2 : u < 0.17 ? -0.04 : -0.36;
      return [
        ...sandstoneAt(
          tx,
          ty,
          { band: h * 0.075, relief: h * 0.5, seed, k: k + face },
          light,
          far,
        ),
        255,
      ];
    });
  column();
  paint({ x: x - w, y: neck, w: w * 2, h: y - neck }, 0);
  column();
  ink(c, 2.6, 0.82 * (1 - far));
  // The cap: wider than its neck, broken underneath.
  const cx = x + lean,
    cw = w * 0.86,
    ch = h * 0.18;
  const cap = () =>
    trace(c, [
      [cx - cw * 0.98, neck - ch * 0.2],
      [cx - cw * 0.9, neck - ch * 0.86],
      [cx - cw * 0.5, neck - ch],
      [cx + cw * 0.44, neck - ch * 0.96],
      [cx + cw * 0.94, neck - ch * 0.8],
      [cx + cw, neck - ch * 0.12],
      [cx + cw * 0.5, neck + ch * 0.1],
      [cx + cw * 0.2, neck - ch * 0.02],
      [cx - cw * 0.34, neck + ch * 0.08],
    ]);
  cap();
  grain(
    c,
    { x: cx - cw, y: neck - ch, w: cw * 2, h: ch * 1.2 },
    1.4,
    (tx, ty) => {
      const v = (ty - neck + ch) / ch;
      const k =
        0.34 -
        v * 0.44 -
        ((tx - cx) / cw) * 0.24 +
        (fbm(tx / 16, ty / 6, seed + 9, 3) - 0.5) * 0.4;
      return [...aired(light, hex("#cf9466"), k, far), 255];
    },
  );
  cap();
  ink(c, 2.6, 0.82 * (1 - far));
}
