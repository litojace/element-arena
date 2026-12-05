/**
 * The Lantern Yard's night garden, past the court (lantern-yard.ts paints
 * the court and puts these together): the low ivy wall with its lantern
 * pillars and gate, the cobbled ring, hedges with cats' eyes, topiary,
 * flower beds, trees, the lily pond and its stone bridge, the teahouse,
 * stone lanterns and strings of paper lanterns.
 *
 * Same camera and sun as the courts (brush.ts): a ground circle squashes by
 * K, a point z px up is drawn z px higher, shadows fall toward the lower
 * right, light from the upper left. Everything is seeded.
 */
import {
  type Ctx,
  type RGB,
  W,
  H,
  rng,
  valueNoise,
  hex,
  mix,
  css,
  ramp,
  clamp01,
  ring,
} from "./kit";
import { K, SUN, ellipse, poly, hull, leaf } from "./brush";

export const TAU = Math.PI * 2;
export type Rand = () => number;
export type ShadowFn = (s: Ctx) => void;
export interface Light {
  x: number;
  y: number;
  /** Ground pool radius (0: no pool). */
  r: number;
  a: number;
  col?: RGB;
}

export const AMBER: RGB = [255, 182, 96];
export const AMBER_DEEP: RGB = [235, 140, 60];
const LIGHT = { x: -0.62, y: -0.5, z: 0.6 };

// ───────────────────────────── palettes ─────────────────────────────

/** Moonlit grey-violet stone, darkest to lightest. */
export const ROCK: RGB[] = [
  hex("#1c1932"),
  hex("#2e2a4c"),
  hex("#454068"),
  hex("#625c88"),
  hex("#8780ab"),
  hex("#aaa3c8"),
];
const HEDGE: RGB[] = [
  hex("#121a26"),
  hex("#1c2a36"),
  hex("#263a42"),
  hex("#34504f"),
  hex("#4a6a62"),
  hex("#6c8c80"),
];
const MAPLE: RGB[] = [
  hex("#161028"),
  hex("#271a3c"),
  hex("#3a2650"),
  hex("#523466"),
  hex("#714c80"),
];
const CHERRY: RGB[] = [
  hex("#2a2040"),
  hex("#4c3a62"),
  hex("#76597e"),
  hex("#94729a"),
  hex("#b493b0"),
];
const PINE: RGB[] = [
  hex("#0e1820"),
  hex("#16262c"),
  hex("#203836"),
  hex("#2f4c44"),
  hex("#46665a"),
];
const WILLOW: RGB[] = [
  hex("#142226"),
  hex("#1e3434"),
  hex("#2c4a44"),
  hex("#426656"),
  hex("#62866c"),
];
const BARK = "#2a2030",
  BARK_LIT = "#4a3c52";

// ───────────────────────────── small tools ─────────────────────────────

/** An irregular closed outline round (cx, cy) as a Path2D. */
export function jitterBlob(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  r: Rand,
  n = 14,
  amt = 0.14,
) {
  const p = new Path2D();
  const s = r() * 100;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const k =
      1 +
      (valueNoise(Math.cos(a) * 1.6 + s, Math.sin(a) * 1.6, 7) - 0.5) * 2 * amt;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  for (let i = 0; i < n; i++) {
    const p0 = pts[i],
      p1 = pts[(i + 1) % n];
    const mx = (p0[0] + p1[0]) / 2,
      my = (p0[1] + p1[1]) / 2;
    if (i === 0) p.moveTo(mx, my);
    else p.quadraticCurveTo(p0[0], p0[1], mx, my);
  }
  const p0 = pts[0],
    p1 = pts[1];
  p.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2);
  p.closePath();
  return p;
}

/** Brightness 0..1 of a surface with normal (nx, ny, nz) under the moon. */
function lit(nx: number, ny: number, nz: number) {
  const l = Math.hypot(nx, ny, nz) || 1;
  return clamp01((nx * LIGHT.x + ny * LIGHT.y + nz * LIGHT.z) / l);
}

export function softBlob(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  col: RGB,
  a: number,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, css(col, a));
  g.addColorStop(1, css(col, 0));
  c.fillStyle = g;
  c.fillRect(-rx, -rx, rx * 2, rx * 2);
  c.restore();
}

/**
 * An irregular faceted rock standing at ground (x, y): footprint radius r,
 * height h. Its sides and top split into flat facets, each lit by its own
 * slope (upper left bright, lower right dark), with a lit ridge line.
 */
export function rock(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  h: number,
  rand: Rand,
  pal: RGB[] = ROCK,
  mossy = 0.3,
) {
  const n = 6 + ((rand() * 3) | 0);
  const angs: number[] = [];
  let a0 = rand() * TAU;
  for (let i = 0; i < n; i++) {
    angs.push(a0);
    a0 += (TAU / n) * (0.6 + rand() * 0.8);
  }
  const span = a0 - angs[0];
  for (let i = 0; i < n; i++)
    angs[i] = angs[0] + ((angs[i] - angs[0]) * TAU) / span;
  const base = angs.map((a) => {
    const rr = r * (0.7 + rand() * 0.35);
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * K] as [number, number];
  });
  const tk = 0.45 + rand() * 0.25,
    th = h * (0.55 + rand() * 0.25);
  const top = angs.map((a, i) => {
    const rr = r * tk * (0.75 + rand() * 0.5);
    const lift = th * (0.8 + rand() * 0.4);
    return [
      x + Math.cos(a) * rr - r * 0.08,
      y + Math.sin(a) * rr * K - lift + (base[i][1] - y) * 0.1,
    ] as [number, number];
  });
  const apex: [number, number] = [x - r * (0.1 + rand() * 0.15), y - h];
  // Sides, back to front.
  const faces: { pts: [number, number][]; b: number; my: number }[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const am = (angs[i] + angs[j] + (j === 0 ? TAU : 0)) / 2;
    const dx = Math.cos(am),
      dy = Math.sin(am);
    faces.push({
      pts: [base[i], base[j], top[j], top[i]],
      b: lit(dx * 0.85, dy * 0.85, 0.35),
      my: (base[i][1] + base[j][1]) / 2,
    });
  }
  faces.sort((p, q) => p.my - q.my);
  poly(c, base);
  c.fillStyle = css(pal[0]);
  c.fill();
  for (const f of faces) {
    poly(c, f.pts);
    c.fillStyle = css(ramp(pal, 0.12 + f.b * 0.6 + (rand() - 0.5) * 0.08));
    c.fill();
  }
  // Top facets toward the apex.
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const am = (angs[i] + angs[j] + (j === 0 ? TAU : 0)) / 2;
    const b = lit(Math.cos(am) * 0.45, Math.sin(am) * 0.45, 0.85);
    poly(c, [top[i], top[j], apex]);
    c.fillStyle = css(ramp(pal, 0.3 + b * 0.62 + (rand() - 0.5) * 0.08));
    c.fill();
  }
  // Ridges: lit where they face the moon.
  c.lineWidth = Math.max(0.8, r * 0.04);
  c.lineJoin = "round";
  for (let i = 0; i < n; i++) {
    const am = angs[i];
    if (Math.cos(am) * LIGHT.x + Math.sin(am) * LIGHT.y < 0.1) continue;
    c.strokeStyle = css(pal[pal.length - 1], 0.45);
    c.beginPath();
    c.moveTo(...top[i]);
    c.lineTo(...apex);
    c.stroke();
  }
  poly(
    c,
    base.concat([]).map((p) => p),
  );
  c.strokeStyle = css(pal[0], 0.6);
  c.lineWidth = 1;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (Math.sin((angs[i] + angs[j]) / 2) < -0.2) continue;
    c.moveTo(...base[i]);
    c.lineTo(...base[j]);
  }
  c.stroke();
  // Moss and lichen on the top.
  if (mossy > 0) {
    const m = Math.round(r * mossy * 0.6);
    for (let i = 0; i < m; i++) {
      const t = rand();
      const p = top[(rand() * n) | 0];
      const px = p[0] + (apex[0] - p[0]) * t,
        py = p[1] + (apex[1] - p[1]) * t;
      ellipse(
        c,
        px,
        py,
        1.5 + rand() * r * 0.08,
        (1.5 + rand() * r * 0.06) * 0.7,
      );
      c.fillStyle =
        rand() < 0.7 ? "rgba(70,104,84,0.55)" : "rgba(150,168,140,0.4)";
      c.fill();
    }
  }
}
export function rockShadow(s: Ctx, x: number, y: number, r: number, h: number) {
  ellipse(
    s,
    x + SUN.x * h * 0.6,
    y + SUN.y * h * 0.6 + 1,
    r * 1.05,
    r * K * 1.05,
  );
  s.fill();
}

// ───────────────────────────── the wall ─────────────────────────────

export const WALL_T = 48;
export const WALL_Z = 34;
const STONE_W: RGB[] = [
  hex("#191630"),
  hex("#28244a"),
  hex("#3a3562"),
  hex("#4f4979"),
  hex("#6a6392"),
  hex("#8e87b4"),
];
export interface Pillar {
  x: number;
  y: number;
  /** Ground footprint half-size. */
  s: number;
  z: number;
}
export const GATE = { x0: 740, x1: 860 };

export function pillars(): Pillar[] {
  const m = WALL_T / 2,
    s = 30,
    z = 76;
  const p: Pillar[] = [];
  for (const [x, y] of [
    [-m, -m],
    [W + m, -m],
    [-m, H + m],
    [W + m, H + m],
    [400, -m],
    [800, -m],
    [1200, -m],
    [400, H + m],
    [1200, H + m],
    [-m, H / 2],
    [W + m, H / 2],
  ])
    p.push({ x, y, s, z });
  // Gate posts.
  p.push({ x: GATE.x0 - 18, y: H + m, s: 26, z: 58 });
  p.push({ x: GATE.x1 + 18, y: H + m, s: 26, z: 58 });
  return p;
}

export function wallShadow(s: Ctx) {
  const dx = SUN.x * WALL_Z,
    dy = SUN.y * WALL_Z;
  for (let k = 0; k <= 4; k++) {
    s.save();
    s.translate((dx * k) / 4, (dy * k) / 4);
    s.beginPath();
    ring(s, WALL_T);
    ring(s, 0);
    s.fill("evenodd");
    s.restore();
  }
  for (const p of pillars()) {
    const f = { x: p.x - p.s, y: p.y - p.s, w: p.s * 2, h: p.s * 2 };
    const foot: [number, number][] = [
      [f.x, f.y],
      [f.x + f.w, f.y],
      [f.x + f.w, f.y + f.h],
      [f.x, f.y + f.h],
    ];
    poly(
      s,
      hull([
        ...foot,
        ...foot.map(
          ([a, b]) => [a + SUN.x * p.z, b + SUN.y * p.z] as [number, number],
        ),
      ]),
    );
    s.fill();
  }
}

/** Stone courses on a face band between y0 (top) and y1 (bottom), x0..x1. */
function courses(
  c: Ctx,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  rand: Rand,
  dark: number,
) {
  const rows = 2;
  const rh = (y1 - y0) / rows;
  for (let k = 0; k < rows; k++) {
    let x = x0 - rand() * 40;
    while (x < x1) {
      const w = 34 + rand() * 40;
      const bx = Math.max(x0, x),
        bw = Math.min(x1, x + w) - bx;
      if (bw > 3) {
        const t = 0.25 + rand() * 0.3 - dark - k * 0.05;
        c.fillStyle = css(ramp(STONE_W, t));
        c.beginPath();
        c.roundRect(bx + 1, y0 + k * rh + 1, bw - 2, rh - 2, 2.5);
        c.fill();
        c.fillStyle = css(ramp(STONE_W, t + 0.2), 0.7);
        c.fillRect(bx + 2, y0 + k * rh + 1.5, bw - 4, 1.4);
      }
      x += w;
    }
  }
}

