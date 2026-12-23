/**
 * The Sun Atrium's palette, small painting helpers and props (columns, urns
 * and palms, crystal statues, benches, lamps, baskets, planters, fountains,
 * garden palms and beds, floor medallions, runners, lemon trees), painted by
 * sun-atrium.ts round the court.
 */
import { type Ctx, type RGB, hex, mix, css, clamp01 } from "./kit";
import { K, SUN, ellipse, poly, hull, glow, blob, leaf } from "./brush";

export const TAU = Math.PI * 2;
// ───────────────────────────── palette ─────────────────────────────

/** The court's cream marble, kept mid-light (white warnings read over it). */
export const CREAM: RGB[] = [
  hex("#cab18a"),
  hex("#d7c29d"),
  hex("#e1cfae"),
  hex("#e9dbbf"),
];
export const VEIN = hex("#a38f74"),
  VEIN_BLUE = hex("#97a3a6"),
  VEIN_GOLD = hex("#c39a55");
/** The hall's warm honey marble. */
export const HALL: RGB[] = [
  hex("#b48a5f"),
  hex("#c49e72"),
  hex("#d3b68c"),
  hex("#e2cba5"),
];
export const HVEIN = hex("#8f6a48");
export const GOLD = ["#f4dd9c", "#d3a64e", "#94692b"];
export const MARBLE = {
  lit: "#fbf6ec",
  base: "#ede3d0",
  mid: "#dccdb2",
  shade: "#b9a482",
  deep: "#8d7656",
};
export const TERRA = ["#e7a77f", "#c87b56", "#93502f"];
/** Pale prism tints for refractions and glass. */
export const PRISM: RGB[] = [
  [255, 168, 180],
  [255, 212, 150],
  [196, 236, 172],
  [160, 214, 238],
  [184, 178, 250],
  [232, 176, 238],
];
export const LEAF = ["#3f7f45", "#4f9450", "#336d3c", "#5fa65a", "#2a5e34"];
export const PETAL = ["#d99aae", "#e6b3c0", "#cf8ba3", "#efd2b0"];

export const SLAB = 100;
export const KERB = 40,
  KZ = 12;
/** Outer mosaic band round the kerb. */
export const BAND0 = KERB + 4,
  BAND1 = BAND0 + 60;

// ───────────────────────────── helpers ─────────────────────────────

export function hash(a: number, b: number, s = 0) {
  let h =
    (Math.imul(a | 0, 374761393) +
      Math.imul(b | 0, 668265263) +
      Math.imul(s | 0, 1442695041)) |
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const pick = <T>(r: () => number, a: readonly T[]) =>
  a[(r() * a.length) | 0];
export const lin = (
  c: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: [number, string][],
) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [t, s] of stops) g.addColorStop(t, s);
  return g;
};
export const shade = (col: RGB, k: number): RGB =>
  k >= 0 ? mix(col, [255, 250, 238], k) : mix(col, [40, 26, 14], -k);

/**
 * A box standing on the ground: footprint w × d (d squashed by K) centred on
 * (cx, gy), from height z0 up to z1. Front face, then the lit top.
 */
export function box(
  c: Ctx,
  cx: number,
  gy: number,
  w: number,
  d: number,
  z0: number,
  z1: number,
  top: string,
  front: [string, string],
  edge = "rgba(255,252,240,0.7)",
) {
  const dk = d * K,
    x0 = cx - w / 2,
    fy = gy + dk / 2;
  c.fillStyle = lin(c, 0, fy - z1, 0, fy - z0, [
    [0, front[0]],
    [1, front[1]],
  ]);
  c.fillRect(x0, fy - z1, w, z1 - z0);
  c.fillStyle = top;
  c.fillRect(x0, gy - dk / 2 - z1, w, dk);
  c.fillStyle = edge;
  c.fillRect(x0, fy - z1 - 0.6, w, 1.2);
  c.fillRect(x0, gy - dk / 2 - z1, 1.2, dk);
  c.fillStyle = "rgba(60,40,20,0.25)";
  c.fillRect(x0 + w - 1.4, fy - z1, 1.4, z1 - z0);
}
/** A box's ground shadow (footprint and its top swept by the sun). */
export function boxShade(
  s: Ctx,
  cx: number,
  gy: number,
  w: number,
  d: number,
  z: number,
) {
  const dk = d * K;
  const f: [number, number][] = [
    [cx - w / 2, gy - dk / 2],
    [cx + w / 2, gy - dk / 2],
    [cx + w / 2, gy + dk / 2],
    [cx - w / 2, gy + dk / 2],
  ];
  poly(
    s,
    hull([
      ...f,
      ...f.map(([x, y]) => [x + SUN.x * z, y + SUN.y * z] as [number, number]),
    ]),
  );
  s.fill();
}
/** A round thing's ground shadow: radius r at the foot, rTop at height z. */
export function roundShade(
  s: Ctx,
  x: number,
  gy: number,
  r: number,
  z: number,
  rTop = r,
) {
  const pts: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    pts.push([x + Math.cos(a) * r, gy + Math.sin(a) * r * K]);
    pts.push([
      x + SUN.x * z + Math.cos(a) * rTop,
      gy + SUN.y * z + Math.sin(a) * rTop * K,
    ]);
  }
  poly(s, hull(pts));
  s.fill();
}
/** A vertical cylinder from gy (ground) up to height z, lit from the left. */
export function cylinder(
  c: Ctx,
  x: number,
  gy: number,
  r: number,
  z0: number,
  z1: number,
  stops: [number, string][],
  top?: string,
) {
  const ry = r * K;
  c.fillStyle = lin(c, x - r, 0, x + r, 0, stops);
  c.beginPath();
  c.moveTo(x - r, gy - z1);
  c.lineTo(x - r, gy - z0);
  c.ellipse(x, gy - z0, r, ry, 0, Math.PI, 0, true);
  c.lineTo(x + r, gy - z1);
  c.closePath();
  c.fill();
  if (top) {
    ellipse(c, x, gy - z1, r, ry);
    c.fillStyle = top;
    c.fill();
  }
}

/**
 * An irregular faceted stone lit from the upper left: a jagged outline, a
 * ridge point nudged up-left, and each facet shaded by which way it faces.
 */
export function rock(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  base: RGB,
) {
  const n = 6 + ((r() * 3) | 0);
  const pts: [number, number][] = [];
  const a0 = r() * TAU;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * TAU + (r() - 0.5) * 0.5;
    const d = s * (0.6 + r() * 0.45);
    pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7]);
  }
  const px = x - s * (0.12 + r() * 0.15),
    py = y - s * (0.3 + r() * 0.15);
  // Outline shadow first, so the facets sit on a dark edge.
  poly(c, pts);
  c.fillStyle = css(shade(base, -0.55));
  c.fill();
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i],
      [bx, by] = pts[(i + 1) % n];
    const mx = (ax + bx) / 2 - px,
      my = (ay + by) / 2 - py;
    const l = Math.hypot(mx, my) || 1;
    const lit = -(mx / l) * 0.72 - (my / l) * 0.7;
    poly(c, [
      [px, py],
      [ax, ay],
      [bx, by],
    ]);
    c.fillStyle = css(shade(base, lit * 0.42 + (r() - 0.5) * 0.08));
    c.fill();
  }
  c.strokeStyle = "rgba(255,248,230,0.45)";
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(pts[n - 1][0], pts[n - 1][1]);
  c.lineTo(px, py);
  c.lineTo(pts[0][0], pts[0][1]);
  c.stroke();
}

// ───────────────────────────── the props ─────────────────────────────

export const COL_H = 200,
  COL_R = 22;