/** The low wall round the court: faces, coping, ivy and pillars with lantern niches. */
export function paintWall(c: Ctx, seed: number, lights: Light[]) {
  const rand = rng(seed);
  const T = WALL_T,
    Z = WALL_Z;
  // Outer faces: the outline swept up by Z.
  c.fillStyle = css(STONE_W[1]);
  for (let z = 0; z <= Z; z += 3) {
    c.beginPath();
    c.save();
    c.translate(0, -z);
    ring(c, T);
    c.restore();
    c.fill();
  }
  // The court-side face of the top run, and the south face of the bottom run.
  c.save();
  c.beginPath();
  c.rect(-T - 10, -T - Z - 10, W + 2 * T + 20, 10 + T + Z);
  c.clip();
  courses(c, 0, W, -Z, 0, rand, 0.04);
  c.restore();
  courses(c, -T * 0.4, W + T * 0.4, H + T - Z, H + T, rand, 0.1);
  // Rounded corner faces get blocks too.
  // Top face: coping stones in a ring, the gate's gap left open.
  c.save();
  c.translate(0, -Z);
  c.beginPath();
  ring(c, T);
  ring(c, 0);
  c.clip("evenodd");
  c.fillStyle = css(STONE_W[3]);
  c.fillRect(-T - 4, -T - 4, W + 2 * T + 8, H + 2 * T + 8);
  const cap = (bx: number, by: number, bw: number, bh: number) => {
    const t = 0.45 + rand() * 0.3;
    c.beginPath();
    c.roundRect(bx + 1.5, by + 1.5, bw - 3, bh - 3, 4);
    const g = c.createLinearGradient(bx, by, bx + bw * 0.4, by + bh);
    g.addColorStop(0, css(ramp(STONE_W, t + 0.14)));
    g.addColorStop(1, css(ramp(STONE_W, t - 0.12)));
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = css(STONE_W[5], 0.35);
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(bx + 4, by + 2.5);
    c.lineTo(bx + bw - 4, by + 2.5);
    c.stroke();
  };
  for (let x = -T; x < W + T;) {
    const w = 46 + rand() * 30;
    cap(x, -T, Math.min(w, W + T - x), T);
    cap(x, H, Math.min(w, W + T - x), T);
    x += w;
  }
  for (let y = 0; y < H;) {
    const h = 46 + rand() * 30;
    cap(-T, y, T, Math.min(h, H - y));
    cap(W, y, T, Math.min(h, H - y));
    y += h;
  }
  // Lichen and weathering on the coping.
  for (let i = 0; i < 360; i++) {
    const side = (rand() * 4) | 0,
      t = rand(),
      d = rand() * T;
    const [px, py] =
      side === 0
        ? [t * W, -d]
        : side === 1
          ? [t * W, H + d]
          : side === 2
            ? [-d, t * H]
            : [W + d, t * H];
    ellipse(c, px, py, 1.5 + rand() * 4, 1 + rand() * 2.5);
    c.fillStyle =
      rand() < 0.5 ? "rgba(150,170,150,0.28)" : "rgba(20,16,40,0.3)";
    c.fill();
  }
  c.restore();
  // Edges: the coping's lit outer lip, dark joints.
  c.save();
  c.translate(0, -Z);
  c.lineWidth = 2;
  c.strokeStyle = css(STONE_W[0], 0.9);
  c.beginPath();
  ring(c, T);
  c.stroke();
  c.beginPath();
  ring(c, 0);
  c.stroke();
  c.strokeStyle = css(STONE_W[5], 0.4);
  c.lineWidth = 1.5;
  c.beginPath();
  ring(c, T - 3);
  c.stroke();
  c.restore();
  // The gate's gap: threshold stone and doors.
  gate(c);
  // Ivy over the wall.
  ivy(c, rand);
  // Pillars, back to front.
  const ps = pillars().sort((a, b) => a.y - b.y);
  for (const p of ps) pillar(c, p, rand, lights);
}

function gate(c: Ctx) {
  const { x0, x1 } = GATE,
    T = WALL_T,
    Z = WALL_Z;
  // Clear the wall where the gate stands (ground: worn threshold slab).
  c.fillStyle = "#24203e";
  c.fillRect(x0, H - Z - 2, x1 - x0, T + Z + 4);
  c.beginPath();
  c.roundRect(x0 + 2, H + 4, x1 - x0 - 4, T - 6, 4);
  c.fillStyle = css(ramp(STONE_W, 0.55));
  c.fill();
  c.fillStyle = css(STONE_W[5], 0.35);
  c.fillRect(x0 + 6, H + 6, x1 - x0 - 12, 1.5);
  // Two lacquered doors, closed, standing on the outer line.
  const y = H + T - 4,
    dz = 52;
  for (const [a, b] of [
    [x0, (x0 + x1) / 2],
    [(x0 + x1) / 2, x1],
  ]) {
    const g = c.createLinearGradient(a, 0, b, 0);
    g.addColorStop(0, "#3a2434");
    g.addColorStop(1, "#24141f");
    c.fillStyle = g;
    c.fillRect(a + 1, y - dz, b - a - 2, dz);
    c.strokeStyle = "rgba(10,4,12,0.6)";
    c.lineWidth = 1;
    for (let px = a + 8; px < b - 2; px += 9) {
      c.beginPath();
      c.moveTo(px, y - dz + 2);
      c.lineTo(px, y - 1);
      c.stroke();
    }
    // Iron bands and studs.
    for (const by of [y - dz + 9, y - 12]) {
      c.fillStyle = "#1a1620";
      c.fillRect(a + 2, by, b - a - 4, 4);
      c.fillStyle = "rgba(190,170,210,0.4)";
      for (let sx = a + 6; sx < b - 3; sx += 10)
        c.fillRect(sx, by + 1, 1.6, 1.6);
    }
  }
  // Ring pulls.
  for (const rx of [(x0 + x1) / 2 - 7, (x0 + x1) / 2 + 7]) {
    c.strokeStyle = "#b08a4a";
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(rx, y - dz * 0.45, 4, 0, TAU);
    c.stroke();
  }
  // A small tiled roof over the gate.
  const ry = y - dz - 6;
  poly(c, [
    [x0 - 30, ry + 8],
    [x1 + 30, ry + 8],
    [x1 + 16, ry - 16],
    [x0 - 16, ry - 16],
  ]);
  const g = c.createLinearGradient(0, ry - 16, 0, ry + 8);
  g.addColorStop(0, "#4a4470");
  g.addColorStop(1, "#24203e");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(14,10,28,0.7)";
  c.lineWidth = 1;
  for (let x = x0 - 24; x < x1 + 24; x += 6) {
    c.beginPath();
    c.moveTo(x, ry + 8);
    c.lineTo(x + (x - (x0 + x1) / 2) * -0.1, ry - 15);
    c.stroke();
  }
  c.fillStyle = "#1a1630";
  c.fillRect(x0 - 32, ry + 7, x1 - x0 + 64, 4);
  c.fillStyle = "#6a6392";
  c.fillRect(x0 - 18, ry - 18, x1 - x0 + 36, 3);
}

function ivy(c: Ctx, rand: Rand) {
  const T = WALL_T,
    Z = WALL_Z;
  const greens = ["#1f3a36", "#2c4c44", "#3c6252", "#507a62", "#183028"];
  const patch = (x: number, y: number, n: number, hang: number) => {
    // A vine and its leaves, some trailing down the face below.
    c.strokeStyle = "rgba(40,50,40,0.8)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x, y);
    let vx = x,
      vy = y;
    for (let k = 0; k < 5; k++) {
      vx += (rand() - 0.5) * 22;
      vy += hang / 5;
      c.lineTo(vx, vy);
    }
    c.stroke();
    for (let i = 0; i < n; i++) {
      const t = rand();
      const lx = x + (vx - x) * t + (rand() - 0.5) * 18,
        ly = y + (vy - y) * t + (rand() - 0.5) * 10;
      const s = 4 + rand() * 4;
      const col = greens[(rand() * greens.length) | 0];
      leaf(c, lx, ly, rand() * TAU, s * 1.4, s * 0.7, col);
      if (rand() < 0.35) {
        ellipse(c, lx - 1, ly - 1, s * 0.35, s * 0.25);
        c.fillStyle = "rgba(170,200,170,0.35)";
        c.fill();
      }
    }
  };
  // Top run: over the coping, trailing down the court-side face.
  for (let i = 0; i < 26; i++) {
    const x = 30 + rand() * (W - 60);
    if (
      Math.abs(x - 400) < 40 ||
      Math.abs(x - 800) < 40 ||
      Math.abs(x - 1200) < 40
    )
      continue;
    patch(
      x,
      -Z - T * (0.3 + rand() * 0.6),
      14 + ((rand() * 14) | 0),
      T * 0.5 + Z * (0.4 + rand() * 0.6),
    );
  }
  // Sides and bottom: over the coping.
  for (let i = 0; i < 40; i++) {
    const side = i % 3;
    if (side === 0) {
      const x = 30 + rand() * (W - 60);
      if (x > GATE.x0 - 50 && x < GATE.x1 + 50) continue;
      patch(x, H - Z + T * rand() * 0.5, 12, T * 0.4 + Z * 0.8);
    } else {
      const y = 20 + rand() * (H - 40);
      const x =
        side === 1 ? -T * (0.2 + rand() * 0.6) : W + T * (0.2 + rand() * 0.6);
      patch(x, y - Z, 12, 30);
    }
  }
}

function pillar(c: Ctx, p: Pillar, rand: Rand, lights: Light[]) {
  const { x, y, s, z } = p;
  const top = y - s - z,
    front = y + s - z;
  // Front face.
  const g = c.createLinearGradient(0, front, 0, y + s);
  g.addColorStop(0, css(STONE_W[2]));
  g.addColorStop(1, css(STONE_W[1]));
  c.fillStyle = g;
  c.fillRect(x - s, front, s * 2, z);
  // Courses on the face.
  c.strokeStyle = css(STONE_W[0], 0.6);
  c.lineWidth = 1;
  for (let k = 1; k < 4; k++) {
    const ly = front + (z * k) / 4;
    c.beginPath();
    c.moveTo(x - s, ly);
    c.lineTo(x + s, ly);
    c.stroke();
  }
  // Base plinth, slightly wider.
  c.fillStyle = css(STONE_W[1]);
  c.fillRect(x - s - 3, y + s - 9, s * 2 + 6, 9);
  c.fillStyle = css(STONE_W[3], 0.6);
  c.fillRect(x - s - 3, y + s - 9, s * 2 + 6, 1.5);
  // The lantern niche: an arched recess with a candle glowing in it.
  const nw = s * 0.9,
    nh = z * 0.42,
    nx = x - nw / 2,
    ny = front + z * 0.22;
  c.beginPath();
  c.moveTo(nx, ny + nh);
  c.lineTo(nx, ny + nw / 2);
  c.arc(x, ny + nw / 2, nw / 2, Math.PI, 0);
  c.lineTo(nx + nw, ny + nh);
  c.closePath();
  const ng = c.createRadialGradient(x, ny + nh * 0.7, 1, x, ny + nh * 0.6, nw);
  ng.addColorStop(0, "#ffe2a4");
  ng.addColorStop(0.35, "#e9a050");
  ng.addColorStop(1, "#3a2030");
  c.fillStyle = ng;
  c.fill();
  c.strokeStyle = css(STONE_W[0], 0.8);
  c.lineWidth = 1.5;
  c.stroke();
  // Candle and its flame.
  c.fillStyle = "#f0e2c8";
  c.fillRect(x - 2, ny + nh - 7, 4, 6);
  ellipse(c, x, ny + nh - 10, 1.8, 3.4);
  c.fillStyle = "#fff4cc";
  c.fill();
  // Sill.
  c.fillStyle = css(STONE_W[4]);
  c.fillRect(nx - 3, ny + nh, nw + 6, 3);
  // Top face, with a pyramid cap.
  c.fillStyle = css(STONE_W[3]);
  c.fillRect(x - s, top, s * 2, s * 2);
  const capZ = 12;
  const cx = x,
    cy = y - z - capZ;
  const corners: [number, number][] = [
    [x - s - 4, top - 2],
    [x + s + 4, top - 2],
    [x + s + 4, front + 2],
    [x - s - 4, front + 2],
  ];
  const shades = [0.78, 0.42, 0.3, 0.62];
  for (let i = 0; i < 4; i++) {
    poly(c, [corners[i], corners[(i + 1) % 4], [cx, cy]]);
    c.fillStyle = css(ramp(STONE_W, shades[i] + (rand() - 0.5) * 0.05));
    c.fill();
  }
  c.strokeStyle = css(STONE_W[5], 0.5);
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(...corners[0]);
  c.lineTo(cx, cy);
  c.stroke();
  c.fillStyle = css(STONE_W[1]);
  c.fillRect(x - s - 4, front + 2, s * 2 + 8, 3);
  // Moss at the foot.
  for (let i = 0; i < 6; i++) {
    ellipse(
      c,
      x - s + rand() * s * 2,
      y + s - 2 - rand() * 4,
      2 + rand() * 3,
      1.5 + rand() * 1.5,
    );
    c.fillStyle = rand() < 0.6 ? "rgba(60,96,78,0.7)" : "rgba(90,120,90,0.6)";
    c.fill();
  }
  lights.push({ x, y: y + s + 6, r: 70, a: 0.16 });
  lights.push({ x, y: ny + nh * 0.6, r: 0, a: 0.5 });
}