/** A fluted Ionic column with plinth, torus, gold collar and volutes. */
export function column(c: Ctx, x: number, gy: number) {
  const r = COL_R,
    h = COL_H,
    pw = r + 11,
    pz = 14;
  box(c, x, gy, pw * 2, pw * 2, 0, pz, MARBLE.base, [MARBLE.mid, MARBLE.shade]);
  // Torus.
  cylinder(
    c,
    x,
    gy,
    r + 6,
    pz,
    pz + 7,
    [
      [0, "#f6efe0"],
      [0.3, MARBLE.lit],
      [1, MARBLE.shade],
    ],
    MARBLE.base,
  );
  // Shaft.
  const z0 = pz + 7,
    z1 = h - 24;
  cylinder(c, x, gy, r, z0, z1, [
    [0, "#e2d6bd"],
    [0.22, "#fbf6ea"],
    [0.5, "#e8dcc3"],
    [0.85, "#bba684"],
    [1, "#9d8764"],
  ]);
  // Fluting.
  for (let k = 1; k < 10; k++) {
    const t = k / 10;
    const fx = x - r + 2 * r * (0.5 - 0.5 * Math.cos(Math.PI * t));
    c.fillStyle = `rgba(110,86,54,${0.08 + 0.2 * t})`;
    c.fillRect(fx + 0.4, gy - z1, 1.1, z1 - z0);
    c.fillStyle = `rgba(255,252,240,${0.45 * (1 - t)})`;
    c.fillRect(fx - 1, gy - z1, 0.9, z1 - z0);
  }
  // Occlusion at the foot, gold collar at the neck.
  c.fillStyle = lin(c, 0, gy - z0 - 16, 0, gy - z0, [
    [0, "rgba(80,56,28,0)"],
    [1, "rgba(80,56,28,0.25)"],
  ]);
  c.fillRect(x - r, gy - z0 - 16, 2 * r, 16);
  cylinder(c, x, gy, r + 1.5, z1 - 10, z1 - 4, [
    [0, GOLD[0]],
    [0.4, GOLD[1]],
    [1, GOLD[2]],
  ]);
  // Echinus and volutes.
  cylinder(c, x, gy, r + 7, z1, z1 + 8, [
    [0, "#f5ecda"],
    [0.3, MARBLE.lit],
    [1, MARBLE.shade],
  ]);
  for (const sx of [-1, 1]) {
    const vx = x + sx * (r + 8),
      vy = gy - z1 - 6;
    ellipse(c, vx, vy, 7, 7);
    c.fillStyle = sx < 0 ? MARBLE.lit : MARBLE.mid;
    c.fill();
    c.strokeStyle = "rgba(120,94,60,0.7)";
    c.lineWidth = 1.1;
    c.beginPath();
    for (let a = 0; a < 3.6 * Math.PI; a += 0.35) {
      const rr = 6 - a * 0.48;
      const px = vx + Math.cos(a * sx) * rr,
        py = vy + Math.sin(a * sx) * rr;
      if (a === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.stroke();
  }
  // Abacus.
  box(c, x, gy, 2 * r + 26, 2 * r + 26, z1 + 8, h, MARBLE.lit, [
    MARBLE.base,
    MARBLE.shade,
  ]);
}
export function columnShade(s: Ctx, x: number, gy: number) {
  boxShade(s, x, gy, 2 * COL_R + 22, 2 * COL_R + 22, 14);
  roundShade(s, x, gy, COL_R, COL_H - 20, COL_R);
  boxShade(
    s,
    x + SUN.x * (COL_H - 8),
    gy + SUN.y * (COL_H - 8),
    2 * COL_R + 26,
    2 * COL_R + 26,
    8,
  );
}

/** A marble or terracotta urn; returns the soil's centre y. */
export function urn(
  c: Ctx,
  x: number,
  gy: number,
  s: number,
  kind: "marble" | "terra",
) {
  const [l, m, d] =
    kind === "marble" ? [MARBLE.lit, MARBLE.mid, MARBLE.deep] : TERRA;
  const top = gy - 44 * s,
    rw = 19 * s;
  // Foot.
  cylinder(c, x, gy, 11 * s, 0, 6 * s, [
    [0, l],
    [1, d],
  ]);
  c.fillStyle = lin(c, x - 21 * s, 0, x + 21 * s, 0, [
    [0, m],
    [0.25, l],
    [0.7, m],
    [1, d],
  ]);
  c.beginPath();
  c.moveTo(x - 8 * s, gy - 6 * s);
  c.bezierCurveTo(
    x - 26 * s,
    gy - 14 * s,
    x - 22 * s,
    top + 8 * s,
    x - rw,
    top,
  );
  c.lineTo(x + rw, top);
  c.bezierCurveTo(
    x + 22 * s,
    top + 8 * s,
    x + 26 * s,
    gy - 14 * s,
    x + 8 * s,
    gy - 6 * s,
  );
  c.closePath();
  c.fill();
  // A band of gold key (marble) or a painted stripe (terracotta).
  const by = gy - 26 * s;
  c.fillStyle = kind === "marble" ? GOLD[1] : "#f0d7a8";
  c.fillRect(x - 21.5 * s, by, 43 * s, 3 * s);
  c.fillStyle = "rgba(60,30,10,0.25)";
  for (let k = -3; k <= 3; k++)
    c.fillRect(x + k * 6 * s - 1, by + 0.5, 2, 2 * s);
  // Rim and soil.
  ellipse(c, x, top, rw + 2 * s, (rw + 2 * s) * K * 0.6);
  c.fillStyle = l;
  c.fill();
  ellipse(c, x, top + 0.5, rw - 2 * s, (rw - 2 * s) * K * 0.55);
  c.fillStyle = "#4d3622";
  c.fill();
  return top;
}

/** Feather fronds arching from (x, y): an areca palm in a pot. */
export function fronds(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  n: number,
  up: number,
) {
  const order = Array.from({ length: n }, (_, i) => i).sort(() => 0);
  for (const i of order) {
    const a = -Math.PI / 2 + ((i + 0.5) / n - 0.5) * 2.9 + (r() - 0.5) * 0.25;
    const L = (58 + r() * 26) * s;
    const ex = x + Math.cos(a) * L,
      ey =
        y +
        Math.sin(a) * L * 0.55 -
        up * s * (0.3 + 0.4 * Math.abs(Math.cos(a)));
    const qx = x + Math.cos(a) * L * 0.4,
      qy = y - up * s;
    const back = Math.sin(a) < -0.85;
    const col = back ? LEAF[4] : LEAF[i % 4];
    c.strokeStyle = "#6d6a34";
    c.lineWidth = 1.4 * s;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(qx, qy, ex, ey);
    c.stroke();
    for (let t = 0.18; t < 1; t += 0.075) {
      const it = 1 - t;
      const px = it * it * x + 2 * it * t * qx + t * t * ex,
        py = it * it * y + 2 * it * t * qy + t * t * ey;
      const tx = 2 * it * (qx - x) + 2 * t * (ex - qx),
        ty = 2 * it * (qy - y) + 2 * t * (ey - qy);
      const ta = Math.atan2(ty, tx);
      const ll = (16 - t * 9) * s;
      leaf(c, px, py, ta - 0.95, ll, 2.2 * s, col, undefined, 0.22);
      leaf(
        c,
        px,
        py,
        ta + 0.95,
        ll,
        2.2 * s,
        col,
        "rgba(220,240,170,0.3)",
        -0.22,
      );
    }
  }
}

export function pottedPalm(
  c: Ctx,
  r: () => number,
  x: number,
  gy: number,
  s: number,
) {
  const top = urn(c, x, gy, s, r() < 0.5 ? "marble" : "terra");
  fronds(c, r, x, top - 2, s, 9, 40);
}
export function pottedFern(
  c: Ctx,
  r: () => number,
  x: number,
  gy: number,
  s: number,
) {
  const top = urn(c, x, gy, s * 0.75, "terra");
  for (let i = 0; i < 22; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 3.1;
    const L = (30 + r() * 22) * s;
    const ex = x + Math.cos(a) * L,
      ey = top + Math.sin(a) * L * 0.5 + 6 * s;
    const qx = x + Math.cos(a) * L * 0.5,
      qy = top - 26 * s;
    c.strokeStyle = LEAF[i % 5];
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(x, top);
    c.quadraticCurveTo(qx, qy, ex, ey);
    c.stroke();
    for (let t = 0.25; t < 1; t += 0.12) {
      const it = 1 - t;
      const px = it * it * x + 2 * it * t * qx + t * t * ex,
        py = it * it * top + 2 * it * t * qy + t * t * ey;
      ellipse(c, px, py, 3.2 * s * (1.2 - t), 1.8 * s, a);
      c.fillStyle = LEAF[(i + 1) % 5];
      c.fill();
    }
  }
}

/** A crystal cluster on a plinth: irregular faceted shards in pale prism tints. */
export function crystalStatue(c: Ctx, r: () => number, x: number, gy: number) {
  box(c, x, gy, 52, 52, 0, 10, MARBLE.base, [MARBLE.mid, MARBLE.shade]);
  box(c, x, gy, 40, 40, 10, 46, MARBLE.lit, [MARBLE.base, MARBLE.shade]);
  c.fillStyle = GOLD[1];
  c.fillRect(x - 20, gy + 13 - 40, 40, 3);
  box(c, x, gy, 50, 50, 46, 54, MARBLE.lit, [MARBLE.base, MARBLE.shade]);
  const baseY = gy - 54;
  const shards = [
    { dx: -9, h: 46, w: 10, lean: -0.25, t: 4 },
    { dx: 7, h: 38, w: 9, lean: 0.3, t: 1 },
    { dx: 0, h: 64, w: 13, lean: 0.05, t: 3 },
  ];
  for (const sh of shards) {
    const tint = PRISM[(sh.t + ((r() * 2) | 0)) % PRISM.length];
    const bx = x + sh.dx,
      tx = bx + sh.lean * sh.h,
      ty = baseY - sh.h;
    const w = sh.w * (0.9 + r() * 0.2);
    const neck = 0.72 + r() * 0.08;
    const nx = bx + (tx - bx) * neck,
      ny = baseY + (ty - baseY) * neck;
    const L: [number, number] = [bx - w, baseY + 2],
      M: [number, number] = [bx + w * 0.1, baseY + 4],
      R: [number, number] = [bx + w, baseY + 1];
    const Ln: [number, number] = [nx - w * 0.95, ny],
      Mn: [number, number] = [nx + w * 0.15, ny + 2],
      Rn: [number, number] = [nx + w * 0.9, ny - 1];
    const T: [number, number] = [tx, ty];
    const face = (pts: [number, number][], k: number) => {
      poly(c, pts);
      c.fillStyle = css(shade(tint, k), 0.92);
      c.fill();
    };
    face([L, M, Mn, Ln], 0.55);
    face([M, R, Rn, Mn], -0.12);
    face([Ln, Mn, T], 0.75);
    face([Mn, Rn, T], 0.2);
    c.strokeStyle = "rgba(255,255,250,0.7)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(M[0], M[1]);
    c.lineTo(Mn[0], Mn[1]);
    c.lineTo(T[0], T[1]);
    c.stroke();
    c.strokeStyle = "rgba(90,80,120,0.35)";
    c.beginPath();
    c.moveTo(R[0], R[1]);
    c.lineTo(Rn[0], Rn[1]);
    c.lineTo(T[0], T[1]);
    c.stroke();
  }
  glow(c, x, baseY - 30, 40, 40, [255, 246, 220], 0.16);
  // Its rainbow on the floor beside it (down and right, with the sun).
  c.save();
  c.translate(x + 64, gy + 16);
  c.rotate(0.15);
  for (let k = 0; k < PRISM.length; k++) {
    ellipse(c, 0, (k - 2.5) * 3.2, 26, 2.2);
    c.fillStyle = css(PRISM[k], 0.35);
    c.fill();
  }
  c.restore();
}

/** A marble bench on two scrolled legs, long along x (or y when tall). */
export function bench(
  c: Ctx,
  x: number,
  gy: number,
  long: number,
  tall: boolean,
) {
  const w = tall ? 28 : long,
    d = tall ? long : 28;
  const legs: [number, number][] = tall
    ? [
        [x, gy - long * 0.32 * K],
        [x, gy + long * 0.32 * K],
      ]
    : [
        [x - long * 0.34, gy],
        [x + long * 0.34, gy],
      ];
  for (const [lx, ly] of legs)
    box(c, lx, ly, tall ? 22 : 14, tall ? 10 : 22, 0, 16, MARBLE.mid, [
      MARBLE.mid,
      MARBLE.deep,
    ]);
  box(c, x, gy, w, d, 16, 24, MARBLE.lit, [MARBLE.base, MARBLE.shade]);
}
export function benchShade(
  s: Ctx,
  x: number,
  gy: number,
  long: number,
  tall: boolean,
) {
  boxShade(s, x, gy, tall ? 28 : long, tall ? long : 28, 22);
}

/** A brass sun lamp: a fluted post and a glowing globe. */
export function lamp(c: Ctx, x: number, gy: number) {
  cylinder(
    c,
    x,
    gy,
    11,
    0,
    6,
    [
      [0, GOLD[0]],
      [1, GOLD[2]],
    ],
    GOLD[1],
  );
  c.fillStyle = lin(c, x - 3, 0, x + 3, 0, [
    [0, GOLD[0]],
    [0.5, GOLD[1]],
    [1, GOLD[2]],
  ]);
  c.fillRect(x - 2.5, gy - 112, 5, 106);
  cylinder(c, x, gy, 7, 108, 114, [
    [0, GOLD[0]],
    [1, GOLD[2]],
  ]);
  const gy0 = gy - 126;
  glow(c, x, gy0, 44, 40, [255, 226, 160], 0.3);
  ellipse(c, x, gy0, 12, 12);
  const g = c.createRadialGradient(x - 4, gy0 - 4, 1, x, gy0, 12);
  g.addColorStop(0, "#fffdf0");
  g.addColorStop(0.6, "#fbe2a8");
  g.addColorStop(1, "#d49e4a");
  c.fillStyle = g;
  c.fill();
  // Sun rays on its cap.
  c.strokeStyle = GOLD[1];
  c.lineWidth = 1.2;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    c.moveTo(x + Math.cos(a) * 5, gy0 - 15 + Math.sin(a) * 3);
    c.lineTo(x + Math.cos(a) * 9, gy0 - 15 + Math.sin(a) * 5);
  }
  c.stroke();
  ellipse(c, x, gy0 - 14, 4, 3);
  c.fillStyle = GOLD[1];
  c.fill();
  // Its warm pool on the floor.
  glow(c, x, gy, 70, 70 * K, [255, 220, 150], 0.12);
}

/** A woven basket of trailing ivy and flowers hung from the beam above. */
export function basket(
  c: Ctx,
  r: () => number,
  x: number,
  gy: number,
  z: number,
) {
  const y = gy - z;
  c.strokeStyle = "rgba(120,96,60,0.8)";
  c.lineWidth = 1;
  c.beginPath();
  for (const dx of [-12, 0, 12]) {
    c.moveTo(x + dx, y - 6);
    c.lineTo(x, gy - COL_H + 4);
  }
  c.stroke();
  // Trailing vines first (behind the bowl's front).
  for (let i = 0; i < 7; i++) {
    const sx = x + (i - 3) * 5;
    const len = 30 + r() * 46;
    const sway = (r() - 0.5) * 18;
    c.strokeStyle = "#3c6a3a";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(sx, y + 4);
    c.quadraticCurveTo(sx + sway, y + len * 0.5, sx + sway * 0.4, y + len);
    c.stroke();
    for (let t = 0.15; t <= 1; t += 0.14) {
      const px = sx + sway * (t < 0.5 ? t * 2 * 0.6 : 0.6 - (t - 0.5) * 0.4),
        py = y + 4 + len * t;
      ellipse(c, px + (r() - 0.5) * 4, py, 3, 2.2, r() * 3);
      c.fillStyle = LEAF[(i + ((t * 10) | 0)) % 4];
      c.fill();
    }
  }
  // Bowl.
  c.fillStyle = lin(c, x - 16, 0, x + 16, 0, [
    [0, "#b88d58"],
    [1, "#6e4c2a"],
  ]);
  c.beginPath();
  c.ellipse(x, y, 16, 12, 0, 0, Math.PI);
  c.fill();
  c.strokeStyle = "rgba(60,38,16,0.5)";
  c.lineWidth = 0.8;
  for (let k = -12; k <= 12; k += 4) {
    c.beginPath();
    c.moveTo(x + k, y);
    c.lineTo(x + k * 0.7, y + 9);
    c.stroke();
  }
  // Foliage dome and flowers.
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI + Math.PI,
      d = r() * 16;
    leaf(
      c,
      x + Math.cos(a) * d * 0.6,
      y + 2 + Math.sin(a) * d * 0.5,
      a + (r() - 0.5),
      9 + r() * 5,
      3.2,
      LEAF[i % 4],
      "rgba(220,240,170,0.3)",
      0.1,
    );
  }
  for (let i = 0; i < 9; i++) {
    ellipse(c, x + (r() - 0.5) * 26, y - 4 + (r() - 0.5) * 12, 2.4, 2.2);
    c.fillStyle = i % 3 ? "#e8a9bd" : "#f6ead8";
    c.fill();
  }
}