// ───────────────────────────── ground pieces ─────────────────────────────

/** Cobbles in the ring between offsets a and b round the wall. */
export function cobbles(c: Ctx, a: number, b: number, seed: number) {
  const rand = rng(seed);
  c.save();
  c.beginPath();
  ring(c, b);
  ring(c, a);
  c.clip("evenodd");
  const S = 22;
  for (let y = -b; y < H + b; y += S * 0.86) {
    const off = ((Math.round(y / (S * 0.86)) % 2) * S) / 2;
    for (let x = -b + off - S; x < W + b; x += S) {
      if (x > -a + 4 && x < W + a - 4 && y > -a + 4 && y < H + a - 4) continue;
      const cx = x + (rand() - 0.5) * 5,
        cy = y + (rand() - 0.5) * 4;
      const rx = S * (0.36 + rand() * 0.12),
        ry = S * (0.32 + rand() * 0.1);
      const tone =
        0.22 + rand() * 0.24 + (valueNoise(cx / 160, cy / 160, 9) - 0.5) * 0.3;
      const p = jitterBlob(cx, cy, rx, ry, rand, 7, 0.18);
      c.fillStyle = css(ramp(ROCK, tone - 0.12));
      c.fill(p);
      c.save();
      c.clip(p);
      ellipse(c, cx - rx * 0.25, cy - ry * 0.3, rx * 0.8, ry * 0.65);
      c.fillStyle = css(ramp(ROCK, tone + 0.12), 0.85);
      c.fill();
      c.restore();
      if (rand() < 0.14) {
        ellipse(
          c,
          cx + rx * 0.6,
          cy + ry * 0.4,
          3 + rand() * 3,
          2 + rand() * 2,
        );
        c.fillStyle = "rgba(62,96,74,0.6)";
        c.fill();
      }
    }
  }
  c.restore();
}

/** Flat stepping stones along a polyline. */
export function steppingStones(
  c: Ctx,
  pts: [number, number][],
  step: number,
  size: number,
  rand: Rand,
) {
  let carry = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const [x0, y0] = pts[k],
      [x1, y1] = pts[k + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    for (let d = carry; d < len; d += step) {
      const t = d / len;
      const x = x0 + (x1 - x0) * t + (rand() - 0.5) * 8,
        y = y0 + (y1 - y0) * t + (rand() - 0.5) * 6;
      flatStone(c, x, y, size * (0.8 + rand() * 0.35), rand);
      carry = d + step - len;
    }
  }
}
export function flatStone(c: Ctx, x: number, y: number, r: number, rand: Rand) {
  const p = jitterBlob(x, y, r, r * K, rand, 9, 0.16);
  c.save();
  c.translate(1.5, 2.5);
  c.fillStyle = "rgba(6,4,16,0.55)";
  c.fill(p);
  c.restore();
  const t = 0.35 + rand() * 0.25;
  c.fillStyle = css(ramp(ROCK, t));
  c.fill(p);
  c.save();
  c.clip(p);
  c.lineWidth = 3;
  c.strokeStyle = css(ramp(ROCK, t + 0.25), 0.7);
  c.translate(-1.5, -1.5);
  c.stroke(p);
  c.translate(3, 3);
  c.strokeStyle = css(ROCK[0], 0.55);
  c.stroke(p);
  c.restore();
  for (let i = 0; i < 4; i++) {
    ellipse(
      c,
      x + (rand() - 0.5) * r,
      y + (rand() - 0.5) * r * K,
      1.5 + rand() * 3,
      1 + rand() * 2,
    );
    c.fillStyle = rand() < 0.5 ? "rgba(150,170,150,0.3)" : "rgba(20,16,36,0.3)";
    c.fill();
  }
}

/** A path of cut pavers between x0..x1 from y0 to y1, with moss joints. */
export function paverPath(
  c: Ctx,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  rand: Rand,
) {
  c.fillStyle = "#1a1830";
  c.fillRect(x0 - 6, y0, x1 - x0 + 12, y1 - y0);
  for (let y = y0; y < y1;) {
    const h = 30 + rand() * 18;
    const split = rand() < 0.55;
    const cuts = split
      ? [x0, x0 + (x1 - x0) * (0.35 + rand() * 0.3), x1]
      : [x0, x1];
    for (let k = 0; k < cuts.length - 1; k++) {
      const bx = cuts[k],
        bw = cuts[k + 1] - bx;
      const t = 0.32 + rand() * 0.26;
      c.beginPath();
      c.roundRect(bx + 2, y + 2, bw - 4, h - 4, 4);
      c.fillStyle = css(ramp(ROCK, t));
      c.fill();
      c.fillStyle = css(ramp(ROCK, t + 0.22), 0.6);
      c.fillRect(bx + 5, y + 3, bw - 10, 1.6);
      c.fillStyle = css(ROCK[0], 0.4);
      c.fillRect(bx + 5, y + h - 4, bw - 10, 1.6);
      if (rand() < 0.3) {
        ellipse(c, bx + rand() * bw, y + h - 3, 4 + rand() * 5, 2);
        c.fillStyle = "rgba(60,96,74,0.6)";
        c.fill();
      }
    }
    y += h;
  }
  // Edging kerbs.
  for (const ex of [x0 - 8, x1 + 2]) {
    for (let y = y0; y < y1; y += 22) {
      c.beginPath();
      c.roundRect(ex, y + 1, 6, 20, 2);
      c.fillStyle = css(ramp(ROCK, 0.42 + rand() * 0.14));
      c.fill();
    }
  }
}

// ───────────────────────────── hedges & topiary ─────────────────────────────

/** Leaf dabs filling the current clip: n of them, toned by `tone(x, y)`. */
function foliage(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  n: number,
  rand: Rand,
  pal: RGB[],
  tone: (x: number, y: number) => number,
  size = 5,
) {
  for (let i = 0; i < n; i++) {
    const px = x + rand() * w,
      py = y + rand() * h;
    const t = tone(px, py) + (rand() - 0.5) * 0.3;
    const s = size * (0.6 + rand() * 0.8);
    ellipse(c, px, py, s, s * 0.7, rand() * TAU);
    c.fillStyle = css(ramp(pal, t));
    c.fill();
  }
}

export interface Hedge {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  eyes?: number[];
}
export function hedgeShadow(s: Ctx, b: Hedge) {
  const foot: [number, number][] = [
    [b.x, b.y],
    [b.x + b.w, b.y],
    [b.x + b.w, b.y + b.d],
    [b.x, b.y + b.d],
  ];
  poly(
    s,
    hull([
      ...foot,
      ...foot.map(
        ([a, q]) => [a + SUN.x * b.h, q + SUN.y * b.h] as [number, number],
      ),
    ]),
  );
  s.fill();
}
/** A clipped box hedge: a leafy top, a shaded front, cats' eyes in the dark. */
export function hedge(c: Ctx, b: Hedge, rand: Rand, lights: Light[]) {
  const { x, y, w, d, h } = b;
  const frontTop = y + d - h;
  // Front face.
  const front = new Path2D();
  front.roundRect(x, frontTop - 8, w, h + 8, [0, 0, 10, 10]);
  c.fillStyle = css(HEDGE[1]);
  c.fill(front);
  c.save();
  c.clip(front);
  foliage(
    c,
    x,
    frontTop - 6,
    w,
    h + 6,
    (w * h) / 55,
    rand,
    HEDGE,
    (_, py) => 0.42 - ((py - frontTop) / h) * 0.32,
    4.5,
  );
  const fg = c.createLinearGradient(0, frontTop, 0, y + d);
  fg.addColorStop(0, "rgba(10,10,30,0)");
  fg.addColorStop(1, "rgba(6,6,20,0.55)");
  c.fillStyle = fg;
  c.fillRect(x, frontTop, w, h);
  c.restore();
  // Top face.
  const topP = new Path2D();
  topP.roundRect(x, y - h, w, d, 12);
  c.fillStyle = css(HEDGE[3]);
  c.fill(topP);
  c.save();
  c.clip(topP);
  foliage(
    c,
    x,
    y - h,
    w,
    d,
    (w * d) / 45,
    rand,
    HEDGE,
    (px, py) => 0.62 - ((py - (y - h)) / d) * 0.15 - ((px - x) / w) * 0.12,
    4.5,
  );
  c.restore();
  // Moonlit rim along the top's back and left edges.
  c.save();
  c.clip(topP);
  c.strokeStyle = "rgba(170,200,200,0.22)";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x + 2, y - h + d - 6);
  c.lineTo(x + 2, y - h + 2);
  c.lineTo(x + w - 6, y - h + 2);
  c.stroke();
  c.restore();
  // The top's front edge, catching light.
  c.strokeStyle = "rgba(130,170,160,0.3)";
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(x + 8, frontTop);
  c.lineTo(x + w - 8, frontTop);
  c.stroke();
  // Contact at the foot.
  const cg = c.createLinearGradient(0, y + d - 2, 0, y + d + 8);
  cg.addColorStop(0, "rgba(4,4,14,0.6)");
  cg.addColorStop(1, "rgba(4,4,14,0)");
  c.fillStyle = cg;
  c.fillRect(x, y + d - 2, w, 10);
  for (const ex of b.eyes ?? [])
    catEyes(c, x + ex, frontTop + h * (0.45 + rand() * 0.25), 1, lights, rand);
}

/** A pair of cat's eyes glinting in the dark. */
export function catEyes(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  lights: Light[],
  rand: Rand,
) {
  softBlob(c, x, y, 16 * s, 10 * s, [2, 2, 10], 0.75);
  const tilt = (rand() - 0.5) * 0.2;
  for (const dx of [-5 * s, 5 * s]) {
    c.save();
    c.translate(x + dx, y);
    c.rotate(tilt + (dx < 0 ? 0.12 : -0.12));
    ellipse(c, 0, 0, 3 * s, 1.9 * s);
    c.fillStyle = rand() < 0.5 ? "#d9f07a" : "#f2d36a";
    c.fill();
    ellipse(c, 0, 0, 0.6 * s, 1.7 * s);
    c.fillStyle = "#0a0812";
    c.fill();
    c.restore();
  }
  lights.push({ x, y, r: 0, a: 0.25, col: [200, 240, 120] });
}

export function topiaryShadow(
  s: Ctx,
  x: number,
  y: number,
  r: number,
  z: number,
) {
  ellipse(s, x + SUN.x * z * 0.6, y + SUN.y * z * 0.6, r * 1.05, r * K);
  s.fill();
}
/** A clipped ball of box on the ground at (x, y). */
export function topiaryBall(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  rand: Rand,
  lift = 0,
) {
  const cy = y - r * 0.85 - lift;
  if (lift > 0) {
    c.fillStyle = BARK;
    c.fillRect(x - 2.5, cy, 5, y - cy);
  }
  const p = new Path2D();
  p.arc(x, cy, r, 0, TAU);
  c.fillStyle = css(HEDGE[2]);
  c.fill(p);
  c.save();
  c.clip(p);
  foliage(
    c,
    x - r,
    cy - r,
    r * 2,
    r * 2,
    r * r * 0.22,
    rand,
    HEDGE,
    (px, py) =>
      0.7 - (Math.hypot(px - (x - r * 0.4), py - (cy - r * 0.45)) / r) * 0.45,
    Math.max(3, r * 0.12),
  );
  c.restore();
  c.strokeStyle = "rgba(170,200,200,0.2)";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, cy, r - 1.5, Math.PI * 1.05, Math.PI * 1.6);
  c.stroke();
}
/** A topiary cat: a clipped body, head, ears and a curled tail. */
export function catTopiary(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  rand: Rand,
  flip = 1,
) {
  const pal = HEDGE;
  const shapeFill = (p: Path2D, cx: number, cy: number, r: number) => {
    c.fillStyle = css(pal[2]);
    c.fill(p);
    c.save();
    c.clip(p);
    foliage(
      c,
      cx - r,
      cy - r,
      r * 2,
      r * 2,
      r * r * 0.25,
      rand,
      pal,
      (px, py) =>
        0.72 -
        (Math.hypot(px - (cx - r * 0.4), py - (cy - r * 0.45)) / r) * 0.5,
      Math.max(3, r * 0.12),
    );
    c.restore();
  };
  // Plinth.
  ellipse(c, x, y, s * 0.9, s * 0.9 * K * 0.6);
  c.fillStyle = css(ROCK[1]);
  c.fill();
  c.fillStyle = css(ROCK[2]);
  c.fillRect(x - s * 0.9, y - 8, s * 1.8, 8);
  ellipse(c, x, y - 8, s * 0.9, s * 0.9 * K * 0.6);
  c.fillStyle = css(ROCK[3]);
  c.fill();
  // Tail curling up beside the body.
  c.strokeStyle = css(pal[2]);
  c.lineCap = "round";
  c.lineWidth = s * 0.22;
  c.beginPath();
  c.moveTo(x + flip * s * 0.45, y - s * 0.4);
  c.quadraticCurveTo(
    x + flip * s * 1.05,
    y - s * 0.6,
    x + flip * s * 0.8,
    y - s * 1.25,
  );
  c.stroke();
  c.strokeStyle = "rgba(120,160,150,0.35)";
  c.lineWidth = s * 0.07;
  c.stroke();
  // Body (sitting), head, ears.
  const bx = x,
    by = y - 8 - s * 0.62;
  const body = new Path2D();
  body.ellipse(bx, by, s * 0.62, s * 0.66, 0, 0, TAU);
  shapeFill(body, bx, by, s * 0.66);
  const hx = x - flip * s * 0.05,
    hy = by - s * 0.82;
  const head = new Path2D();
  head.ellipse(hx, hy, s * 0.42, s * 0.38, 0, 0, TAU);
  head.moveTo(hx - s * 0.4, hy - s * 0.12);
  head.lineTo(hx - s * 0.32, hy - s * 0.62);
  head.lineTo(hx - s * 0.08, hy - s * 0.32);
  head.closePath();
  head.moveTo(hx + s * 0.4, hy - s * 0.12);
  head.lineTo(hx + s * 0.32, hy - s * 0.62);
  head.lineTo(hx + s * 0.08, hy - s * 0.32);
  head.closePath();
  shapeFill(head, hx, hy - s * 0.1, s * 0.6);
  // Rim of moonlight on the head and back.
  c.strokeStyle = "rgba(170,205,200,0.25)";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(hx, hy, s * 0.4, Math.PI * 1.1, Math.PI * 1.55);
  c.stroke();
  c.beginPath();
  c.arc(bx, by, s * 0.6, Math.PI * 1.0, Math.PI * 1.4);
  c.stroke();
}

// ───────────────────────────── flowers ─────────────────────────────

const BLOOMS: RGB[] = [
  hex("#9c86e0"),
  hex("#b7a6f0"),
  hex("#d9a8d4"),
  hex("#e8c8e2"),
  hex("#8fa4e8"),
  hex("#efe1c0"),
];
/** A bordered flower bed: dark soil, leafy clumps, blossoms in moonlight colours. */
export function flowerBed(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  d: number,
  rand: Rand,
) {
  const p = new Path2D();
  p.roundRect(x, y, w, d, Math.min(d / 2, 18));
  c.fillStyle = "#231b2e";
  c.fill(p);
  c.save();
  c.clip(p);
  for (let i = 0; i < (w * d) / 60; i++) {
    ellipse(c, x + rand() * w, y + rand() * d, 1, 0.8);
    c.fillStyle = rand() < 0.5 ? "rgba(70,56,80,0.6)" : "rgba(8,6,14,0.6)";
    c.fill();
  }
  c.restore();
  // Edging pebbles.
  const per = 2 * (w + d);
  for (let s = 0; s < per; s += 9 + rand() * 4) {
    let px: number, py: number;
    if (s < w) [px, py] = [x + s, y];
    else if (s < w + d) [px, py] = [x + w, y + s - w];
    else if (s < 2 * w + d) [px, py] = [x + w - (s - w - d), y + d];
    else [px, py] = [x, y + d - (s - 2 * w - d)];
    ellipse(c, px, py, 4 + rand() * 2, 3 + rand());
    c.fillStyle = css(ramp(ROCK, 0.35 + rand() * 0.25));
    c.fill();
    ellipse(c, px - 1, py - 1, 2, 1.2);
    c.fillStyle = css(ROCK[4], 0.5);
    c.fill();
  }
  // Clumps: leaves, then heads of bloom.
  const n = Math.max(3, Math.round((w * d) / 420));
  const greens = ["#1d3230", "#26403a", "#325246", "#1a2a2a"];
  for (let i = 0; i < n; i++) {
    const cx = x + 8 + rand() * (w - 16),
      cy = y + 6 + rand() * (d - 12);
    for (let k = 0; k < 7; k++)
      leaf(
        c,
        cx,
        cy,
        Math.PI + rand() * Math.PI,
        7 + rand() * 6,
        2.6,
        greens[(rand() * 4) | 0],
      );
    const kind = rand();
    const col = BLOOMS[(rand() * BLOOMS.length) | 0];
    if (kind < 0.45) {
      // A hydrangea head: florets in a ball.
      for (let k = 0; k < 9; k++) {
        const a = rand() * TAU,
          dd = rand() * 5;
        ellipse(
          c,
          cx + Math.cos(a) * dd,
          cy - 5 + Math.sin(a) * dd * 0.8,
          2.2,
          1.8,
        );
        c.fillStyle = css(mix(col, [255, 255, 255], rand() * 0.25), 0.95);
        c.fill();
      }
      ellipse(c, cx - 2, cy - 7, 2, 1.4);
      c.fillStyle = "rgba(240,236,255,0.35)";
      c.fill();
    } else {
      // Small five-petal blossoms.
      for (let k = 0; k < 3; k++) {
        const fx = cx + (rand() - 0.5) * 12,
          fy = cy - 3 + (rand() - 0.5) * 7;
        for (let q = 0; q < 5; q++) {
          const a = (q / 5) * TAU + rand();
          ellipse(
            c,
            fx + Math.cos(a) * 2.2,
            fy + Math.sin(a) * 1.8,
            1.8,
            1.2,
            a,
          );
          c.fillStyle = css(col, 0.95);
          c.fill();
        }
        ellipse(c, fx, fy, 0.9, 0.9);
        c.fillStyle = "#f0d070";
        c.fill();
      }
    }
  }
}

/** Scattered wildflowers and grass tufts over a rect, avoiding `skip`. */
export function meadow(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  n: number,
  rand: Rand,
  skip: (x: number, y: number) => boolean,
) {
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const px = x + rand() * w,
      py = y + rand() * h;
    if (skip(px, py)) continue;
    const r = rand();
    if (r < 0.7) {
      // A grass tuft: a few blades.
      c.strokeStyle =
        rand() < 0.5 ? "rgba(70,96,96,0.55)" : "rgba(30,40,60,0.6)";
      c.lineWidth = 1.4;
      c.beginPath();
      for (let k = 0; k < 3; k++) {
        c.moveTo(px + k * 2 - 2, py);
        c.lineTo(px + k * 3 - 3 + (rand() - 0.5) * 3, py - 5 - rand() * 5);
      }
      c.stroke();
    } else {
      ellipse(c, px, py, 1.6 + rand(), 1.3);
      c.fillStyle = css(BLOOMS[(rand() * BLOOMS.length) | 0], 0.85);
      c.fill();
    }
  }
}

// ───────────────────────────── trees ─────────────────────────────