/** A long planter of flowers (bougainvillea and white daisies). */
export function planter(
  c: Ctx,
  r: () => number,
  x: number,
  gy: number,
  w: number,
  d: number,
) {
  box(c, x, gy, w, d, 0, 26, "#5a3f26", [TERRA[1], TERRA[2]]);
  c.fillStyle = "#f0d7a8";
  c.fillRect(x - w / 2, gy + (d * K) / 2 - 20, w, 2.5);
  c.fillStyle = "rgba(255,240,220,0.5)";
  c.fillRect(x - w / 2, gy - (d * K) / 2 - 26, w, 1.5);
  const top = gy - 26;
  const n = Math.round((w * d) / 60);
  for (let i = 0; i < n; i++) {
    const px = x + (r() - 0.5) * (w - 6),
      py = top + (r() - 0.5) * (d * K - 4);
    leaf(
      c,
      px,
      py,
      -Math.PI / 2 + (r() - 0.5) * 2.4,
      9 + r() * 6,
      3,
      LEAF[i % 5],
      undefined,
      0.1,
    );
  }
  for (let i = 0; i < n * 0.8; i++) {
    const px = x + (r() - 0.5) * (w - 4),
      py = top - 4 + (r() - 0.5) * (d * K);
    ellipse(c, px, py, 2.6, 2.2);
    c.fillStyle = r() < 0.6 ? pick(r, PETAL) : "#f7efe0";
    c.fill();
  }
}