export type TreeKind = "cherry" | "maple" | "pine" | "willow";
export interface Tree {
  x: number;
  y: number;
  r: number;
  z: number;
  kind: TreeKind;
}
export function treeShadow(s: Ctx, t: Tree) {
  const sx = t.x + SUN.x * t.z,
    sy = t.y + SUN.y * t.z;
  ellipse(s, sx, sy, t.r * 0.95, t.r * K * 0.95);
  s.fill();
  s.lineWidth = t.r * 0.12;
  s.beginPath();
  s.moveTo(t.x, t.y);
  s.lineTo(sx, sy);
  s.stroke();
}
export function tree(c: Ctx, t: Tree, rand: Rand) {
  const { x, y, r, z, kind } = t;
  const pal =
    kind === "cherry"
      ? CHERRY
      : kind === "maple"
        ? MAPLE
        : kind === "pine"
          ? PINE
          : WILLOW;
  // Trunk and root flare.
  const tw = r * 0.13;
  const tg = c.createLinearGradient(x - tw, 0, x + tw, 0);
  tg.addColorStop(0, BARK_LIT);
  tg.addColorStop(0.4, BARK);
  tg.addColorStop(1, "#140e1a");
  c.fillStyle = tg;
  c.beginPath();
  c.moveTo(x - tw * 1.8, y);
  c.quadraticCurveTo(x - tw * 0.8, y - 6, x - tw * 0.7, y - z * 0.5);
  c.lineTo(x + tw * 0.5, y - z * 0.6);
  c.quadraticCurveTo(x + tw * 0.8, y - 6, x + tw * 1.9, y + 1);
  c.closePath();
  c.fill();
  ellipse(c, x, y, tw * 2, tw * 0.6);
  c.fillStyle = "rgba(4,4,12,0.35)";
  c.fill();
  // Boughs reaching into the crown.
  c.strokeStyle = BARK;
  c.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.8;
    c.lineWidth = tw * (0.5 + rand() * 0.3);
    c.beginPath();
    c.moveTo(x, y - z * 0.5);
    c.quadraticCurveTo(
      x + Math.cos(a) * r * 0.3,
      y - z * 0.75,
      x + Math.cos(a) * r * 0.6,
      y - z + Math.sin(a) * r * 0.3,
    );
    c.stroke();
  }
  const cx = x,
    cy = y - z;
  if (kind === "willow") return willowCrown(c, cx, cy, r, rand, pal);
  if (kind === "pine") return pineCrown(c, cx, cy, r, rand, pal);
  // Lobes, back to front.
  const lobes: [number, number, number][] = [];
  const nl = 8 + ((rand() * 4) | 0);
  for (let i = 0; i < nl; i++) {
    const a = rand() * TAU,
      d = Math.sqrt(rand()) * r * 0.55;
    lobes.push([
      cx + Math.cos(a) * d,
      cy + Math.sin(a) * d * 0.8,
      r * (0.36 + rand() * 0.2),
    ]);
  }
  lobes.sort((p, q) => p[1] - q[1]);
  for (const [lx, ly, lr] of lobes) {
    ellipse(c, lx, ly, lr, lr * 0.92);
    c.fillStyle = css(pal[0]);
    c.fill();
  }
  for (const [lx, ly, lr] of lobes) {
    const g = c.createRadialGradient(
      lx - lr * 0.4,
      ly - lr * 0.45,
      lr * 0.1,
      lx,
      ly,
      lr * 1.05,
    );
    g.addColorStop(0, css(pal[3]));
    g.addColorStop(0.55, css(pal[2]));
    g.addColorStop(1, css(pal[1]));
    ellipse(c, lx, ly - 2, lr * 0.94, lr * 0.86);
    c.fillStyle = g;
    c.fill();
    // Leaves round the lobe's rim and over its lit side.
    const n = Math.round(lr * 0.75);
    for (let k = 0; k < n; k++) {
      const a = rand() * TAU,
        d = lr * (0.55 + rand() * 0.45);
      const px = lx + Math.cos(a) * d,
        py = ly - 2 + Math.sin(a) * d * 0.88;
      const b = clamp01(
        0.5 - Math.cos(a) * 0.3 - Math.sin(a) * 0.3 + (rand() - 0.5) * 0.3,
      );
      const s = kind === "maple" ? 5 + rand() * 3 : 3.5 + rand() * 2.5;
      if (kind === "maple") {
        c.save();
        c.translate(px, py);
        c.rotate(rand() * TAU);
        c.fillStyle = css(ramp(pal, 0.25 + b * 0.75));
        c.beginPath();
        for (let q = 0; q < 5; q++) {
          const aa = (q / 5) * TAU;
          c.lineTo(Math.cos(aa) * s, Math.sin(aa) * s);
          c.lineTo(
            Math.cos(aa + 0.63) * s * 0.45,
            Math.sin(aa + 0.63) * s * 0.45,
          );
        }
        c.closePath();
        c.fill();
        c.restore();
      } else {
        ellipse(c, px, py, s, s * 0.75, rand() * TAU);
        c.fillStyle = css(ramp(pal, 0.3 + b * 0.7));
        c.fill();
      }
    }
  }
  // Moonlit rim on the crown's upper left.
  c.strokeStyle = css(pal[4], 0.35);
  c.lineWidth = 2.5;
  for (const [lx, ly, lr] of lobes) {
    if (lx > cx + r * 0.1 || ly > cy + r * 0.1) continue;
    c.beginPath();
    c.ellipse(
      lx,
      ly - 2,
      lr * 0.9,
      lr * 0.82,
      0,
      Math.PI * 1.08,
      Math.PI * 1.55,
    );
    c.stroke();
  }
  if (kind === "cherry")
    // Blossom clusters glinting.
    for (let k = 0; k < r * 0.8; k++) {
      const a = rand() * TAU,
        d = Math.sqrt(rand()) * r * 0.85;
      ellipse(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, 1.6, 1.3);
      c.fillStyle =
        rand() < 0.6 ? "rgba(236,206,224,0.7)" : "rgba(206,160,194,0.7)";
      c.fill();
    }
}
function pineCrown(
  c: Ctx,
  cx: number,
  cy: number,
  r: number,
  rand: Rand,
  pal: RGB[],
) {
  // Cloud-pruned pads on the boughs, each a flat layer with needles.
  const pads: [number, number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const a = rand() * TAU,
      d = Math.sqrt(rand()) * r * 0.6;
    pads.push([
      cx + Math.cos(a) * d,
      cy + Math.sin(a) * d * 0.7 - i * 2,
      r * (0.3 + rand() * 0.18),
    ]);
  }
  pads.sort((p, q) => p[1] - q[1]);
  c.lineCap = "round";
  for (const [px, py, pr] of pads) {
    ellipse(c, px + 2, py + pr * 0.25, pr, pr * 0.6);
    c.fillStyle = css(pal[0]);
    c.fill();
    ellipse(c, px, py, pr * 0.96, pr * 0.56);
    const g = c.createLinearGradient(
      px - pr,
      py - pr * 0.5,
      px + pr,
      py + pr * 0.5,
    );
    g.addColorStop(0, css(pal[3]));
    g.addColorStop(1, css(pal[1]));
    c.fillStyle = g;
    c.fill();
    // Needle tufts.
    for (let k = 0; k < pr * 1.2; k++) {
      const a = rand() * TAU,
        d = rand() * pr * 0.9;
      const nx = px + Math.cos(a) * d,
        ny = py + Math.sin(a) * d * 0.56;
      const b = clamp01(0.55 - Math.cos(a) * 0.3 - Math.sin(a) * 0.35);
      c.strokeStyle = css(ramp(pal, 0.2 + b * 0.8), 0.9);
      c.lineWidth = 1.2;
      c.beginPath();
      for (let q = 0; q < 4; q++) {
        const aa = -Math.PI / 2 + (q - 1.5) * 0.45;
        c.moveTo(nx, ny);
        c.lineTo(nx + Math.cos(aa) * 5, ny + Math.sin(aa) * 4);
      }
      c.stroke();
    }
  }
}
function willowCrown(
  c: Ctx,
  cx: number,
  cy: number,
  r: number,
  rand: Rand,
  pal: RGB[],
) {
  ellipse(c, cx, cy, r * 0.7, r * 0.5);
  c.fillStyle = css(pal[1]);
  c.fill();
  // Drooping strands, back ones dark, front ones lit.
  c.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const a = rand() * TAU,
      d = Math.sqrt(rand()) * r * 0.75;
    const sx = cx + Math.cos(a) * d,
      sy = cy + Math.sin(a) * d * 0.55 - r * 0.15;
    const len = r * (0.5 + rand() * 0.6);
    const b = clamp01(
      0.4 + Math.sin(a) * 0.25 - Math.cos(a) * 0.2 + (rand() - 0.5) * 0.3,
    );
    c.strokeStyle = css(ramp(pal, 0.2 + b * 0.8), 0.9);
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(sx, sy);
    const sway = (rand() - 0.3) * 10;
    c.quadraticCurveTo(sx + sway, sy + len * 0.5, sx + sway * 1.4, sy + len);
    c.stroke();
    for (let k = 0; k < 5; k++) {
      const t = (k + 1) / 6;
      ellipse(c, sx + sway * 1.4 * t, sy + len * t, 1.6, 3.2, sway * 0.03);
      c.fillStyle = css(ramp(pal, 0.3 + b * 0.7));
      c.fill();
    }
  }
}

// ───────────────────────────── lanterns ─────────────────────────────

/** A stone tōrō at ground (x, y), s its scale (1 ≈ 70 px tall). */
export function toro(c: Ctx, x: number, y: number, s: number, lights: Light[]) {
  const st = (t: number) => css(ramp(ROCK, t));
  // Base.
  ellipse(c, x, y, 14 * s, 14 * s * K);
  c.fillStyle = st(0.2);
  c.fill();
  c.fillStyle = st(0.35);
  c.fillRect(x - 14 * s, y - 8 * s, 28 * s, 8 * s);
  ellipse(c, x, y - 8 * s, 14 * s, 14 * s * K);
  c.fillStyle = st(0.55);
  c.fill();
  // Post.
  const pg = c.createLinearGradient(x - 5 * s, 0, x + 5 * s, 0);
  pg.addColorStop(0, st(0.62));
  pg.addColorStop(1, st(0.25));
  c.fillStyle = pg;
  c.fillRect(x - 5 * s, y - 34 * s, 10 * s, 26 * s);
  // Platform.
  c.fillStyle = st(0.4);
  c.fillRect(x - 12 * s, y - 38 * s, 24 * s, 5 * s);
  c.fillStyle = st(0.62);
  c.fillRect(x - 12 * s, y - 39 * s, 24 * s, 2 * s);
  // Firebox with a lit window.
  c.fillStyle = st(0.32);
  c.fillRect(x - 9 * s, y - 54 * s, 18 * s, 16 * s);
  const wg = c.createRadialGradient(x, y - 46 * s, 0.5, x, y - 46 * s, 7 * s);
  wg.addColorStop(0, "#fff0c0");
  wg.addColorStop(0.5, "#f2b45a");
  wg.addColorStop(1, "#7a4020");
  c.fillStyle = wg;
  c.fillRect(x - 5 * s, y - 51 * s, 10 * s, 10 * s);
  c.fillStyle = st(0.3);
  c.fillRect(x - 0.7 * s, y - 51 * s, 1.4 * s, 10 * s);
  // Roof with upturned corners.
  poly(c, [
    [x - 20 * s, y - 54 * s],
    [x - 23 * s, y - 58 * s],
    [x - 8 * s, y - 66 * s],
    [x + 8 * s, y - 66 * s],
    [x + 23 * s, y - 58 * s],
    [x + 20 * s, y - 54 * s],
  ]);
  const rg = c.createLinearGradient(x - 20 * s, 0, x + 20 * s, 0);
  rg.addColorStop(0, st(0.75));
  rg.addColorStop(0.5, st(0.5));
  rg.addColorStop(1, st(0.25));
  c.fillStyle = rg;
  c.fill();
  c.fillStyle = st(0.18);
  c.fillRect(x - 20 * s, y - 55 * s, 40 * s, 2 * s);
  // Finial.
  ellipse(c, x, y - 69 * s, 3.5 * s, 4 * s);
  c.fillStyle = st(0.6);
  c.fill();
  // Moss on the roof.
  ellipse(c, x - 8 * s, y - 60 * s, 4 * s, 1.6 * s);
  c.fillStyle = "rgba(66,100,80,0.7)";
  c.fill();
  lights.push({ x, y: y + 4, r: 80 * s, a: 0.2 });
  lights.push({ x, y: y - 46 * s, r: 0, a: 0.55 });
}
export function toroShadow(s: Ctx, x: number, y: number, sc: number) {
  s.lineCap = "round";
  s.lineWidth = 12 * sc;
  s.beginPath();
  s.moveTo(x, y);
  s.lineTo(x + SUN.x * 50 * sc, y + SUN.y * 50 * sc);
  s.stroke();
  ellipse(s, x + SUN.x * 60 * sc, y + SUN.y * 60 * sc, 20 * sc, 12 * sc);
  s.fill();
}

/** A wooden pole for the lantern strings: z tall. */
export function pole(c: Ctx, x: number, y: number, z: number) {
  const g = c.createLinearGradient(x - 3, 0, x + 3, 0);
  g.addColorStop(0, "#5a4458");
  g.addColorStop(1, "#22161e");
  c.fillStyle = g;
  c.fillRect(x - 3, y - z, 6, z);
  c.fillStyle = "#3a2a36";
  c.fillRect(x - 5, y - z - 3, 10, 4);
  ellipse(c, x, y, 6, 3);
  c.fillStyle = "rgba(4,4,12,0.4)";
  c.fill();
}

const PAPER: RGB[] = [
  [255, 190, 110],
  [255, 176, 96],
  [240, 170, 200],
  [200, 170, 250],
  [255, 214, 140],
];
/**
 * Strings of round paper lanterns between pole tops (ground points, z
 * high), sagging between them.
 */