/** A round fountain: carved basin, water, a pedestal bowl and its jet. */
export function fountain(
  c: Ctx,
  r: () => number,
  x: number,
  gy: number,
  R: number,
) {
  const ry = R * K,
    rz = 22;
  // Outer rim face.
  c.fillStyle = lin(c, x - R, 0, x + R, 0, [
    [0, MARBLE.base],
    [0.3, MARBLE.lit],
    [1, MARBLE.shade],
  ]);
  c.beginPath();
  c.ellipse(x, gy, R, ry, 0, 0, Math.PI);
  c.lineTo(x - R, gy - rz);
  c.ellipse(x, gy - rz, R, ry, 0, Math.PI, 0, true);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(120,96,64,0.4)";
  c.lineWidth = 1;
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI;
    const px = x + Math.cos(a) * R;
    c.beginPath();
    c.moveTo(px, gy - rz + Math.sin(a) * ry);
    c.lineTo(px, gy + Math.sin(a) * ry);
    c.stroke();
  }
  // Rim top.
  ellipse(c, x, gy - rz, R, ry);
  c.fillStyle = MARBLE.lit;
  c.fill();
  // Water.
  const wr = R - 13;
  ellipse(c, x, gy - rz + 2, wr, wr * K);
  c.fillStyle = lin(c, x - wr, gy - rz - wr * K, x + wr, gy - rz + wr * K, [
    [0, "#a6d4d0"],
    [0.5, "#7fb6b8"],
    [1, "#5d969e"],
  ]);
  c.fill();
  c.save();
  ellipse(c, x, gy - rz + 2, wr, wr * K);
  c.clip();
  // The inner wall's shade at the back, caustics, ripples, coins.
  c.fillStyle = "rgba(40,70,74,0.3)";
  ellipse(c, x + 4, gy - rz - 4, wr, wr * K);
  c.fill();
  ellipse(c, x + 8, gy - rz + 6, wr, wr * K);
  c.fillStyle = lin(c, x - wr, 0, x + wr, 0, [
    [0, "#9ccfcb"],
    [1, "#6ea7ab"],
  ]);
  c.fill();
  c.strokeStyle = "rgba(235,255,250,0.35)";
  c.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    const px = x + (r() - 0.5) * wr * 1.8,
      py = gy - rz + 2 + (r() - 0.5) * wr * K * 1.6;
    c.beginPath();
    c.ellipse(
      px,
      py,
      6 + r() * 10,
      2 + r() * 2.5,
      r() * 0.4,
      0,
      Math.PI * (0.6 + r()),
    );
    c.stroke();
  }
  for (let k = 1; k < 4; k++) {
    ellipse(c, x, gy - rz - 2, 24 + k * 16, (24 + k * 16) * K);
    c.strokeStyle = `rgba(240,255,252,${0.4 - k * 0.09})`;
    c.stroke();
  }
  for (let i = 0; i < 12; i++) {
    ellipse(
      c,
      x + (r() - 0.5) * wr * 1.4,
      gy - rz + 6 + (r() - 0.3) * wr * K,
      2.2,
      1.4,
    );
    c.fillStyle = r() < 0.7 ? "rgba(214,172,80,0.8)" : "rgba(200,200,190,0.7)";
    c.fill();
  }
  // Lily pads.
  for (let i = 0; i < 4; i++) {
    const a = r() * TAU,
      d = wr * (0.55 + r() * 0.3);
    const px = x + Math.cos(a) * d,
      py = gy - rz + 2 + Math.sin(a) * d * K;
    c.beginPath();
    c.ellipse(px, py, 9, 5.5, 0, 0.3, TAU - 0.1);
    c.lineTo(px, py);
    c.closePath();
    c.fillStyle = "#5e9452";
    c.fill();
    if (i % 2 === 0) {
      ellipse(c, px + 2, py - 2, 3.4, 2.6);
      c.fillStyle = "#f2c7d2";
      c.fill();
    }
  }
  c.restore();
  // Inner lip highlight.
  ellipse(c, x, gy - rz, R - 6, (R - 6) * K);
  c.strokeStyle = "rgba(160,136,100,0.5)";
  c.lineWidth = 1.5;
  c.stroke();
  // Pedestal and upper bowl.
  const cy = gy - rz + 2;
  cylinder(c, x, cy, 11, 0, 50, [
    [0, MARBLE.lit],
    [1, MARBLE.shade],
  ]);
  const bz = 50,
    br = 38;
  c.fillStyle = lin(c, x - br, 0, x + br, 0, [
    [0, MARBLE.base],
    [0.3, MARBLE.lit],
    [1, MARBLE.shade],
  ]);
  c.beginPath();
  c.ellipse(x, cy - bz, br, br * K, 0, 0, Math.PI);
  c.quadraticCurveTo(x - br * 0.4, cy - bz + 22, x, cy - bz + 22);
  c.quadraticCurveTo(x + br * 0.4, cy - bz + 22, x + br, cy - bz);
  c.fill();
  ellipse(c, x, cy - bz, br, br * K);
  c.fillStyle = MARBLE.lit;
  c.fill();
  ellipse(c, x, cy - bz + 1, br - 5, (br - 5) * K);
  c.fillStyle = "#86bcbd";
  c.fill();
  // Water spilling from the bowl's front lip.
  c.strokeStyle = "rgba(225,248,248,0.55)";
  c.lineWidth = 1.4;
  for (let k = -5; k <= 5; k++) {
    const a = Math.PI / 2 + k * 0.24;
    const px = x + Math.cos(a) * br,
      py = cy - bz + Math.sin(a) * br * K;
    c.beginPath();
    c.moveTo(px, py);
    c.quadraticCurveTo(
      px + Math.cos(a) * 8,
      py + 10,
      px + Math.cos(a) * 10,
      cy + 4 + Math.sin(a) * 10,
    );
    c.stroke();
  }
  // The jet and its spray.
  c.strokeStyle = "rgba(240,252,252,0.75)";
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(x, cy - bz);
  c.lineTo(x, cy - bz - 44);
  c.stroke();
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 2.6,
      d = r() * 26;
    c.fillStyle = "rgba(240,252,252,0.7)";
    c.fillRect(
      x + Math.cos(a) * d,
      cy - bz - 44 + Math.sin(a) * d * 0.6 + d * 0.8,
      1.6,
      1.6,
    );
  }
  glow(c, x, cy - bz - 40, 22, 22, [255, 255, 240], 0.25);
}