export function lanternString(
  c: Ctx | null,
  poles: [number, number][],
  z: number,
  seed: number,
  lights: Light[],
  sh: ShadowFn[],
) {
  const rand = rng(seed);
  for (let k = 0; k < poles.length - 1; k++) {
    const [x0, y0] = poles[k],
      [x1, y1] = poles[k + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const sag = Math.min(40, len * 0.08);
    const at = (t: number): [number, number, number] => {
      const gx = x0 + (x1 - x0) * t,
        gy = y0 + (y1 - y0) * t;
      const h = z - sag * 4 * t * (1 - t);
      return [gx, gy, h];
    };
    if (c) {
      c.strokeStyle = "rgba(30,24,40,0.85)";
      c.lineWidth = 1.2;
      c.beginPath();
      for (let i = 0; i <= 24; i++) {
        const [gx, gy, h] = at(i / 24);
        if (i) c.lineTo(gx, gy - h);
        else c.moveTo(gx, gy - h);
      }
      c.stroke();
    }
    const n = Math.max(2, Math.round(len / 70));
    for (let i = 1; i < n; i++) {
      const t = (i + (rand() - 0.5) * 0.3) / n;
      const [gx, gy, h] = at(t);
      const col = PAPER[(rand() * PAPER.length) | 0];
      const r = 7 + rand() * 3;
      const ly = gy - h + 4 + r;
      const lh = h - 4 - r;
      if (c) {
        c.strokeStyle = "rgba(30,24,40,0.85)";
        c.beginPath();
        c.moveTo(gx, gy - h);
        c.lineTo(gx, ly - r);
        c.stroke();
        paperLantern(c, gx, ly, r, col);
        lights.push({ x: gx, y: ly, r: 0, a: 0.35, col });
        lights.push({ x: gx, y: gy + 6, r: 40, a: 0.1, col });
        continue;
      }
      sh.push((s) => {
        ellipse(s, gx + SUN.x * lh, gy + SUN.y * lh, r * 0.8, r * 0.6);
        s.fill();
      });
    }
  }
}
export function paperLantern(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  col: RGB,
) {
  const g = c.createRadialGradient(
    x - r * 0.2,
    y - r * 0.1,
    0.5,
    x,
    y,
    r * 1.1,
  );
  g.addColorStop(0, css(mix(col, [255, 250, 230], 0.6)));
  g.addColorStop(0.6, css(col));
  g.addColorStop(1, css(mix(col, [90, 40, 30], 0.5)));
  ellipse(c, x, y, r, r * 1.12);
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = css(mix(col, [80, 30, 20], 0.55), 0.6);
  c.lineWidth = 0.8;
  for (let k = -2; k <= 2; k++) {
    c.beginPath();
    c.ellipse(
      x,
      y + (k * r) / 3,
      r * Math.sqrt(1 - (k / 3) ** 2),
      r * 0.18,
      0,
      0,
      Math.PI,
    );
    c.stroke();
  }
  c.fillStyle = "#2a1a20";
  c.fillRect(x - r * 0.45, y - r * 1.15, r * 0.9, r * 0.25);
  c.fillRect(x - r * 0.45, y + r * 0.95, r * 0.9, r * 0.22);
  // Tassel.
  c.strokeStyle = css(col, 0.8);
  c.beginPath();
  c.moveTo(x, y + r * 1.15);
  c.lineTo(x, y + r * 1.7);
  c.stroke();
}

// ───────────────────────────── the pond & bridge ─────────────────────────────

export const POND = { x: -560, y: 470, rx: 300, ry: 195 };
export const BRIDGE = { x0: -290, x1: -830, y: 470, half: 26, arch: 48 };
/** The pond's radius scale at angle a (an organic outline, shared by water and rim). */
const pondK = (a: number) =>
  1 +
  (valueNoise(Math.cos(a) * 1.3 + 3, Math.sin(a) * 1.3 + 5, 17) - 0.5) * 0.34;
function pondShape() {
  const { x, y, rx, ry } = POND;
  const p = new Path2D();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * TAU,
      k = pondK(a);
    const px = x + Math.cos(a) * rx * k,
      py = y + Math.sin(a) * ry * k;
    i ? p.lineTo(px, py) : p.moveTo(px, py);
  }
  p.closePath();
  return p;
}

export function pondWater(c: Ctx, rand: Rand) {
  const { x, y, rx, ry } = POND;
  const shape = pondShape();
  // Water: deep at the middle, the night sky in it.
  c.save();
  c.clip(shape);
  const g = c.createRadialGradient(
    x - rx * 0.2,
    y - ry * 0.3,
    10,
    x,
    y,
    rx * 1.1,
  );
  g.addColorStop(0, "#2b3566");
  g.addColorStop(0.6, "#1a2148");
  g.addColorStop(1, "#0d1030");
  c.fillStyle = g;
  c.fillRect(x - rx - 20, y - ry - 20, rx * 2 + 40, ry * 2 + 40);
  // Reflected stars.
  for (let i = 0; i < 70; i++) {
    c.fillStyle = `rgba(220,220,255,${0.2 + rand() * 0.5})`;
    c.fillRect(x - rx + rand() * rx * 2, y - ry + rand() * ry * 2, 1.3, 1.3);
  }
  // The moon's reflection, broken by ripples.
  const mx = x + rx * 0.3,
    my = y + ry * 0.28;
  softBlob(c, mx, my, 60, 40, [200, 200, 255], 0.22);
  c.fillStyle = "rgba(232,230,255,0.7)";
  for (let k = 0; k < 9; k++) {
    const w = 26 - Math.abs(k - 4) * 5 + rand() * 6;
    c.fillRect(mx - w / 2 + (rand() - 0.5) * 6, my - 16 + k * 4, w, 1.6);
  }
  // Ripple rings.
  c.strokeStyle = "rgba(150,160,230,0.22)";
  c.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    const px = x + (rand() - 0.5) * rx * 1.4,
      py = y + (rand() - 0.5) * ry * 1.4;
    for (let k = 1; k <= 2; k++) {
      ellipse(c, px, py, 8 * k + rand() * 4, (8 * k + rand() * 4) * K);
      c.stroke();
    }
  }
  // The bank's shade on the far water.
  c.lineWidth = 26;
  c.strokeStyle = "rgba(4,4,18,0.45)";
  c.save();
  c.translate(6, 10);
  c.stroke(shape);
  c.restore();
  // The bridge's reflection: an arch mirrored into a full moon-gate.
  bridgeReflection(c);
  // Lily pads with lotus flowers.
  for (let i = 0; i < 26; i++) {
    const a = rand() * TAU,
      d = 0.25 + Math.sqrt(rand()) * 0.65;
    const px = x + Math.cos(a) * rx * d,
      py = y + Math.sin(a) * ry * d;
    if (Math.abs(py - BRIDGE.y) < 44 && px < BRIDGE.x0 && px > BRIDGE.x1)
      continue;
    lilyPad(c, px, py, 9 + rand() * 9, rand);
  }
  // Koi drifting under the surface: muted gold, cream and coral.
  const koi: [number, number, number, string][] = [
    [x - 120, y - 90, 0.4, "rgba(214,150,84,0.75)"],
    [x + 80, y + 110, 2.6, "rgba(232,214,190,0.7)"],
    [x + 150, y - 60, 3.6, "rgba(206,120,96,0.7)"],
    [x - 60, y + 90, 5.2, "rgba(214,170,96,0.7)"],
  ];
  for (const [kx, ky, a, col] of koi) {
    c.save();
    c.translate(kx, ky);
    c.rotate(a);
    ellipse(c, 2, 3, 11, 4);
    c.fillStyle = "rgba(4,6,20,0.35)";
    c.fill();
    c.beginPath();
    c.moveTo(-10, 0);
    c.quadraticCurveTo(-2, -5, 8, -1);
    c.quadraticCurveTo(10, 0, 8, 1);
    c.quadraticCurveTo(-2, 5, -10, 0);
    c.moveTo(-9, 0);
    c.lineTo(-15, -4);
    c.lineTo(-14, 0);
    c.lineTo(-15, 4);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.restore();
  }
  c.restore();
  // Wet bank: a dark lip, a muddy band beyond it.
  c.lineWidth = 10;
  c.strokeStyle = "rgba(30,26,46,0.7)";
  c.stroke(shape);
  c.lineWidth = 3;
  c.strokeStyle = "rgba(8,8,22,0.8)";
  c.stroke(shape);
  // Reeds and irises where the bank has no stones.
  for (let i = 0; i < 70; i++) {
    const a = rand() * TAU;
    if (valueNoise(a * 2.2, 1, 23) >= 0.32) continue;
    const k = pondK(a) * (0.98 + rand() * 0.08);
    const px = x + Math.cos(a) * rx * k,
      py = y + Math.sin(a) * ry * k;
    if (Math.abs(py - BRIDGE.y) < 46) continue;
    c.lineCap = "round";
    for (let q = 0; q < 5; q++) {
      const h = 16 + rand() * 18,
        lean = (rand() - 0.5) * 10;
      c.strokeStyle = rand() < 0.5 ? "#2c4a42" : "#3e6250";
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(px + (rand() - 0.5) * 8, py);
      c.quadraticCurveTo(px + lean * 0.3, py - h * 0.6, px + lean, py - h);
      c.stroke();
    }
    if (rand() < 0.45) {
      const fx = px + (rand() - 0.5) * 6,
        fy = py - 18 - rand() * 8;
      for (let q = 0; q < 3; q++) {
        const aa = (q / 3) * TAU - Math.PI / 2;
        ellipse(
          c,
          fx + Math.cos(aa) * 2.5,
          fy + Math.sin(aa) * 2,
          2.6,
          1.6,
          aa,
        );
        c.fillStyle = q ? "#8a76d6" : "#a892ea";
        c.fill();
      }
      ellipse(c, fx, fy, 1, 1);
      c.fillStyle = "#e8d070";
      c.fill();
    }
  }
}
/** The pond's rim stones: [x, y, r], back to front. */
export function pondRim(): [number, number, number][] {
  const { x, y, rx, ry } = POND;
  const rand = rng(905);
  const rim: [number, number, number][] = [];
  // Stones in clusters along the bank, with gaps where reeds grow.
  let a = 0;
  while (a < TAU) {
    const big = rand() < 0.18;
    const r = big ? 24 + rand() * 12 : 9 + rand() * 12;
    const k = pondK(a) * 1.02 + (rand() - 0.3) * 0.04;
    const px = x + Math.cos(a) * rx * k,
      py = y + Math.sin(a) * ry * k;
    const gap = valueNoise(a * 2.2, 1, 23) < 0.32;
    if (Math.abs(py - BRIDGE.y) > 46 && !gap) rim.push([px, py, r]);
    a +=
      (r * 1.5) / (rx * (0.75 + Math.abs(Math.sin(a)) * 0.0)) + rand() * 0.03;
  }
  return rim.sort((p, q) => p[1] - q[1]);
}
function lilyPad(c: Ctx, x: number, y: number, r: number, rand: Rand) {
  const a0 = rand() * TAU;
  ellipse(c, x + 1.5, y + 2, r, r * K);
  c.fillStyle = "rgba(4,6,20,0.5)";
  c.fill();
  c.beginPath();
  c.moveTo(x, y);
  c.ellipse(x, y, r, r * K, 0, a0 + 0.35, a0 + TAU - 0.05);
  c.closePath();
  const g = c.createLinearGradient(x - r, y - r * K, x + r, y + r * K);
  g.addColorStop(0, "#4f7a62");
  g.addColorStop(1, "#1e3a36");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(20,40,34,0.6)";
  c.lineWidth = 0.8;
  for (let k = 0; k < 5; k++) {
    const a = a0 + 0.5 + (k / 5) * (TAU - 0.6);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * K * 0.85);
    c.stroke();
  }
  if (rand() < 0.35) {
    const fx = x + (rand() - 0.5) * r * 0.6,
      fy = y - 2;
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU;
      ellipse(c, fx + Math.cos(a) * 3, fy + Math.sin(a) * 2 - 2, 3.4, 1.8, a);
      c.fillStyle = k % 2 ? "#e8b8d4" : "#f2d4e4";
      c.fill();
    }
    ellipse(c, fx, fy - 3, 2, 1.6);
    c.fillStyle = "#f0d070";
    c.fill();
  }
}

const archZ = (t: number) => BRIDGE.arch * Math.sin(Math.PI * t);
/** The arch's opening at t (0 at the abutments), in px above the water. */
const archOpen = (t: number) =>
  t > 0.14 && t < 0.86
    ? Math.sin((Math.PI * (t - 0.14)) / 0.72) * (BRIDGE.arch - 16)
    : 0;