/** A tall garden palm: a ringed, curving trunk and a crown of fronds high up. */
export function gardenPalm(
  c: Ctx,
  r: () => number,
  x: number,
  gy: number,
  z: number,
  lean: number,
) {
  const tx = x + lean,
    ty = gy - z;
  c.lineCap = "round";
  for (let k = 0; k < 2; k++) {
    c.strokeStyle = k ? "#a88a5e" : "#6e5636";
    c.lineWidth = k ? 8 : 14;
    c.beginPath();
    c.moveTo(x - (k ? 1.5 : 0), gy);
    c.quadraticCurveTo(
      x + lean * 0.1 - (k ? 1.5 : 0),
      gy - z * 0.6,
      tx - (k ? 1.5 : 0),
      ty,
    );
    c.stroke();
  }
  c.strokeStyle = "rgba(70,50,28,0.55)";
  c.lineWidth = 1;
  for (let t = 0.05; t < 1; t += 0.06) {
    const it = 1 - t;
    const px = it * it * x + 2 * it * t * (x + lean * 0.1) + t * t * tx,
      py = it * it * gy + 2 * it * t * (gy - z * 0.6) + t * t * ty;
    c.beginPath();
    c.moveTo(px - 5, py);
    c.lineTo(px + 5, py + 1.5);
    c.stroke();
  }
  // Crown: long fronds radiating all round, back ones darker.
  const n = 12;
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (r() - 0.5) * 0.3;
      const isBack = Math.sin(a) < 0;
      if ((pass === 0) !== isBack) continue;
      const L = 92 + r() * 34;
      const ex = tx + Math.cos(a) * L,
        ey = ty + Math.sin(a) * L * 0.55 + 22;
      const qx = tx + Math.cos(a) * L * 0.55,
        qy = ty + Math.sin(a) * L * 0.3 - 16;
      c.strokeStyle = "#556a2c";
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(tx, ty);
      c.quadraticCurveTo(qx, qy, ex, ey);
      c.stroke();
      const col = isBack ? LEAF[4] : LEAF[i % 4];
      for (let t = 0.12; t < 1; t += 0.07) {
        const it = 1 - t;
        const px = it * it * tx + 2 * it * t * qx + t * t * ex,
          py = it * it * ty + 2 * it * t * qy + t * t * ey;
        const ta = Math.atan2(
          2 * it * (qy - ty) + 2 * t * (ey - qy),
          2 * it * (qx - tx) + 2 * t * (ex - qx),
        );
        const ll = 26 - t * 15;
        leaf(c, px, py, ta - 1.15, ll, 3.2, col, undefined, 0.3);
        leaf(
          c,
          px,
          py,
          ta + 1.15,
          ll,
          3.2,
          col,
          "rgba(220,240,170,0.28)",
          -0.3,
        );
      }
    }
  ellipse(c, tx, ty + 2, 7, 5);
  c.fillStyle = "#7a6a3a";
  c.fill();
}