function bridgeReflection(c: Ctx) {
  const { x0, x1, y, half } = BRIDGE;
  const yb = y + half;
  // The arch's dark opening mirrored in the water: a full moon-gate.
  c.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const px = x0 + (x1 - x0) * t;
    i ? c.lineTo(px, yb + archOpen(t) * 1.1) : c.moveTo(px, yb);
  }
  c.closePath();
  c.fillStyle = "rgba(4,4,18,0.5)";
  c.fill();
  // The face's reflection, a soft band below it.
  c.fillStyle = "rgba(90,86,130,0.18)";
  c.fillRect(x1 + 20, yb, x0 - x1 - 40, 4);
}
export function bridgeShadow(s: Ctx) {
  const { x0, x1, y, half } = BRIDGE;
  s.beginPath();
  for (let i = 0; i <= 20; i++) {
    const t = i / 20,
      px = x0 + (x1 - x0) * t,
      z = archZ(t) + 10;
    if (i) s.lineTo(px + SUN.x * z, y - half + SUN.y * z);
    else s.moveTo(px + SUN.x * z, y - half + SUN.y * z);
  }
  for (let i = 20; i >= 0; i--) {
    const t = i / 20,
      px = x0 + (x1 - x0) * t,
      z = archZ(t) + 10;
    s.lineTo(px + SUN.x * z, y + half + SUN.y * z);
  }
  s.closePath();
  s.fill();
}
/** The arched stone bridge over the pond: deck slabs, a south face with its arch, parapets. */
export function bridge(c: Ctx) {
  const { x0, x1, y, half } = BRIDGE;
  const N = 48;
  const P = (t: number, dy: number, dz = 0): [number, number] => [
    x0 + (x1 - x0) * t,
    y + dy - archZ(t) - dz,
  ];
  const X = (t: number) => x0 + (x1 - x0) * t;
  // Shade under the arch, on the water.
  c.beginPath();
  for (let i = 0; i <= N; i++) c.lineTo(X(i / N), y + half - archOpen(i / N));
  c.lineTo(x1, y + half);
  c.lineTo(x0, y + half);
  c.closePath();
  c.fillStyle = "rgba(4,4,16,0.6)";
  c.fill();
  // South face: deck edge down to the water, the arch cut out of it.
  c.beginPath();
  for (let i = 0; i <= N; i++) c.lineTo(...P(i / N, half));
  for (let i = N; i >= 0; i--) c.lineTo(X(i / N), y + half - archOpen(i / N));
  c.closePath();
  const fg = c.createLinearGradient(x1, 0, x0, 0);
  fg.addColorStop(0, css(ramp(ROCK, 0.36)));
  fg.addColorStop(1, css(ramp(ROCK, 0.2)));
  c.fillStyle = fg;
  c.fill();
  // Coursed stones on the face and voussoirs round the arch.
  c.save();
  c.clip();
  c.strokeStyle = css(ROCK[0], 0.55);
  c.lineWidth = 1;
  for (let i = 0; i < N; i += 2) {
    const t = i / N,
      px = X(t);
    const top = P(t, half)[1],
      bot = y + half - archOpen(t);
    c.beginPath();
    if (archOpen(t) > 0) {
      c.moveTo(px, bot);
      c.lineTo(px, bot - 7);
    } else {
      c.moveTo(px, top);
      c.lineTo(px, bot);
    }
    c.stroke();
  }
  c.beginPath();
  for (let i = 0; i <= N; i++)
    c.lineTo(X(i / N), y + half - archOpen(i / N) - 7);
  c.stroke();
  c.restore();
  // Deck: slabs across, the half that faces the moon (west) lit.
  for (let i = 0; i < N; i++) {
    const ta = i / N,
      tb = (i + 1) / N;
    poly(c, [P(ta, -half), P(tb, -half + 0.3), P(tb, half + 0.3), P(ta, half)]);
    const slope = archZ(tb) - archZ(ta);
    c.fillStyle = css(ramp(ROCK, 0.48 - slope * 0.1));
    c.fill();
    if (i % 4 === 0) {
      c.strokeStyle = css(ROCK[1], 0.3);
      c.beginPath();
      c.moveTo(...P(ta, -half + 3));
      c.lineTo(...P(ta, half - 3));
      c.stroke();
    }
  }
  // Parapets: low solid stone rails, a lit coping, capped posts at the ends and crown.
  for (const side of [-half, half]) {
    const railZ = 11,
      inset = side < 0 ? 3 : -3;
    c.beginPath();
    for (let i = 0; i <= N; i++) c.lineTo(...P(i / N, side + inset, railZ));
    for (let i = N; i >= 0; i--) c.lineTo(...P(i / N, side + inset, 0));
    c.closePath();
    c.fillStyle = css(ramp(ROCK, side < 0 ? 0.3 : 0.24));
    c.fill();
    c.beginPath();
    for (let i = 0; i <= N; i++)
      c.lineTo(...P(i / N, side + inset - 2, railZ + 2));
    for (let i = N; i >= 0; i--) c.lineTo(...P(i / N, side + inset + 2, railZ));
    c.closePath();
    c.fillStyle = css(ramp(ROCK, 0.62));
    c.fill();
    for (const t of [0, 0.5, 1]) {
      const [px, py] = P(t, side + inset);
      c.fillStyle = css(ramp(ROCK, 0.3));
      c.fillRect(px - 4, py - railZ - 6, 8, railZ + 6);
      ellipse(c, px, py - railZ - 9, 5, 5.5);
      c.fillStyle = css(ramp(ROCK, 0.66));
      c.fill();
      ellipse(c, px - 1.5, py - railZ - 10.5, 1.8, 1.8);
      c.fillStyle = css(ROCK[5], 0.6);
      c.fill();
    }
  }
}

// ───────────────────────────── the teahouse ─────────────────────────────

export const TEA = {
  x0: 1900,
  x1: 2320,
  y0: 250,
  y1: 580,
  z: 90,
  over: 34,
  ridge: 120,
};
export function teahouseShadow(s: Ctx) {
  const { x0, x1, y0, y1, z, over, ridge } = TEA;
  const foot: [number, number][] = [
    [x0 - over, y0 - over],
    [x1 + over, y0 - over],
    [x1 + over, y1 + over],
    [x0 - over, y1 + over],
  ];
  const hz = z + ridge * 0.6;
  poly(
    s,
    hull([
      ...foot.map(([a, b]) => [a + SUN.x * z * 0.4, b] as [number, number]),
      ...foot.map(
        ([a, b]) => [a + SUN.x * hz, b + SUN.y * hz] as [number, number],
      ),
    ]),
  );
  s.fill();
}
export function teahouse(c: Ctx, rand: Rand, lights: Light[]) {
  const { x0, x1, y0, y1, z, over, ridge } = TEA;
  // Veranda (engawa): a low deck before the front.
  const vy0 = y1,
    vy1 = y1 + 46,
    vz = 10;
  c.fillStyle = "#2a1c26";
  c.fillRect(x0 + 10, vy1 - vz, x1 - x0 - 20, vz);
  for (let y = vy0 - vz; y < vy1 - vz; y += 7) {
    c.fillStyle = css(mix(hex("#5a4048"), hex("#3e2c36"), rand()));
    c.fillRect(x0 + 10, y, x1 - x0 - 20, 6);
  }
  // Steps down to the path.
  const sx = (x0 + x1) / 2;
  for (let k = 0; k < 2; k++) {
    c.fillStyle = css(ramp(ROCK, 0.45 - k * 0.08));
    c.fillRect(sx - 40 + k * 4, vy1 - vz + 4 + k * 8, 80 - k * 8, 8);
  }
  // Front wall: posts and glowing shoji under the eaves.
  const fy = y1,
    top = y1 - z;
  c.fillStyle = "#1c1420";
  c.fillRect(x0, top, x1 - x0, z);
  const bays = 6;
  const bw = (x1 - x0) / bays;
  for (let i = 0; i < bays; i++) {
    const bx = x0 + i * bw;
    const g = c.createLinearGradient(0, top, 0, fy);
    g.addColorStop(0, "#f3c47c");
    g.addColorStop(1, "#d98a48");
    c.fillStyle = g;
    c.fillRect(bx + 4, top + 8, bw - 8, z - 22);
    c.strokeStyle = "rgba(70,36,24,0.7)";
    c.lineWidth = 1;
    for (let k = 1; k < 4; k++) {
      c.beginPath();
      c.moveTo(bx + 4 + ((bw - 8) * k) / 4, top + 8);
      c.lineTo(bx + 4 + ((bw - 8) * k) / 4, fy - 14);
      c.stroke();
    }
    for (let yy = top + 18; yy < fy - 14; yy += 12) {
      c.beginPath();
      c.moveTo(bx + 4, yy);
      c.lineTo(bx + bw - 4, yy);
      c.stroke();
    }
    // A shadow on the paper: someone's cat inside, in one bay.
    if (i === 4) {
      ellipse(c, bx + bw * 0.5, fy - 26, 10, 8);
      c.fillStyle = "rgba(70,34,30,0.55)";
      c.fill();
      ellipse(c, bx + bw * 0.5 - 4, fy - 38, 6, 5.5);
      c.fill();
      poly(c, [
        [bx + bw * 0.5 - 9, fy - 41],
        [bx + bw * 0.5 - 8, fy - 48],
        [bx + bw * 0.5 - 5, fy - 42],
      ]);
      c.fill();
      poly(c, [
        [bx + bw * 0.5 - 1, fy - 41],
        [bx + bw * 0.5, fy - 48],
        [bx + bw * 0.5 + 2, fy - 42],
      ]);
      c.fill();
    }
    lights.push({ x: bx + bw / 2, y: fy + 30, r: 90, a: 0.12 });
    lights.push({ x: bx + bw / 2, y: top + z * 0.45, r: 0, a: 0.28 });
  }
  c.fillStyle = "#2c1e28";
  for (let i = 0; i <= bays; i++) c.fillRect(x0 + i * bw - 3, top, 6, z);
  c.fillRect(x0, fy - 14, x1 - x0, 5);
  // Roof (hip-and-gable): eave rectangle raised z, ridge raised more.
  const E = { l: x0 - over, r: x1 + over, b: y0 - over - z, f: y1 + over - z };
  const ry = (y0 + y1) / 2 - z - ridge,
    rl = x0 + 110,
    rr = x1 - 110;
  const front: [number, number][] = [
    [E.l, E.f],
    [E.r, E.f],
    [rr, ry],
    [rl, ry],
  ];
  const back: [number, number][] = [
    [E.l, E.b],
    [E.r, E.b],
    [rr, ry],
    [rl, ry],
  ];
  const left: [number, number][] = [
    [E.l, E.b],
    [rl, ry],
    [E.l, E.f],
  ];
  const right: [number, number][] = [
    [E.r, E.b],
    [rr, ry],
    [E.r, E.f],
  ];
  const ROOF: RGB[] = [
    hex("#10142a"),
    hex("#1a2140"),
    hex("#263056"),
    hex("#36426c"),
    hex("#4c5a86"),
    hex("#6c7aa4"),
  ];
  const tile = (
    pts: [number, number][],
    t: number,
    lines: (c: Ctx) => void,
  ) => {
    poly(c, pts);
    c.fillStyle = css(ramp(ROOF, t));
    c.fill();
    c.save();
    poly(c, pts);
    c.clip();
    lines(c);
    c.restore();
  };
  /** Tile rows from an eave edge (a0→a1) up to the ridge (b0→b1), with courses across. */
  const rows = (
    a0: [number, number],
    a1: [number, number],
    b0: [number, number],
    b1: [number, number],
    t: number,
  ) => {
    const len = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
    const n = Math.max(3, Math.round(len / 15));
    for (let k = 0; k <= n; k++) {
      const f = k / n;
      const ex = a0[0] + (a1[0] - a0[0]) * f,
        ey = a0[1] + (a1[1] - a0[1]) * f;
      const rx = b0[0] + (b1[0] - b0[0]) * f,
        ry2 = b0[1] + (b1[1] - b0[1]) * f;
      c.strokeStyle = css(ramp(ROOF, t - 0.3), 0.85);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(ex, ey);
      c.lineTo(rx, ry2);
      c.stroke();
      c.strokeStyle = css(ramp(ROOF, t + 0.25), 0.6);
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(ex - 4, ey);
      c.lineTo(rx - 2, ry2);
      c.stroke();
    }
    // Courses: lines parallel to the eave, stepping up to the ridge.
    for (let q = 1; q < 14; q++) {
      const g = q / 14;
      c.strokeStyle = css(ramp(ROOF, t - 0.2), 0.45);
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(a0[0] + (b0[0] - a0[0]) * g, a0[1] + (b0[1] - a0[1]) * g);
      c.lineTo(a1[0] + (b1[0] - a1[0]) * g, a1[1] + (b1[1] - a1[1]) * g);
      c.stroke();
    }
  };
  tile(back, 0.62, () =>
    rows([E.l, E.b], [E.r, E.b], [rl, ry], [rr, ry], 0.62),
  );
  tile(left, 0.74, () =>
    rows([E.l, E.b], [E.l, E.f], [rl, ry], [rl, ry], 0.74),
  );
  tile(right, 0.2, () => rows([E.r, E.b], [E.r, E.f], [rr, ry], [rr, ry], 0.2));
  tile(front, 0.42, (c) => {
    rows([E.l, E.f], [E.r, E.f], [rl, ry], [rr, ry], 0.42);
    // Moonlight down the slope toward the left, shade to the right.
    const g = c.createLinearGradient(E.l, 0, E.r, 0);
    g.addColorStop(0, "rgba(180,180,240,0.12)");
    g.addColorStop(1, "rgba(6,4,20,0.3)");
    c.fillStyle = g;
    c.fillRect(E.l, ry, E.r - E.l, E.f - ry);
    // Moss and fallen petals on the tiles.
    for (let i = 0; i < 40; i++) {
      ellipse(
        c,
        E.l + rand() * (E.r - E.l),
        ry + rand() * (E.f - ry),
        2 + rand() * 3,
        1.2 + rand(),
      );
      c.fillStyle =
        rand() < 0.6 ? "rgba(70,100,84,0.5)" : "rgba(230,190,214,0.7)";
      c.fill();
    }
  });
  // Hip ridges.
  c.lineCap = "round";
  for (const [a, b] of [
    [
      [E.l, E.b],
      [rl, ry],
    ],
    [
      [E.l, E.f],
      [rl, ry],
    ],
    [
      [E.r, E.b],
      [rr, ry],
    ],
    [
      [E.r, E.f],
      [rr, ry],
    ],
  ] as [number, number][][]) {
    c.strokeStyle = css(ROCK[1]);
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.stroke();
    c.strokeStyle = css(ROCK[4], 0.55);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(a[0] - 1, a[1] - 2);
    c.lineTo(b[0] - 1, b[1] - 2);
    c.stroke();
  }
  // Main ridge with its end tiles.
  c.strokeStyle = css(ROCK[1]);
  c.lineWidth = 11;
  c.beginPath();
  c.moveTo(rl - 6, ry);
  c.lineTo(rr + 6, ry);
  c.stroke();
  c.strokeStyle = css(ROCK[4], 0.6);
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(rl - 4, ry - 4);
  c.lineTo(rr + 4, ry - 4);
  c.stroke();
  for (const ex of [rl - 10, rr + 10]) {
    poly(c, [
      [ex - 8, ry + 6],
      [ex - 10, ry - 12],
      [ex, ry - 18],
      [ex + 10, ry - 12],
      [ex + 8, ry + 6],
    ]);
    c.fillStyle = css(ROCK[2]);
    c.fill();
    c.strokeStyle = css(ROCK[4], 0.5);
    c.lineWidth = 1;
    c.stroke();
  }
  // Eave: the fascia under the front edge, round tile ends, upturned corners.
  c.fillStyle = "#16101c";
  c.fillRect(E.l, E.f, E.r - E.l, 6);
  for (let x = E.l + 5; x < E.r - 2; x += 10) {
    ellipse(c, x, E.f + 1, 4, 3.4);
    c.fillStyle = css(ramp(ROCK, 0.42));
    c.fill();
  }
  for (const [cx, dir] of [
    [E.l, -1],
    [E.r, 1],
  ] as const) {
    c.beginPath();
    c.moveTo(cx - dir * 30, E.f + 2);
    c.quadraticCurveTo(cx, E.f + 4, cx + dir * 12, E.f - 14);
    c.lineTo(cx + dir * 6, E.f - 16);
    c.quadraticCurveTo(cx - dir * 4, E.f - 4, cx - dir * 30, E.f - 4);
    c.closePath();
    c.fillStyle = css(ROCK[2]);
    c.fill();
  }
  // A black cat asleep on the ridge (the teahouse's, not Inkpurr).
  const kx = rr - 40,
    ky = ry - 6;
  ellipse(c, kx, ky, 11, 6);
  c.fillStyle = "#0c0a14";
  c.fill();
  ellipse(c, kx - 10, ky - 3, 5.5, 4.5);
  c.fill();
  poly(c, [
    [kx - 14, ky - 5],
    [kx - 13, ky - 11],
    [kx - 10, ky - 7],
  ]);
  c.fill();
  poly(c, [
    [kx - 9, ky - 7],
    [kx - 6, ky - 11],
    [kx - 6, ky - 5],
  ]);
  c.fill();
  c.strokeStyle = "#0c0a14";
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(kx + 10, ky + 1);
  c.quadraticCurveTo(kx + 20, ky + 6, kx + 14, ky + 9);
  c.stroke();
  // Paper lanterns hanging at the eave's front corners.
  for (const lx of [E.l + 22, E.r - 22]) {
    c.strokeStyle = "rgba(30,24,40,0.85)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(lx, E.f + 4);
    c.lineTo(lx, E.f + 14);
    c.stroke();
    paperLantern(c, lx, E.f + 26, 10, [255, 184, 100]);
    lights.push({ x: lx, y: E.f + 26, r: 0, a: 0.4 });
    lights.push({ x: lx, y: y1 + over + 20, r: 70, a: 0.12 });
  }
}

/** A clump of bamboo culms at ground (x, y). */
export function bamboo(
  c: Ctx | null,
  x: number,
  y: number,
  n: number,
  seed: number,
  sh: ShadowFn[],
) {
  const rand = rng(seed);
  const culms: [number, number, number][] = [];
  for (let i = 0; i < n; i++)
    culms.push([
      x + (rand() - 0.5) * 70,
      y + (rand() - 0.5) * 40,
      140 + rand() * 80,
    ]);
  culms.sort((a, b) => a[1] - b[1]);
  if (!c) {
    for (const [cx, cy, h] of culms)
      sh.push((s) => {
        s.lineWidth = 6;
        s.beginPath();
        s.moveTo(cx, cy);
        s.lineTo(cx + SUN.x * h, cy + SUN.y * h);
        s.stroke();
      });
    return;
  }
  const greens = ["#1c3632", "#284a40", "#36604e", "#152a28"];
  for (const [cx, cy, h] of culms) {
    const lean = (rand() - 0.5) * 20;
    const g = c.createLinearGradient(cx - 3, 0, cx + 3, 0);
    g.addColorStop(0, "#5a8270");
    g.addColorStop(1, "#1e3a34");
    c.strokeStyle = g;
    c.lineWidth = 5;
    c.lineCap = "butt";
    c.beginPath();
    c.moveTo(cx, cy);
    c.quadraticCurveTo(cx + lean * 0.3, cy - h * 0.5, cx + lean, cy - h);
    c.stroke();
    // Nodes.
    c.strokeStyle = "rgba(14,24,22,0.8)";
    c.lineWidth = 1.2;
    for (let k = 1; k < 7; k++) {
      const t = k / 7;
      const nx = cx + lean * t * t * 0.9 + lean * 0.1 * t,
        ny = cy - h * t;
      c.beginPath();
      c.moveTo(nx - 3, ny);
      c.lineTo(nx + 3, ny);
      c.stroke();
    }
    // Leaf sprays near the top.
    for (let k = 0; k < 14; k++) {
      const t = 0.55 + rand() * 0.45;
      leaf(
        c,
        cx + lean * t,
        cy - h * t,
        (rand() < 0.5 ? Math.PI : 0) + (rand() - 0.5) * 1.2,
        12 + rand() * 6,
        2.5,
        greens[(rand() * 4) | 0],
        undefined,
        0.25,
      );
    }
  }
}

/** Fireflies: tiny warm-green sparks over the garden, each with a halo. */
export function fireflies(c: Ctx, pts: [number, number][]) {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const [x, y] of pts) {
    softBlob(c, x, y, 12, 12, [170, 230, 110], 0.22);
    softBlob(c, x, y, 3, 3, [240, 255, 190], 0.9);
  }
  c.restore();
}

// ───────────────────────────── shrubs & ferns ─────────────────────────────

const AZALEA: RGB[] = [
  hex("#9a72c4"),
  hex("#c08cc8"),
  hex("#d8a6d0"),
  hex("#8a8ad8"),
];
/** A low mounded shrub at ground (x, y), r across; some flower in moon colours. */
export function shrub(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  rand: Rand,
  bloom: boolean,
) {
  const h = r * 0.7;
  const cy = y - h * 0.55;
  const p = jitterBlob(x, cy, r, r * 0.72, rand, 12, 0.14);
  c.fillStyle = css(HEDGE[1]);
  c.fill(p);
  c.save();
  c.clip(p);
  foliage(
    c,
    x - r,
    cy - r,
    r * 2,
    r * 1.6,
    r * r * 0.3,
    rand,
    HEDGE,
    (px, py) =>
      0.66 - (Math.hypot(px - (x - r * 0.4), py - (cy - r * 0.5)) / r) * 0.5,
    Math.max(3, r * 0.13),
  );
  c.restore();
  const cg = c.createLinearGradient(0, y - 4, 0, y + 6);
  cg.addColorStop(0, "rgba(4,4,14,0.5)");
  cg.addColorStop(1, "rgba(4,4,14,0)");
  c.fillStyle = cg;
  c.fillRect(x - r, y - 4, r * 2, 10);
  if (bloom) {
    const col = AZALEA[(rand() * AZALEA.length) | 0];
    for (let k = 0; k < r * 0.9; k++) {
      const a = rand() * TAU,
        d = Math.sqrt(rand()) * r * 0.85;
      const fx = x + Math.cos(a) * d,
        fy = cy + Math.sin(a) * d * 0.68;
      ellipse(c, fx, fy, 2.2, 1.8);
      c.fillStyle = css(
        mix(col, [250, 240, 255], (0.5 - Math.sin(a) * 0.5) * 0.3),
        0.9,
      );
      c.fill();
    }
  }
}
export function shrubShadow(s: Ctx, x: number, y: number, r: number) {
  ellipse(s, x + SUN.x * r * 0.5, y - r * 0.15, r * 1.05, r * 0.55);
  s.fill();
}
/** A fern: fronds splayed from a crown, lying low. */
export function fern(c: Ctx, x: number, y: number, s: number, rand: Rand) {
  const n = 6 + ((rand() * 4) | 0);
  for (let k = 0; k < n; k++) {
    const a = Math.PI + (k / (n - 1)) * Math.PI + (rand() - 0.5) * 0.3;
    const len = s * (0.7 + rand() * 0.4);
    const ex = x + Math.cos(a) * len,
      ey = y + Math.sin(a) * len * 0.55;
    const b = clamp01(0.5 - Math.cos(a) * 0.3);
    c.strokeStyle = css(ramp(HEDGE, 0.25 + b * 0.5));
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo((x + ex) / 2, (y + ey) / 2 - s * 0.2, ex, ey);
    c.stroke();
    for (let q = 1; q < 7; q++) {
      const t = q / 7;
      const px = x + (ex - x) * t,
        py = y + (ey - y) * t - s * 0.2 * 4 * t * (1 - t);
      const w = s * 0.16 * (1 - t * 0.7);
      for (const sd of [-1, 1])
        leaf(
          c,
          px,
          py,
          a + sd * 1.2,
          w,
          w * 0.35,
          css(ramp(HEDGE, 0.3 + b * 0.5)),
        );
    }
  }
}