/**
 * A planted bed with an edging of faceted stones: ferns, flowers, and its
 * tall palms (drawn with the stands, sorted by their own feet).
 */
export function bedGround(c: Ctx, r: () => number, pts: [number, number][]) {
  poly(c, pts);
  c.fillStyle = "#6a4c2e";
  c.fill();
  c.save();
  poly(c, pts);
  c.clip();
  for (let i = 0; i < 60; i++) {
    const [ax, ay] = pts[(r() * pts.length) | 0];
    const [bx, by] = pts[(r() * pts.length) | 0];
    const t = r();
    blob(c, ax + (bx - ax) * t, ay + (by - ay) * t, 30, 20, [40, 28, 16], 0.25);
  }
  // Ground cover: low clumps of small-leaved green.
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys),
    w = Math.max(...xs) - x0,
    h = Math.max(...ys) - y0;
  for (let i = 0; i < (w * h) / 500; i++) {
    const px = x0 + r() * w,
      py = y0 + r() * h;
    const s = 8 + r() * 12;
    ellipse(c, px, py, s, s * 0.7);
    c.fillStyle = css(mix(hex("#3d6b36"), hex("#6f9a4c"), r()), 0.9);
    c.fill();
    ellipse(c, px - s * 0.3, py - s * 0.3, s * 0.5, s * 0.35);
    c.fillStyle = "rgba(200,230,150,0.25)";
    c.fill();
  }
  c.restore();
}
export function bedPlants(
  c: Ctx,
  r: () => number,
  x0: number,
  y0: number,
  w: number,
  h: number,
  n: number,
) {
  for (let i = 0; i < n; i++) {
    const px = x0 + r() * w,
      py = y0 + r() * h;
    const k = r();
    if (k < 0.55) {
      for (let j = 0; j < 7; j++)
        leaf(
          c,
          px,
          py,
          -Math.PI / 2 + (j - 3) * 0.42 + (r() - 0.5) * 0.3,
          16 + r() * 10,
          4,
          LEAF[(i + j) % 5],
          "rgba(220,240,170,0.3)",
          0.15,
        );
    } else if (k < 0.85) {
      for (let j = 0; j < 5; j++) {
        ellipse(c, px + (r() - 0.5) * 16, py + (r() - 0.5) * 8 - 4, 3, 2.6);
        c.fillStyle = j % 2 ? pick(r, PETAL) : "#f7efe0";
        c.fill();
      }
      leaf(c, px, py, -2.2, 10, 3, LEAF[1]);
      leaf(c, px, py, -0.9, 10, 3, LEAF[3]);
    } else {
      // A broad monstera-ish leaf.
      leaf(
        c,
        px,
        py,
        -Math.PI / 2 + (r() - 0.5) * 1.6,
        26,
        11,
        LEAF[2],
        "rgba(200,230,160,0.35)",
        0.1,
      );
    }
  }
}

/** A sun medallion set in the floor round a fountain (flat, squashed like the basin). */
export function medallion(
  c: Ctx,
  x: number,
  y: number,
  R0: number,
  R1: number,
) {
  const el = (R: number) => ellipse(c, x, y, R, R * K);
  el(R1 + 8);
  c.fillStyle = "rgba(122,146,160,0.75)";
  c.fill();
  el(R1);
  c.fillStyle = "#eadcc0";
  c.fill();
  const n = 32;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU,
      a1 = ((i + 0.5) / n) * TAU,
      a2 = ((i + 1) / n) * TAU;
    poly(c, [
      [x + Math.cos(a0) * R0, y + Math.sin(a0) * R0 * K],
      [x + Math.cos(a1) * (R1 - 4), y + Math.sin(a1) * (R1 - 4) * K],
      [x + Math.cos(a2) * R0, y + Math.sin(a2) * R0 * K],
    ]);
    c.fillStyle = i % 2 ? "#cfa55a" : "#dcb877";
    c.fill();
  }
  el(R1 + 8);
  c.strokeStyle = "rgba(200,156,76,0.9)";
  c.lineWidth = 2;
  c.stroke();
  el(R1);
  c.lineWidth = 1.2;
  c.stroke();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    ellipse(
      c,
      x + Math.cos(a) * (R1 + 4),
      y + Math.sin(a) * (R1 + 4) * K,
      2.6,
      2,
    );
    c.fillStyle = i % 2 ? "#e8d3a2" : "#c98d72";
    c.fill();
  }
}

/** A woven runner rug along an aisle (vertical), fringed at both ends. */
export function runner(
  c: Ctx,
  r: () => number,
  x: number,
  y0: number,
  y1: number,
  w: number,
) {
  const x0 = x - w / 2;
  c.fillStyle = "rgba(70,40,20,0.25)";
  c.fillRect(x0 + 3, y0 + 3, w, y1 - y0);
  c.fillStyle = "#9c5a45";
  c.fillRect(x0, y0, w, y1 - y0);
  c.fillStyle = "#e7d3ad";
  c.fillRect(x0 + 5, y0 + 5, w - 10, y1 - y0 - 10);
  c.fillStyle = "#7f9aa6";
  c.fillRect(x0 + 10, y0 + 10, w - 20, y1 - y0 - 20);
  c.fillStyle = "#a9654c";
  c.fillRect(x0 + 15, y0 + 15, w - 30, y1 - y0 - 30);
  // Repeating lozenges down the field.
  for (let y = y0 + 40; y < y1 - 30; y += 52) {
    poly(c, [
      [x, y - 20],
      [x + w / 2 - 22, y],
      [x, y + 20],
      [x - w / 2 + 22, y],
    ]);
    c.fillStyle = "#d9b673";
    c.fill();
    poly(c, [
      [x, y - 10],
      [x + 12, y],
      [x, y + 10],
      [x - 12, y],
    ]);
    c.fillStyle = "#6f8e9a";
    c.fill();
  }
  // Woven texture and wear.
  c.fillStyle = "rgba(255,240,210,0.07)";
  for (let y = y0 + 2; y < y1; y += 3) c.fillRect(x0 + 2, y, w - 4, 1);
  for (let i = 0; i < 6; i++)
    blob(
      c,
      x + (r() - 0.5) * w * 0.5,
      y0 + r() * (y1 - y0),
      30,
      50,
      [255, 240, 210],
      0.1,
    );
  c.strokeStyle = "#efe2c4";
  c.lineWidth = 1;
  c.beginPath();
  for (let xx = x0 + 3; xx < x0 + w; xx += 4) {
    c.moveTo(xx, y0);
    c.lineTo(xx + (r() - 0.5) * 2, y0 - 7);
    c.moveTo(xx, y1);
    c.lineTo(xx + (r() - 0.5) * 2, y1 + 7);
  }
  c.stroke();
}

/** A lemon tree in a square marble planter. */
export function lemonTree(c: Ctx, r: () => number, x: number, gy: number) {
  box(c, x, gy, 58, 58, 0, 36, "#5a3f26", [MARBLE.base, MARBLE.shade]);
  c.fillStyle = GOLD[1];
  c.fillRect(x - 29, gy + 19 - 30, 58, 2.5);
  c.fillStyle = MARBLE.lit;
  c.fillRect(x - 29, gy - 19 - 36, 58, 3);
  const top = gy - 36;
  c.strokeStyle = "#6e5232";
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(x, top);
  c.lineTo(x + 2, top - 50);
  c.stroke();
  const cy = top - 78;
  ellipse(c, x + 6, cy + 8, 44, 38);
  c.fillStyle = "#2c5a30";
  c.fill();
  for (let i = 0; i < 120; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()) * 40;
    const lx = x + Math.cos(a) * d,
      ly = cy + Math.sin(a) * d * 0.85;
    const lit = clamp01(0.5 - (Math.cos(a) + Math.sin(a)) * 0.3 * (d / 40));
    leaf(
      c,
      lx,
      ly,
      r() * TAU,
      9 + r() * 4,
      3.4,
      css(mix(hex("#2f6334"), hex("#79ad57"), lit)),
      undefined,
      0.08,
    );
  }
  for (let i = 0; i < 11; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()) * 34;
    const lx = x + Math.cos(a) * d,
      ly = cy + Math.sin(a) * d * 0.85;
    ellipse(c, lx, ly, 4.6, 3.8);
    c.fillStyle = "#f2d35a";
    c.fill();
    ellipse(c, lx - 1.4, ly - 1.2, 1.8, 1.3);
    c.fillStyle = "rgba(255,255,230,0.7)";
    c.fill();
  }
}
