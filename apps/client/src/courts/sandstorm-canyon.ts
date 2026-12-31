import type { CourtLayout, Hazard } from "@arena/shared";
import type { CourtArt, Draw, Prepare } from "./types";
import { courtDrifts, type DriftLook } from "./edge-drifts";
import {
  type Ctx,
  type Rect,
  type RGB,
  type Texels,
  W,
  H,
  K,
  SUN,
  WALL_FOOT,
  rng,
  valueNoise,
  hex,
  mix,
  css,
  ramp,
  lerp,
  ellipse,
  poly,
  hull,
  shadowLayer,
  blob,
  texture,
  texelStages,
  drawTexels,
  finish,
  clamp01,
} from "./kit";

/**
 * Sandstorm Canyon: the floor of a red-rock canyon on a hot, hazy
 * afternoon. The ground is warm tan sand, kept mid-toned so every fighter
 * reads: wind ripples, patches of cracked hardpan, worn paths between the
 * start areas, pebbles, dry scrub, small cacti and a bleached skull or two.
 * The two sand bands (the wind hazards, drawn exactly on their rects) are
 * strips of loose, paler drift sand whose ripples run across the wind, with
 * drift tongues and sand tails behind the pebbles pointing the way each one
 * blows. The cover is red sandstone: tall hoodoos with cap rocks and banded
 * strata, and squat boulders. Behind, a low canyon ledge under a sandy
 * shelf with saguaros and an old sign, then towering canyon walls, mesas and
 * a hot sky; in front and all round, the canyon floor, rocks and cacti.
 *
 * Everything round the court (stands, beyond, apron, surround) is painted in
 * world coordinates by shared functions, so the strips meet without seams.
 */

// ── palette ──
/** Canyon sand, shade to lit: the floor sits in the middle (mid-toned, never glaring). */
const SAND: RGB[] = [
  "#6f4b36",
  "#8b6348",
  "#a57c5b",
  "#b98f6b",
  "#c9a17b",
  "#d7b48e",
  "#e5caa6",
].map(hex);
/** Loose drift sand (the wind bands): paler and finer. */
const DRIFT: RGB[] = [
  "#ad8a68",
  "#c6a582",
  "#d8bd99",
  "#e5d0ae",
  "#f0e1c4",
].map(hex);
const HARDPAN: RGB[] = ["#a07a62", "#bb967a", "#cca98c", "#dcbfa2"].map(hex);
const TROD: RGB = hex("#a88468");
/** Red sandstone, shade to lit. */
const ROCK: RGB[] = [
  "#3a1910",
  "#5b2718",
  "#7c3920",
  "#9b4a2b",
  "#b65f38",
  "#cb7b4f",
  "#dfa176",
  "#efc7a0",
].map(hex);
const STRATA: RGB[] = [
  "#b5563a",
  "#c46a42",
  "#a2462c",
  "#d08558",
  "#8e3c27",
  "#bd5f3a",
  "#9c4b33",
].map(hex);
const CREAMY: RGB[] = ["#d8a77a", "#cf9466", "#ddb68c"].map(hex);
const CACTUS: RGB[] = [
  "#1f3320",
  "#2c4729",
  "#3b5c33",
  "#4f753f",
  "#698f4d",
  "#8fae67",
].map(hex);
const SHRUB = ["#6b5638", "#7f6a46", "#5a4630", "#93805a"];
const LEAF = ["#7c8048", "#8e9257", "#6a6f3c", "#a3a266"];
const STRAW = ["#c9a865", "#b08f4f", "#d9bf80", "#9c7f45"];
const WOOD: RGB[] = ["#3b2a1e", "#5a4230", "#7a604a", "#9a8268", "#b9a58a"].map(
  hex,
);
/** Dust in the air (hot afternoon haze). */
const HAZE: RGB = hex("#efcda6");
const SHADE_TINT = "66,28,16";
/** Toward the light, in the picture's plane (the sun is up and to the left). */
const LX = -0.82,
  LY = -0.57;

type P = [number, number];
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** A hash of integers to 0..1. */
function hash(a: number, b: number, s: number) {
  let h = (a * 374761393 + b * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function path(c: Ctx, pts: readonly P[]) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
}
const lighten = (c: RGB, t: number) => mix(c, [255, 230, 194], t);
const darken = (c: RGB, t: number) => mix(c, [44, 16, 10], t);
const shadeRGB = (c: RGB, lit: number) =>
  lit >= 0 ? lighten(c, Math.min(0.8, lit)) : darken(c, Math.min(0.85, -lit));
function segD(
  x: number,
  y: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
) {
  const vx = bx - ax,
    vy = by - ay;
  const t = clamp01(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy));
  const ex = x - ax - vx * t,
    ey = y - ay - vy * t;
  return Math.sqrt(ex * ex + ey * ey);
}
/** How a face whose outward direction is (dx, dy) catches the light (-1..1). */
const faceLight = (dx: number, dy: number) => {
  const l = Math.hypot(dx, dy) || 1;
  return (dx / l) * LX + (dy / l) * LY;
};
/** A skyline worked out once per world px (from -840 to 2460) and read back smoothly. */
function skyline(f: (x: number) => number) {
  const X0 = -840,
    n = 3300;
  const a = new Float32Array(n);
  for (let i = 0; i < n; i++) a[i] = f(X0 + i);
  return (x: number) => {
    const u = x - X0;
    const i = Math.max(0, Math.min(n - 2, Math.floor(u)));
    return a[i] + (a[i + 1] - a[i]) * (u - i);
  };
}

// ───────────────────────────── small things ─────────────────────────────

/** A pebble about s px across, lit from the upper left, with its shadow. */
const PEB: RGB[] = [
  "#a88a6c",
  "#c7ab8a",
  "#6b5546",
  "#8a7262",
  "#e1c8a4",
  "#cdb08a",
].map(hex);
function pebble(c: Ctx, x: number, y: number, s: number, seed: number) {
  const r = rng(seed);
  const k = r();
  const base: RGB =
    k < 0.4
      ? ramp(ROCK, 0.42 + r() * 0.25)
      : k < 0.65
        ? mix(PEB[0], PEB[1], r())
        : k < 0.85
          ? mix(PEB[2], PEB[3], r())
          : mix(PEB[4], PEB[5], r());
  blob(c, x + s * 0.55, y + s * 0.2, s * 1.25, s * 0.45, [70, 34, 18], 0.32);
  const n = 7,
    rx = s * (0.8 + r() * 0.35),
    ry = s * (0.55 + r() * 0.2),
    cy = y - ry * 0.55;
  const pts: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.3;
    const kk = 0.82 + r() * 0.25;
    pts.push([x + Math.cos(a) * rx * kk, cy + Math.sin(a) * ry * kk]);
  }
  poly(c, pts);
  const g = c.createLinearGradient(x - rx, cy - ry, x + rx * 0.6, cy + ry);
  g.addColorStop(0, css(lighten(base, 0.35)));
  g.addColorStop(0.5, css(base));
  g.addColorStop(1, css(darken(base, 0.45)));
  c.fillStyle = g;
  c.fill();
  if (s > 1.6) {
    c.strokeStyle = "rgba(50,22,12,0.5)";
    c.lineWidth = Math.max(0.35, s * 0.1);
    c.stroke();
    ellipse(c, x - rx * 0.3, cy - ry * 0.35, rx * 0.35, ry * 0.22);
    c.fillStyle = "rgba(255,240,215,0.35)";
    c.fill();
  }
}

/** A faceted rock of red sandstone (or the palette given), its foot on y. */
function stone(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  pal: RGB[] = ROCK,
) {
  const r = rng(seed);
  const n = 7,
    hw = w / 2;
  const pts: P[] = [[x - hw * 0.92, y]];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const kk = 0.84 + r() * 0.24;
    pts.push([
      x + Math.cos(a) * hw * kk,
      y - h * 0.1 + Math.sin(a) * h * 0.9 * kk,
    ]);
  }
  pts.push([x + hw * 0.92, y]);
  const C: P = [x + hw * (0.08 + r() * 0.12), y - h * (0.4 + r() * 0.08)];
  const inner: P[] = pts.map(([px, py], i) =>
    i === 0 || i === pts.length - 1
      ? [px, py]
      : [
          C[0] + (px - C[0]) * (0.42 + r() * 0.1),
          C[1] + (py - C[1]) * (0.42 + r() * 0.1) + 0.5,
        ],
  );
  blob(
    c,
    x + hw * 0.5,
    y,
    hw * 1.3,
    Math.max(1.5, h * 0.18),
    [70, 30, 16],
    0.3,
  );
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i],
      b = pts[i + 1],
      ia = inner[i],
      ib = inner[i + 1];
    const lit = faceLight((a[0] + b[0]) / 2 - C[0], (a[1] + b[1]) / 2 - C[1]);
    poly(c, [a, b, ib, ia]);
    c.fillStyle = css(ramp(pal, 0.48 + lit * 0.3 + (r() - 0.5) * 0.06));
    c.fill();
    c.strokeStyle = c.fillStyle;
    c.lineWidth = 0.4;
    c.stroke();
  }
  poly(c, inner);
  const g = c.createLinearGradient(x - hw * 0.4, y - h, x + hw * 0.4, y);
  g.addColorStop(0, css(ramp(pal, 0.6)));
  g.addColorStop(1, css(ramp(pal, 0.34)));
  c.fillStyle = g;
  c.fill();
  // A strata line or two across it.
  if (w > 6) {
    c.save();
    poly(c, pts);
    c.clip();
    c.strokeStyle = "rgba(240,190,140,0.3)";
    c.lineWidth = 0.6;
    for (let q = 0; q < 2; q++) {
      const yy = y - h * (0.25 + q * 0.3 + r() * 0.1);
      c.beginPath();
      c.moveTo(x - hw, yy);
      c.quadraticCurveTo(x, yy + h * 0.12, x + hw, yy - 0.5);
      c.stroke();
    }
    c.restore();
  }
  c.strokeStyle = "rgba(255,226,190,0.45)";
  c.lineWidth = 0.7;
  path(c, pts.slice(1, Math.ceil(pts.length / 2)));
  c.stroke();
  poly(c, pts);
  c.strokeStyle = "rgba(40,14,8,0.7)";
  c.lineWidth = Math.max(0.5, w * 0.04);
  c.lineJoin = "round";
  c.stroke();
}

/** Loose sand banked along a foot: its front ends on y. */
function drift(
  c: Ctx,
  r: () => number,
  x0: number,
  x1: number,
  y: number,
  h: number,
) {
  const n = 8;
  const top: P[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const arch = Math.pow(Math.sin(u * Math.PI), 0.65);
    const lump = i === 0 || i === n ? 0 : 0.8 + r() * 0.4;
    top.push([lerp(x0, x1, u), y - h * arch * lump]);
  }
  const shape = new Path2D();
  shape.moveTo(x0 - 3, y + 1);
  shape.lineTo(top[0][0], top[0][1]);
  for (let i = 1; i <= n; i++) {
    const [ax, ay] = top[i - 1],
      [bx, by] = top[i];
    shape.quadraticCurveTo((ax + bx) / 2, Math.min(ay, by) - h * 0.15, bx, by);
  }
  shape.lineTo(x1 + 3, y + 1);
  shape.quadraticCurveTo((x0 + x1) / 2, y + h * 0.25, x0 - 3, y + 1);
  shape.closePath();
  const g = c.createLinearGradient(0, y - h * 1.2, 0, y + 1);
  g.addColorStop(0, "#d9b991");
  g.addColorStop(0.55, "#c9a47d");
  g.addColorStop(1, "rgba(184,146,110,0.55)");
  c.fillStyle = g;
  c.fill(shape);
  c.save();
  c.clip(shape);
  const sg = c.createLinearGradient(x0, 0, x1, 0);
  sg.addColorStop(0, "rgba(255,240,215,0.28)");
  sg.addColorStop(1, "rgba(110,60,40,0.22)");
  c.fillStyle = sg;
  c.fillRect(x0 - 4, y - h * 1.6, x1 - x0 + 8, h * 1.8);
  for (let i = 0; i < (x1 - x0) * 0.35; i++) {
    c.fillStyle = r() < 0.5 ? "rgba(255,242,220,0.5)" : "rgba(110,70,45,0.3)";
    c.fillRect(lerp(x0, x1, r()), y - r() * h, 0.8, 0.7);
  }
  c.restore();
  c.strokeStyle = "rgba(255,240,216,0.55)";
  c.lineWidth = 0.7;
  path(
    c,
    top.slice(1, Math.ceil(n * 0.6)).map(([x, yy]) => [x, yy + 0.7] as P),
  );
  c.stroke();
}

/** A dry desert bush: a fan of grey-brown twigs with a few olive leaves. */
function scrub(c: Ctx, r: () => number, x: number, y: number, s: number) {
  blob(c, x + s * 0.4, y + 0.5, s * 0.9, s * 0.28, [70, 34, 18], 0.3);
  c.lineCap = "round";
  const n = 9 + Math.round(s * 0.6);
  const tips: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 2.4;
    const l = s * (0.5 + r() * 0.6);
    const bx = x + (r() - 0.5) * s * 0.25;
    const ex = bx + Math.cos(a) * l,
      ey = y + Math.sin(a) * l * 0.8;
    c.strokeStyle = SHRUB[Math.floor(r() * SHRUB.length)];
    c.lineWidth = Math.max(0.45, s * 0.05);
    c.beginPath();
    c.moveTo(bx, y);
    c.quadraticCurveTo(
      bx + Math.cos(a) * l * 0.3 + (r() - 0.5) * 2,
      y + Math.sin(a) * l * 0.5,
      ex,
      ey,
    );
    // A fork.
    const mx = bx + (ex - bx) * 0.6,
      my = y + (ey - y) * 0.6;
    c.moveTo(mx, my);
    c.lineTo(
      mx + Math.cos(a + 0.6) * l * 0.3,
      my + Math.sin(a + 0.6) * l * 0.25,
    );
    c.stroke();
    tips.push([ex, ey]);
  }
  for (const [tx, ty] of tips)
    if (r() < 0.7) {
      c.fillStyle = LEAF[Math.floor(r() * LEAF.length)];
      c.fillRect(tx - 0.8, ty - 0.8, 1.6, 1.3);
      c.fillRect(tx + (r() - 0.5) * 3, ty + 1 + r() * 2, 1.3, 1.1);
    }
}

/** A tuft of sun-dried grass. */
function tuft(c: Ctx, r: () => number, x: number, y: number, s: number) {
  blob(c, x + 1, y + 0.4, s * 0.8, s * 0.22, [70, 34, 18], 0.22);
  c.lineCap = "round";
  const n = 6 + Math.round(s * 0.6);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.7;
    const l = s * (0.5 + r() * 0.6);
    const bx = x + (r() - 0.5) * s * 0.3;
    c.strokeStyle = STRAW[Math.floor(r() * STRAW.length)];
    c.lineWidth = 0.55;
    c.beginPath();
    c.moveTo(bx, y);
    c.quadraticCurveTo(
      bx + Math.cos(a) * l * 0.4,
      y + Math.sin(a) * l * 0.6,
      bx + Math.cos(a) * l + (a + Math.PI / 2) * 1.5,
      y + Math.sin(a) * l * 0.85,
    );
    c.stroke();
  }
}

/** A barrel cactus about s px tall, ribs, spines and a crown of flowers. */
function barrel(c: Ctx, r: () => number, x: number, y: number, s: number) {
  blob(c, x + s * 0.55, y + 0.5, s * 0.95, s * 0.28, [60, 30, 16], 0.38);
  const rx = s * 0.42,
    ry = s * 0.5,
    cy = y - ry * 0.95;
  ellipse(c, x, cy, rx, ry);
  const g = c.createLinearGradient(x - rx, cy - ry, x + rx, cy + ry * 0.6);
  g.addColorStop(0, css(CACTUS[5]));
  g.addColorStop(0.35, css(CACTUS[3]));
  g.addColorStop(1, css(CACTUS[1]));
  c.fillStyle = g;
  c.fill();
  c.save();
  ellipse(c, x, cy, rx, ry);
  c.clip();
  // Ribs: meridians, a dark groove and a lit ridge each.
  for (let k = -3; k <= 3; k++) {
    const u = k / 3.6;
    c.beginPath();
    for (let i = 0; i <= 10; i++) {
      const th = (i / 10) * Math.PI;
      const px = x + rx * u * Math.sin(th),
        py = cy - ry * Math.cos(th);
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.strokeStyle = "rgba(15,30,14,0.45)";
    c.lineWidth = Math.max(0.4, s * 0.035);
    c.stroke();
    c.save();
    c.translate(-Math.max(0.5, s * 0.05), 0);
    c.strokeStyle = `rgba(200,225,150,${0.18 + (k < 0 ? 0.15 : 0)})`;
    c.lineWidth = Math.max(0.3, s * 0.025);
    c.stroke();
    c.restore();
    // Spines along the ridge.
    if (s > 5)
      for (let i = 2; i < 10; i += 2) {
        const th = (i / 10) * Math.PI;
        c.fillStyle = "rgba(252,236,190,0.8)";
        c.fillRect(
          x + rx * u * Math.sin(th) - 0.4,
          cy - ry * Math.cos(th) - 0.4,
          0.8,
          0.8,
        );
      }
  }
  blob(c, x + rx * 0.5, cy + ry * 0.5, rx, ry * 0.7, [10, 20, 10], 0.25);
  c.restore();
  ellipse(c, x, cy, rx, ry);
  c.strokeStyle = "rgba(14,26,12,0.75)";
  c.lineWidth = Math.max(0.5, s * 0.05);
  c.stroke();
  // Flowers on the crown.
  const cols = r() < 0.5 ? ["#f2c53d", "#e8a42c"] : ["#e2557a", "#f08aa3"];
  for (let i = 0; i < 4; i++) {
    const fx = x + (r() - 0.5) * rx * 0.9,
      fy = cy - ry * 0.85 + (r() - 0.5) * ry * 0.15;
    ellipse(c, fx, fy, s * 0.09, s * 0.07);
    c.fillStyle = cols[i % 2];
    c.fill();
    c.fillStyle = "rgba(120,60,20,0.6)";
    c.fillRect(fx - 0.3, fy - 0.3, 0.6, 0.6);
  }
}

/** A prickly pear: flat pads in a clump, areoles and red fruit. */
function pricklyPear(c: Ctx, r: () => number, x: number, y: number, s: number) {
  blob(c, x + s * 0.5, y + 0.5, s * 1.1, s * 0.3, [60, 30, 16], 0.36);
  type Pad = { x: number; y: number; rx: number; ry: number; a: number };
  const pads: Pad[] = [];
  const base: Pad = {
    x,
    y: y - s * 0.38,
    rx: s * 0.3,
    ry: s * 0.4,
    a: (r() - 0.5) * 0.4,
  };
  pads.push(base);
  const grow = (p: Pad, depth: number) => {
    const n = depth === 0 ? 2 : r() < 0.6 ? 1 : 0;
    for (let i = 0; i < n; i++) {
      const a = p.a + (i === 0 ? -0.6 : 0.6) + (r() - 0.5) * 0.4;
      const q: Pad = {
        x: p.x + Math.sin(a) * p.ry * 1.25,
        y: p.y - Math.cos(a) * p.ry * 1.15,
        rx: p.rx * 0.85,
        ry: p.ry * 0.85,
        a,
      };
      pads.push(q);
      if (depth < 1) grow(q, depth + 1);
    }
  };
  grow(base, 0);
  // Back to front: the upper pads first.
  pads.sort((a, b) => a.y - b.y);
  for (const p of pads) {
    ellipse(c, p.x, p.y, p.rx, p.ry, p.a);
    const g = c.createLinearGradient(
      p.x - p.rx,
      p.y - p.ry,
      p.x + p.rx,
      p.y + p.ry,
    );
    g.addColorStop(0, css(CACTUS[5]));
    g.addColorStop(0.45, css(CACTUS[4]));
    g.addColorStop(1, css(CACTUS[2]));
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = "rgba(16,30,14,0.7)";
    c.lineWidth = Math.max(0.45, s * 0.04);
    c.stroke();
    // Areoles in rows.
    if (s > 6)
      for (let i = 0; i < 7; i++) {
        const u = (r() - 0.5) * 1.3,
          v = (r() - 0.5) * 1.5;
        const ax =
          p.x + Math.cos(p.a) * u * p.rx - Math.sin(p.a) * v * p.ry * 0.9;
        const ay =
          p.y + Math.sin(p.a) * u * p.rx + Math.cos(p.a) * v * p.ry * 0.9;
        c.fillStyle = "rgba(250,236,200,0.8)";
        c.fillRect(ax - 0.4, ay - 0.4, 0.9, 0.9);
      }
  }
  // Fruit on the top pads' rims.
  const top = pads.slice(0, Math.min(2, pads.length));
  for (const p of top) {
    const n = 1 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const a = p.a + (r() - 0.5) * 1.2;
      const fx = p.x + Math.sin(a) * p.ry * 0.95,
        fy = p.y - Math.cos(a) * p.ry * 0.95;
      ellipse(c, fx, fy, s * 0.07, s * 0.09, a);
      c.fillStyle = "#b8314f";
      c.fill();
      ellipse(c, fx - s * 0.02, fy - s * 0.03, s * 0.03, s * 0.03);
      c.fillStyle = "rgba(255,170,190,0.7)";
      c.fill();
    }
  }
}

/** A saguaro h px tall: a ribbed trunk and arms turned up, lit on the left. */
function saguaro(c: Ctx, x: number, y: number, h: number, seed: number) {
  const r = rng(seed);
  const w = Math.max(3, h * 0.15);
  // The ground shadow, long to the right.
  c.save();
  c.globalAlpha = 0.3;
  c.fillStyle = "rgb(70,30,16)";
  poly(c, [
    [x - w * 0.5, y],
    [x + w * 0.5, y],
    [x + SUN.x * h + w * 0.4, y + SUN.y * h + 1],
    [x + SUN.x * h - w * 0.2, y + SUN.y * h - 1],
  ]);
  c.fill();
  c.restore();
  blob(c, x + w * 0.4, y, w * 1.4, w * 0.4, [60, 26, 14], 0.4);
  const segs: P[][] = [];
  segs.push([
    [x, y],
    [x, y - h + w / 2],
  ]);
  const arms = 1 + Math.floor(r() * 2.6);
  for (let i = 0; i < arms; i++) {
    const side =
      i === 0 ? (r() < 0.5 ? -1 : 1) : i === 1 ? 0 : r() < 0.5 ? -1 : 1;
    const sd = side === 0 ? (segs.length % 2 ? 1 : -1) : side;
    const ay = y - h * (0.32 + r() * 0.25);
    const out = w * (1.1 + r() * 0.5);
    const up = h * (0.22 + r() * 0.22);
    segs.push([
      [x, ay],
      [x + sd * out * 0.8, ay + w * 0.15],
      [x + sd * out, ay - w * 0.6],
      [x + sd * out, ay - up],
    ]);
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  const stroke = (lw: number, col: string, dx = 0, dy = 0) => {
    c.strokeStyle = col;
    c.lineWidth = lw;
    for (const s of segs) {
      c.beginPath();
      s.forEach(([px, py], i) =>
        i ? c.lineTo(px + dx, py + dy) : c.moveTo(px + dx, py + dy),
      );
      c.stroke();
    }
  };
  stroke(w + 1.6, css(CACTUS[0]));
  stroke(w, css(CACTUS[3]));
  stroke(w * 0.45, css(CACTUS[2]), w * 0.24, w * 0.06);
  stroke(w * 0.3, css(CACTUS[5]), -w * 0.22, -w * 0.1);
  stroke(
    Math.max(0.4, w * 0.08),
    "rgba(220,240,180,0.55)",
    -w * 0.3,
    -w * 0.12,
  );
  // Ribs on the trunk.
  c.strokeStyle = "rgba(15,30,14,0.45)";
  c.lineWidth = Math.max(0.3, w * 0.06);
  c.beginPath();
  for (const dx of [-0.18, 0.08, 0.3]) {
    c.moveTo(x + dx * w, y);
    c.lineTo(x + dx * w, y - h + w * 0.8);
  }
  c.stroke();
  // Spines: pale dots.
  c.fillStyle = "rgba(250,236,190,0.7)";
  c.beginPath();
  for (let i = 0; i < h * 0.5; i++)
    c.rect(x + (r() - 0.55) * w * 0.9, y - r() * (h - w * 0.5), 0.6, 0.6);
  c.fill();
  if (r() < 0.4) {
    for (let i = 0; i < 3; i++) {
      ellipse(c, x + (i - 1) * w * 0.25, y - h + w * 0.25, w * 0.14, w * 0.11);
      c.fillStyle = "#f6f0dc";
      c.fill();
    }
  }
}

/** A bleached cow skull lying in the sand, s px across its cranium. */
function skull(c: Ctx, x: number, y: number, s: number, rot: number) {
  blob(c, x + s * 0.6, y + s * 0.3, s * 1.5, s * 0.5, [70, 34, 18], 0.35);
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  // Horns: long, tapering, dark at the tips.
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(side * s * 0.32, -s * 0.5);
    c.quadraticCurveTo(side * s * 0.9, -s * 0.62, side * s * 1.2, -s * 1.02);
    c.quadraticCurveTo(side * s * 0.88, -s * 0.48, side * s * 0.36, -s * 0.32);
    c.closePath();
    const g = c.createLinearGradient(side * s * 0.3, 0, side * s * 1.2, 0);
    g.addColorStop(0, "#efe3c8");
    g.addColorStop(0.7, "#c9b48c");
    g.addColorStop(1, "#5f4a34");
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = "rgba(70,50,35,0.7)";
    c.lineWidth = Math.max(0.4, s * 0.05);
    c.stroke();
  }
  // The cranium and the long snout.
  c.beginPath();
  c.moveTo(-s * 0.46, -s * 0.52);
  c.quadraticCurveTo(0, -s * 0.72, s * 0.46, -s * 0.52);
  c.quadraticCurveTo(s * 0.5, -s * 0.1, s * 0.3, s * 0.12);
  c.quadraticCurveTo(s * 0.24, s * 0.5, s * 0.14, s * 0.66);
  c.quadraticCurveTo(0, s * 0.74, -s * 0.14, s * 0.66);
  c.quadraticCurveTo(-s * 0.24, s * 0.5, -s * 0.3, s * 0.12);
  c.quadraticCurveTo(-s * 0.5, -s * 0.1, -s * 0.46, -s * 0.52);
  c.closePath();
  const g = c.createLinearGradient(-s * 0.5, -s * 0.6, s * 0.5, s * 0.6);
  g.addColorStop(0, "#fbf4e4");
  g.addColorStop(0.5, "#e4d7bc");
  g.addColorStop(1, "#ad9d80");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(70,50,35,0.75)";
  c.lineWidth = Math.max(0.5, s * 0.055);
  c.stroke();
  // Sockets and the nasal holes.
  for (const side of [-1, 1]) {
    ellipse(c, side * s * 0.23, -s * 0.18, s * 0.13, s * 0.11, side * 0.3);
    c.fillStyle = "#3a2618";
    c.fill();
    ellipse(c, side * s * 0.07, s * 0.46, s * 0.045, s * 0.08, side * -0.3);
    c.fill();
  }
  c.strokeStyle = "rgba(110,90,65,0.6)";
  c.lineWidth = Math.max(0.3, s * 0.03);
  c.beginPath();
  c.moveTo(0, -s * 0.6);
  c.lineTo(s * 0.02, -s * 0.3);
  c.lineTo(-s * 0.03, s * 0.05);
  c.stroke();
  c.restore();
}

/** A bone half buried: a rod with knobbed ends. */
function bone(c: Ctx, x: number, y: number, l: number, a: number) {
  const dx = Math.cos(a) * l * 0.5,
    dy = Math.sin(a) * l * 0.5 * 0.7;
  blob(c, x + 2, y + 1, l * 0.6, 2, [70, 34, 18], 0.25);
  c.lineCap = "round";
  c.strokeStyle = "rgba(80,60,40,0.75)";
  c.lineWidth = l * 0.2 + 1;
  c.beginPath();
  c.moveTo(x - dx, y - dy);
  c.lineTo(x + dx, y + dy);
  c.stroke();
  c.strokeStyle = "#e8dcc2";
  c.lineWidth = l * 0.2;
  c.stroke();
  for (const sgn of [-1, 1]) {
    ellipse(c, x + sgn * dx, y + sgn * dy, l * 0.16, l * 0.13);
    c.fillStyle = "#efe4cb";
    c.fill();
    c.strokeStyle = "rgba(80,60,40,0.7)";
    c.lineWidth = 0.5;
    c.stroke();
  }
  c.strokeStyle = "rgba(255,255,245,0.6)";
  c.lineWidth = Math.max(0.3, l * 0.05);
  c.beginPath();
  c.moveTo(x - dx * 0.7, y - dy * 0.7 - l * 0.04);
  c.lineTo(x + dx * 0.7, y + dy * 0.7 - l * 0.04);
  c.stroke();
}

/** A sand tail behind a pebble, pointing downwind (dir ±1 along x), and the scour before it. */
function sandTail(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  dir: number,
  r: () => number,
) {
  const L = s * (4.5 + r() * 4),
    hw = s * 0.75;
  // The scoured hollow on the windward side.
  ellipse(c, x - dir * s * 1.1, y - s * 0.2, s * 0.7, s * 0.45);
  c.fillStyle = "rgba(110,72,46,0.2)";
  c.fill();
  c.beginPath();
  c.moveTo(x - dir * s * 0.3, y - hw);
  c.quadraticCurveTo(
    x + dir * L * 0.45,
    y - hw * 0.9,
    x + dir * L,
    y + s * 0.05,
  );
  c.quadraticCurveTo(
    x + dir * L * 0.45,
    y + hw * 0.7,
    x - dir * s * 0.3,
    y + hw * 0.5,
  );
  c.closePath();
  const g = c.createLinearGradient(x, 0, x + dir * L, 0);
  g.addColorStop(0, "rgba(246,232,206,0.85)");
  g.addColorStop(1, "rgba(240,222,190,0)");
  c.fillStyle = g;
  c.fill();
  // Its lee edge in a little shade.
  c.strokeStyle = "rgba(130,90,60,0.22)";
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(x, y + hw * 0.5);
  c.quadraticCurveTo(
    x + dir * L * 0.45,
    y + hw * 0.7,
    x + dir * L * 0.9,
    y + s * 0.1,
  );
  c.stroke();
}

/** A long tongue of drift sand, thick upwind and thinning downwind. */
function tongue(
  c: Ctx,
  x: number,
  y: number,
  L: number,
  hh: number,
  dir: number,
  a: number,
) {
  const hx = x - (dir * L) / 2,
    tx = x + (dir * L) / 2;
  c.beginPath();
  c.moveTo(tx, y + hh * 0.1);
  c.bezierCurveTo(
    x,
    y - hh * 0.9,
    hx + dir * L * 0.15,
    y - hh,
    hx,
    y - hh * 0.2,
  );
  c.quadraticCurveTo(
    hx - dir * hh * 0.5,
    y + hh * 0.3,
    hx + dir * hh * 0.2,
    y + hh * 0.7,
  );
  c.bezierCurveTo(
    hx + dir * L * 0.3,
    y + hh * 0.8,
    x,
    y + hh * 0.5,
    tx,
    y + hh * 0.1,
  );
  c.closePath();
  const g = c.createLinearGradient(hx, 0, tx, 0);
  g.addColorStop(0, `rgba(236,210,176,${a * 0.75})`);
  g.addColorStop(0.5, `rgba(232,204,168,${a * 0.45})`);
  g.addColorStop(1, "rgba(228,200,164,0)");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = `rgba(250,234,206,${a * 0.45})`;
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(hx, y - hh * 0.2);
  c.bezierCurveTo(
    hx + dir * L * 0.15,
    y - hh,
    x,
    y - hh * 0.9,
    tx,
    y + hh * 0.1,
  );
  c.stroke();
  c.strokeStyle = `rgba(120,80,52,${a * 0.35})`;
  c.beginPath();
  c.moveTo(hx + dir * hh * 0.2, y + hh * 0.7);
  c.bezierCurveTo(
    hx + dir * L * 0.3,
    y + hh * 0.8,
    x,
    y + hh * 0.5,
    tx,
    y + hh * 0.1,
  );
  c.stroke();
}

// ───────────────────────────── blocks ─────────────────────────────

type Hoodoo = {
  cx: number;
  /** The front of its base, on the ground. */
  by: number;
  rx: number;
  /** The column's top (under its cap, or its dome's foot). */
  top: number;
  seed: number;
  /** How far the column leans (px across per px up). */
  lean?: number;
  /** `over`: which way, and how far (-1..1), the slab overhangs. */
  cap?: { w: number; h: number; dx: number; round?: boolean; over?: number };
};
type Boulder = {
  cx: number;
  by: number;
  w: number;
  h: number;
  seed: number;
  flat: boolean;
};
type Part =
  | { kind: "hoodoo"; h: Hoodoo }
  | { kind: "boulder"; b: Boulder }
  | { kind: "barrel"; x: number; y: number; s: number }
  | { kind: "scrub"; x: number; y: number; s: number }
  | { kind: "tuft"; x: number; y: number; s: number };

function bandColour(r: () => number, hard: boolean): RGB {
  const base = STRATA[Math.floor(r() * STRATA.length)];
  // Hard layers: the same rock, a little lighter.
  return hard ? lighten(base, 0.1 + r() * 0.08) : base;
}
/** A band's paint across a round column lit from the left. */
function bandFill(c: Ctx, col: RGB, xl: number, xr: number) {
  const g = c.createLinearGradient(xl, 0, xr, 0);
  g.addColorStop(0, css(lighten(col, 0.5)));
  g.addColorStop(0.12, css(lighten(col, 0.32)));
  g.addColorStop(0.4, css(lighten(col, 0.06)));
  g.addColorStop(0.7, css(darken(col, 0.4)));
  g.addColorStop(0.9, css(darken(col, 0.58)));
  g.addColorStop(1, css(darken(col, 0.44)));
  return g;
}

/** A jagged crack running down a rock face from (x, y), with a branch. */
function crack(c: Ctx, r: () => number, x: number, y: number, len: number) {
  const pts: P[] = [[x, y]];
  let px = x,
    py = y;
  while (py < y + len) {
    px += (r() - 0.5) * 3.2;
    py += 2 + r() * 3.5;
    pts.push([px, py]);
  }
  const br = pts[Math.floor(pts.length * (0.3 + r() * 0.3))];
  const side = r() < 0.5 ? -1 : 1;
  const branch: P[] = [
    br,
    [br[0] + side * (2 + r() * 2), br[1] + 2 + r() * 2],
    [br[0] + side * (3 + r() * 3), br[1] + 5 + r() * 3],
  ];
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const [line, lw] of [
    [pts, 0.9],
    [branch, 0.6],
  ] as const) {
    c.strokeStyle = "rgba(255,214,170,0.35)";
    c.lineWidth = lw * 0.6;
    path(
      c,
      line.map(([a, b]) => [a + 0.7, b + 0.3] as P),
    );
    c.stroke();
    c.strokeStyle = "rgba(34,9,5,0.7)";
    c.lineWidth = lw;
    path(c, line);
    c.stroke();
  }
}
/** A weathering pit (tafoni): dark inside, its lower rim catching the light. */
function pit(c: Ctx, x: number, y: number, s: number) {
  ellipse(c, x, y, s * 1.6, s * 0.7);
  c.fillStyle = "rgba(50,16,8,0.32)";
  c.fill();
  ellipse(c, x - s * 0.2, y - s * 0.12, s * 1, s * 0.4);
  c.fillStyle = "rgba(30,8,4,0.35)";
  c.fill();
  c.strokeStyle = "rgba(255,214,170,0.3)";
  c.lineWidth = Math.max(0.4, s * 0.22);
  c.beginPath();
  c.ellipse(x, y + s * 0.08, s * 1.55, s * 0.65, 0, 0.15, Math.PI - 0.4);
  c.stroke();
}

/** A sandstone hoodoo: banded strata, ledges, cracks, a cap rock or a dome. */
function hoodoo(c: Ctx, h: Hoodoo) {
  const r = rng(h.seed);
  const ry = h.rx * K * 0.5;
  const baseY = h.by - ry;
  const Hc = baseY - h.top;
  type Band = { y0: number; y1: number; k: number; col: RGB; hard: boolean };
  const bands: Band[] = [];
  let y = h.top - 14;
  while (y < baseY + 4) {
    const hard = r() < 0.4;
    const th = hard ? 2 + r() * 1.8 : 6 + r() * 8;
    bands.push({
      y0: y,
      y1: y + th,
      k: hard ? 1.04 + r() * 0.05 : 0.86 + r() * 0.06,
      col: bandColour(r, hard),
      hard,
    });
    y += th;
  }
  const bandAt = (yy: number) =>
    bands.find((b) => yy >= b.y0 && yy < b.y1) ?? bands[bands.length - 1];
  const s0 = (h.seed % 97) * 0.37;
  const lean = h.lean ?? 0;
  /** The column's middle at height yy (it leans). */
  const cxAt = (yy: number) => h.cx + lean * (baseY - yy);
  // One side's waist bitten back deeper than the other's.
  const nSide = h.seed % 2 ? 1 : -1;
  const nT = 0.42 + hash(h.seed, 1, 715) * 0.2;
  const notch = (yy: number, side: number) => {
    const t = clamp01((baseY - yy) / Hc);
    return side === nSide
      ? 1 - 0.2 * Math.exp(-(((t - nT) / 0.07) ** 2))
      : 1 - 0.08 * Math.exp(-(((t - nT - 0.17) / 0.09) ** 2));
  };
  const halfW = (yy: number) => {
    const t = clamp01((baseY - yy) / Hc);
    let prof =
      lerp(0.96, 0.54, Math.pow(t, 0.8)) +
      0.07 * Math.sin(t * 7 + s0) +
      0.05 * Math.sin(t * 17 + s0 * 2);
    if (t < 0.16) prof += 0.16 * Math.pow(1 - t / 0.16, 2);
    if (h.cap && t > 0.8) prof -= (t - 0.8) * 1.0;
    // Soft layers wear back into hollows, hard ones stand out as rounded ledges.
    const b = bandAt(yy);
    const u = Math.abs(((yy - b.y0) / (b.y1 - b.y0)) * 2 - 1);
    const k = b.hard
      ? b.k - 0.08 * Math.pow(u, 4)
      : b.k + (0.97 - b.k) * Math.pow(u, 2.2);
    return h.rx * prof * k;
  };
  const L: P[] = [],
    R: P[] = [];
  for (let yy = h.top; yy <= baseY + 0.01; yy += 1) {
    const hw = halfW(yy);
    const nl =
      (valueNoise(yy / 26, s0, 717) - 0.5) * 0.22 +
      (valueNoise(yy / 11, s0, 711) - 0.5) * 0.16 +
      (valueNoise(yy / 4, s0, 701) - 0.5) * 0.12 +
      (valueNoise(yy / 1.4, s0, 703) - 0.5) * 0.05;
    const nr =
      (valueNoise(yy / 26, s0 + 9, 719) - 0.5) * 0.22 +
      (valueNoise(yy / 11, s0 + 9, 713) - 0.5) * 0.16 +
      (valueNoise(yy / 4, s0 + 9, 705) - 0.5) * 0.12 +
      (valueNoise(yy / 1.4, s0 + 9, 707) - 0.5) * 0.05;
    L.push([cxAt(yy) - hw * (1 + nl) * notch(yy, -1), yy]);
    R.push([cxAt(yy) + hw * (1 + nr) * notch(yy, 1), yy]);
  }
  const hwAt = (yy: number) => {
    const i = clamp(Math.round(yy - h.top), 0, L.length - 1);
    return (R[i][0] - L[i][0]) / 2;
  };
  const sil = new Path2D();
  const top0 = L[0],
    topR = R[0];
  const hwTop = (topR[0] - top0[0]) / 2,
    cxTop = (topR[0] + top0[0]) / 2;
  sil.moveTo(top0[0], top0[1]);
  if (!h.cap) {
    // A weathered dome.
    for (let i = 1; i < 12; i++) {
      const a = Math.PI - (i / 12) * Math.PI;
      const k = 0.92 + valueNoise(i, s0, 709) * 0.14;
      sil.lineTo(
        cxTop + Math.cos(a) * hwTop * k,
        h.top - Math.sin(a) * hwTop * 0.85 * k,
      );
    }
  }
  sil.lineTo(topR[0], topR[1]);
  for (const p of R) sil.lineTo(p[0], p[1]);
  const lb = L[L.length - 1],
    rb = R[R.length - 1];
  const hwB = (rb[0] - lb[0]) / 2,
    cxB = (rb[0] + lb[0]) / 2;
  for (let i = 1; i < 12; i++) {
    const u = 1 - (i / 12) * 2;
    sil.lineTo(cxB + u * hwB, baseY + ry * Math.sqrt(Math.max(0, 1 - u * u)));
  }
  for (let i = L.length - 1; i >= 0; i--) sil.lineTo(L[i][0], L[i][1]);
  sil.closePath();

  c.save();
  c.clip(sil);
  const domeTop = h.cap ? h.top : h.top - hwTop * 0.95;
  // The bands, each between two arcs bowed toward the camera (a round column).
  const arc = (yy: number, x: number) => {
    const hw = hwAt(yy) * 1.02;
    const u = (x - cxAt(yy)) / hw;
    return yy + hw * K * 0.32 * Math.sqrt(Math.max(0, 1 - u * u));
  };
  const span = h.rx * 1.6 + Math.abs(lean) * Hc;
  for (let bi = 0; bi < bands.length; bi++) {
    const b = bands[bi];
    if (b.y1 < domeTop - 2 || b.y0 > h.by + 2) continue;
    const pts: P[] = [];
    const ya = Math.max(b.y0, h.top),
      yb = Math.min(b.y1, baseY + 6);
    for (let i = 0; i <= 14; i++) {
      const x = h.cx - span + (i / 14) * span * 2;
      pts.push([x, bi === 0 || b.y0 <= h.top ? domeTop - 4 : arc(ya, x)]);
    }
    for (let i = 14; i >= 0; i--) {
      const x = h.cx - span + (i / 14) * span * 2;
      pts.push([x, b.y1 >= baseY ? h.by + 4 : arc(yb, x) + 0.4]);
    }
    poly(c, pts);
    const hw = hwAt((ya + yb) / 2),
      bx = cxAt((ya + yb) / 2);
    c.fillStyle = bandFill(c, b.col, bx - hw * 1.05, bx + hw * 1.05);
    c.fill();
  }
  // Ledges: under each hard band a shadow, on its top a line of sun and sand.
  c.lineCap = "round";
  for (let bi = 1; bi < bands.length; bi++) {
    const b = bands[bi];
    if (b.y0 <= h.top + 1 || b.y0 >= baseY - 1) continue;
    const hw = hwAt(b.y0);
    if (bands[bi - 1].hard && !b.hard) {
      c.strokeStyle = "rgba(40,12,6,0.42)";
      c.lineWidth = 2.4;
      c.beginPath();
      for (let i = 0; i <= 10; i++) {
        const x = cxAt(b.y0) - hw * 1.1 + (i / 10) * hw * 2.2;
        i ? c.lineTo(x, arc(b.y0, x) + 1.3) : c.moveTo(x, arc(b.y0, x) + 1.3);
      }
      c.stroke();
    }
    if (b.hard) {
      // The ledge's sunlit lip, broken where it has crumbled.
      c.strokeStyle = "rgba(255,226,186,0.45)";
      c.lineWidth = 0.8;
      c.beginPath();
      let on = false;
      for (let i = 0; i <= 12; i++) {
        const x = cxAt(b.y0) - hw * 1.05 + (i / 12) * hw * 1.5;
        if (r() < 0.25) {
          on = false;
          continue;
        }
        on ? c.lineTo(x, arc(b.y0, x) + 0.3) : c.moveTo(x, arc(b.y0, x) + 0.3);
        on = true;
      }
      c.stroke();
    }
  }
  // Fine laminations inside the bands.
  c.strokeStyle = "rgba(60,20,10,0.07)";
  c.lineWidth = 0.5;
  c.beginPath();
  for (let yy = h.top + 2; yy < baseY; yy += 2.2 + r() * 1.5) {
    const hw = hwAt(yy);
    for (let i = 0; i <= 8; i++) {
      const x = cxAt(yy) - hw * 1.1 + (i / 8) * hw * 2.2;
      i ? c.lineTo(x, arc(yy, x)) : c.moveTo(x, arc(yy, x));
    }
  }
  c.stroke();
  // Desert varnish: dark streaks run down from the ledges.
  for (let i = 0; i < 4 + h.rx * 0.15; i++) {
    const yy = h.top + r() * Hc * 0.8;
    const hw = hwAt(yy);
    const x = cxAt(yy) + (r() - 0.35) * hw * 1.6;
    const len = 6 + r() * Hc * 0.25;
    const g = c.createLinearGradient(0, yy, 0, yy + len);
    g.addColorStop(0, "rgba(46,16,10,0.3)");
    g.addColorStop(1, "rgba(46,16,10,0)");
    c.fillStyle = g;
    c.fillRect(x, yy, 0.8 + r() * 1.6, len);
  }
  // A crack or two, jagged and branching (a dark line, lit on its far side).
  for (let i = 0; i < 1 + Math.floor(h.rx / 16); i++) {
    const cy = h.top + Hc * (0.1 + r() * 0.5);
    crack(
      c,
      r,
      cxAt(cy) + (r() - 0.45) * hwAt(cy) * 1.2,
      cy,
      10 + r() * Hc * 0.35,
    );
  }
  // Honeycomb weathering: pits eaten into the softer bands.
  for (let i = 0; i < 1 + h.rx * 0.04; i++) {
    const yy = h.top + 3 + r() * (Hc - 6);
    const b = bandAt(yy);
    if (b.hard) continue;
    const hw = hwAt(yy);
    pit(
      c,
      cxAt(yy) + (r() - 0.4) * hw * 1.5,
      yy,
      0.7 + r() * Math.min(2.6, h.rx * 0.09),
    );
  }
  // Grit and pits.
  for (let i = 0; i < h.rx * Hc * 0.12; i++) {
    const yy = h.top - 4 + r() * (Hc + 6);
    const hw = hwAt(yy);
    c.fillStyle = r() < 0.5 ? "rgba(255,226,190,0.22)" : "rgba(40,12,6,0.25)";
    c.fillRect(cxAt(yy) + (r() - 0.5) * hw * 2.1, yy, 0.8, 0.7);
  }
  // Shade at the foot; warm light bounced from the sand on the shaded side.
  const ag = c.createLinearGradient(0, baseY - 8, 0, h.by);
  ag.addColorStop(0, "rgba(40,12,6,0)");
  ag.addColorStop(1, "rgba(40,12,6,0.35)");
  c.fillStyle = ag;
  c.fillRect(h.cx - span, baseY - 8, span * 2, h.by - baseY + 10);
  blob(
    c,
    cxAt(baseY - Hc * 0.15) + h.rx * 0.95,
    baseY - Hc * 0.15,
    h.rx * 0.35,
    Hc * 0.25,
    [240, 170, 110],
    0.18,
  );
  // Under a cap, its shadow on the neck.
  if (h.cap) {
    const g = c.createLinearGradient(0, h.top, 0, h.top + 9);
    g.addColorStop(0, "rgba(36,10,6,0.6)");
    g.addColorStop(1, "rgba(36,10,6,0)");
    c.fillStyle = g;
    c.fillRect(cxAt(h.top) - span, h.top - 2, span * 2, 11);
  }
  c.restore();
  // The lit rim up the left side, a crisp dark edge all round.
  c.strokeStyle = "rgba(255,222,184,0.55)";
  c.lineWidth = 0.9;
  path(
    c,
    L.filter((_, i) => i % 2 === 0).map(([x, yy]) => [x + 0.7, yy] as P),
  );
  c.stroke();
  c.strokeStyle = "rgba(40,12,6,0.85)";
  c.lineWidth = 1.1;
  c.lineJoin = "round";
  c.stroke(sil);
  if (h.cap) {
    if (h.cap.round)
      boulder(c, {
        cx: cxAt(h.top) + h.cap.dx,
        by: h.top + h.cap.h * 0.3,
        w: h.cap.w,
        h: h.cap.h,
        seed: h.seed + 7,
        flat: false,
      });
    else
      capRock(
        c,
        cxAt(h.top) + h.cap.dx,
        h.top,
        h.cap.w,
        h.cap.h,
        h.seed + 7,
        h.cap.over ?? 0,
      );
  }
}

/**
 * A cap rock on a hoodoo's neck: a slab of harder stone, its flat top chipped
 * at the corners, overhanging further on one side (`over`, -1..1).
 */
function capRock(
  c: Ctx,
  cx: number,
  yBase: number,
  w: number,
  th: number,
  seed: number,
  over: number,
) {
  const r = rng(seed);
  const xl = cx - w * (0.5 - over * 0.14),
    xr = cx + w * (0.5 + over * 0.14);
  const d = w * K * 0.34;
  const yT = yBase - th * 0.72,
    yB = yT - d;
  const j = () => (r() - 0.5) * 1.6;
  const cut = () => 2 + r() * w * 0.09;
  const [a1, a2, a3, a4] = [cut(), cut(), cut(), cut()];
  const midL: P = [xl - 0.5, lerp(yB, yT, 0.5) + j()],
    midR: P = [xr + 0.5, lerp(yB, yT, 0.45) + j()];
  const top: P[] = [
    [xl + a1, yB + j() * 0.5],
    [lerp(xl, xr, 0.38), yB - 0.6 + j() * 0.5],
    [lerp(xl, xr, 0.55), yB + 0.8],
    [xr - a2, yB + j() * 0.5],
    midR,
    [xr - a3 * 0.6, yT + j() * 0.4],
    [lerp(xl, xr, 0.62), yT + 0.9],
    [lerp(xl, xr, 0.3), yT + 0.2],
    [xl + a4 * 0.6, yT + j() * 0.4],
    midL,
  ];
  // The front face, from the top's front edge down to a ragged underside.
  const under: P[] = [];
  for (let i = 0; i <= 9; i++) {
    const u = i / 9;
    const x = lerp(xr - 1.5, xl + 1.5, u);
    const chip = r() < 0.22 ? th * 0.22 : 0;
    under.push([x, yT + th * (0.86 + r() * 0.18) - chip]);
  }
  const col = lighten(STRATA[Math.floor(r() * STRATA.length)], 0.08);
  const fg = c.createLinearGradient(xl, 0, xr, 0);
  fg.addColorStop(0, css(lighten(col, 0.32)));
  fg.addColorStop(0.35, css(lighten(col, 0.08)));
  fg.addColorStop(0.75, css(darken(col, 0.3)));
  fg.addColorStop(1, css(darken(col, 0.5)));
  const faceShape = (): void => {
    c.beginPath();
    c.moveTo(midL[0], midL[1]);
    for (const p of top.slice(5, 9).reverse()) c.lineTo(p[0], p[1]);
    c.lineTo(midR[0], midR[1]);
    for (const p of under) c.lineTo(p[0], p[1]);
    c.closePath();
  };
  faceShape();
  c.fillStyle = fg;
  c.fill();
  c.save();
  faceShape();
  c.clip();
  // A darker stratum low on the face, its seam lit above.
  c.fillStyle = "rgba(110,40,22,0.4)";
  c.beginPath();
  c.moveTo(xl - 2, yT + th * 0.55 + j());
  for (let i = 1; i <= 6; i++)
    c.lineTo(lerp(xl, xr, i / 6), yT + th * 0.55 + j());
  c.lineTo(xr + 2, yT + th * 2);
  c.lineTo(xl - 2, yT + th * 2);
  c.closePath();
  c.fill();
  // Joints down the face, and chipped spots.
  for (let i = 0; i < 2 + Math.floor(w / 30); i++) {
    const x = lerp(xl + 4, xr - 4, r());
    c.strokeStyle = "rgba(36,10,6,0.5)";
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(x, yT + 1);
    c.lineTo(x + (r() - 0.5) * 2.5, yT + th * (0.5 + r() * 0.5));
    c.stroke();
    c.strokeStyle = "rgba(255,220,180,0.3)";
    c.beginPath();
    c.moveTo(x + 0.8, yT + 1);
    c.lineTo(x + 0.8 + (r() - 0.5) * 2, yT + th * 0.4);
    c.stroke();
  }
  for (let i = 0; i < w * th * 0.12; i++) {
    c.fillStyle = r() < 0.5 ? "rgba(255,230,196,0.28)" : "rgba(50,16,8,0.25)";
    c.fillRect(lerp(xl, xr, r()), yT + r() * th, 0.8, 0.7);
  }
  // The underside in shadow.
  const ug = c.createLinearGradient(0, yT + th * 0.6, 0, yT + th * 1.05);
  ug.addColorStop(0, "rgba(40,12,6,0)");
  ug.addColorStop(1, "rgba(40,12,6,0.45)");
  c.fillStyle = ug;
  c.fillRect(xl - 2, yT, xr - xl + 4, th * 1.2);
  c.restore();
  c.strokeStyle = "rgba(40,12,6,0.85)";
  c.lineWidth = 1.1;
  c.lineJoin = "round";
  faceShape();
  c.stroke();
  // The flat top: sun-baked, chipped, dusted with sand.
  poly(c, top);
  const tg = c.createLinearGradient(xl, yB, xr, yT);
  tg.addColorStop(0, "#e4b88e");
  tg.addColorStop(0.6, "#cf9a6e");
  tg.addColorStop(1, "#b0744f");
  c.fillStyle = tg;
  c.fill();
  c.save();
  poly(c, top);
  c.clip();
  blob(
    c,
    lerp(xl, xr, 0.35),
    lerp(yB, yT, 0.6),
    w * 0.25,
    d * 0.5,
    [246, 220, 186],
    0.3,
  );
  c.strokeStyle = "rgba(90,40,22,0.35)";
  c.lineWidth = 0.6;
  c.beginPath();
  const jx = lerp(xl, xr, 0.55 + r() * 0.2);
  c.moveTo(jx, yB);
  c.lineTo(jx + (r() - 0.5) * 4, yT);
  c.stroke();
  for (let i = 0; i < 4; i++)
    pebble(
      c,
      lerp(xl + 4, xr - 4, r()),
      lerp(yB + 1, yT - 1, r()),
      0.8 + r(),
      Math.floor(r() * 1e9),
    );
  c.restore();
  poly(c, top);
  c.strokeStyle = "rgba(60,22,12,0.75)";
  c.lineWidth = 0.8;
  c.stroke();
  // Sun along the front-left edge.
  c.strokeStyle = "rgba(255,242,218,0.75)";
  c.lineWidth = 0.9;
  path(c, [midL, ...top.slice(5, 9).reverse()].slice(0, 4));
  c.stroke();
}

/** A squat sandstone boulder: a round or flat top, strata across its front. */
function boulder(c: Ctx, b: Boulder) {
  const r = rng(b.seed);
  const rx = b.w / 2,
    ry = rx * K * 0.42;
  const baseY = b.by - ry;
  const hh = b.h - ry;
  const e = b.flat ? 0.55 : 0.8;
  const pts: P[] = [];
  const n = 18;
  const ks: number[] = [];
  for (let i = 0; i <= n; i++) ks.push(0.86 + r() * 0.2);
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const co = Math.cos(a),
      si = Math.sin(a);
    const k = (ks[Math.max(0, i - 1)] + ks[i] * 2 + ks[Math.min(n, i + 1)]) / 4;
    pts.push([
      b.cx + Math.sign(co) * Math.pow(Math.abs(co), e) * rx * k,
      baseY - Math.pow(Math.abs(si), e) * hh * (0.94 + r() * 0.08),
    ]);
  }
  for (let i = 1; i < 10; i++) {
    const u = 1 - (i / 10) * 2;
    pts.push([
      b.cx + u * rx * 0.97,
      baseY + ry * Math.sqrt(Math.max(0, 1 - u * u)),
    ]);
  }
  poly(c, pts);
  const base = STRATA[Math.floor(r() * STRATA.length)];
  c.fillStyle = bandFill(c, base, b.cx - rx, b.cx + rx);
  c.fill();
  c.save();
  poly(c, pts);
  c.clip();
  const topY = baseY - hh;
  const tRy = rx * K * (b.flat ? 0.38 : 0.3);
  // Strata across the front, bowed toward the camera and dipping a little.
  const dip = (r() - 0.5) * 0.14;
  let yy = topY + tRy * 1.4;
  let bi = 0;
  while (yy < b.by + 2) {
    const hard = r() < 0.4;
    const th = hard ? 2.5 + r() * 3 : 3.5 + r() * 5;
    const col = bandColour(r, hard);
    const bow = (y0: number, x: number) => {
      const u = (x - b.cx) / rx;
      return (
        y0 + ry * 0.9 * Math.sqrt(Math.max(0, 1 - u * u)) + (x - b.cx) * dip
      );
    };
    const band: P[] = [];
    for (let i = 0; i <= 12; i++) {
      const x = b.cx - rx * 1.1 + (i / 12) * rx * 2.2;
      band.push([x, bow(yy, x)]);
    }
    for (let i = 12; i >= 0; i--) {
      const x = b.cx - rx * 1.1 + (i / 12) * rx * 2.2;
      band.push([x, bow(yy + th, x) + 0.4]);
    }
    poly(c, band);
    c.globalAlpha = 0.75;
    c.fillStyle = bandFill(c, col, b.cx - rx, b.cx + rx);
    c.fill();
    c.globalAlpha = 1;
    if (hard) {
      c.strokeStyle = "rgba(255,226,186,0.4)";
      c.lineWidth = 0.7;
      path(c, band.slice(0, 8));
      c.stroke();
      c.strokeStyle = "rgba(40,12,6,0.35)";
      c.lineWidth = 1.6;
      path(
        c,
        band.slice(13).map(([x, y2]) => [x, y2 + 1] as P),
      );
      c.stroke();
    }
    yy += th;
    bi++;
    if (bi > 30) break;
  }
  // The top face: lit, sand in its hollows.
  ellipse(
    c,
    b.cx - rx * 0.05,
    topY + tRy * 0.8,
    rx * (b.flat ? 0.88 : 0.7),
    tRy,
  );
  const tg = c.createLinearGradient(b.cx - rx, topY, b.cx + rx, topY + tRy * 2);
  tg.addColorStop(0, "rgba(246,212,172,0.95)");
  tg.addColorStop(0.6, "rgba(222,166,120,0.85)");
  tg.addColorStop(1, "rgba(190,120,80,0.4)");
  c.fillStyle = tg;
  c.fill();
  if (b.flat)
    blob(
      c,
      b.cx + rx * 0.2,
      topY + tRy,
      rx * 0.35,
      tRy * 0.5,
      [235, 210, 170],
      0.6,
    );
  // A crack, and pits weathered into it.
  for (let i = 0; i < Math.floor(b.w / 28) + (r() < 0.5 ? 1 : 0); i++)
    crack(
      c,
      r,
      b.cx + (r() - 0.5) * rx,
      topY + tRy * 1.3,
      hh * (0.4 + r() * 0.4),
    );
  for (let i = 0; i < b.w * 0.07; i++)
    pit(
      c,
      b.cx + (r() - 0.4) * rx * 1.5,
      topY + tRy * 2 + r() * (hh - tRy * 2),
      0.6 + r() * Math.min(2.4, b.w * 0.04),
    );
  for (let i = 0; i < b.w * b.h * 0.1; i++) {
    c.fillStyle = r() < 0.5 ? "rgba(255,228,192,0.25)" : "rgba(40,12,6,0.25)";
    c.fillRect(b.cx + (r() - 0.5) * b.w, topY + r() * (b.h + 2), 0.8, 0.7);
  }
  const ag = c.createLinearGradient(0, baseY - 5, 0, b.by);
  ag.addColorStop(0, "rgba(40,12,6,0)");
  ag.addColorStop(1, "rgba(40,12,6,0.35)");
  c.fillStyle = ag;
  c.fillRect(b.cx - rx * 1.2, baseY - 5, rx * 2.4, b.by - baseY + 6);
  c.restore();
  c.strokeStyle = "rgba(255,226,190,0.5)";
  c.lineWidth = 0.9;
  path(
    c,
    pts
      .slice(1, Math.ceil(n * 0.55))
      .map(([x, y2]) => [x + 0.5, y2 + 0.6] as P),
  );
  c.stroke();
  poly(c, pts);
  c.strokeStyle = "rgba(40,12,6,0.85)";
  c.lineWidth = 1.05;
  c.lineJoin = "round";
  c.stroke();
}

/** Which kind a block is: 0 tall pillars, 1 low rocks, 2 (any later block) a pillar. */
const kindOf = (index: number) => (index < 2 ? 0 : index < 4 ? 1 : 2);

/** A block's parts, back to front (from its footprint and index only). */
function partsOf(f: Rect, index: number): Part[] {
  const kind = kindOf(index);
  const m = index % 2 ? -1 : 1;
  const by = f.y + f.h,
    cx = f.x + f.w / 2;
  const S = 1000 + index * 97;
  if (kind === 0) {
    const sx = f.w / 80,
      sy = f.h / 100;
    return [
      {
        kind: "hoodoo",
        h: {
          cx: cx + m * -24 * sx,
          by: by - 22 * sy,
          rx: 11 * sx,
          top: f.y + 30 * sy,
          seed: S + 1,
          lean: m * -0.05,
        },
      },
      {
        kind: "hoodoo",
        h: {
          cx: cx + m * 5 * sx,
          by: by - 6 * sy,
          rx: 24 * sx,
          top: f.y + 15 * sy,
          seed: S + 2,
          lean: m * -0.09,
          cap: { w: 54 * sx, h: 15 * sy, dx: m * 4 * sx, over: m * 0.9 },
        },
      },
      { kind: "scrub", x: cx + m * -28 * sx, y: by - 3, s: 9 },
    ];
  }
  if (kind === 1) {
    const sx = f.w / 70,
      sy = f.h / 60;
    return [
      {
        kind: "boulder",
        b: {
          cx: cx + m * -22 * sx,
          by: by - 18 * sy,
          w: 20 * sx,
          h: 16 * sy,
          seed: S + 3,
          flat: false,
        },
      },
      {
        kind: "boulder",
        b: {
          cx: cx + m * -3 * sx,
          by: by - 5 * sy,
          w: 54 * sx,
          h: 44 * sy,
          seed: S + 1,
          flat: true,
        },
      },
      {
        kind: "boulder",
        b: {
          cx: cx + m * 24 * sx,
          by: by - 1,
          w: 22 * sx,
          h: 17 * sy,
          seed: S + 2,
          flat: false,
        },
      },
      { kind: "tuft", x: cx + m * -27 * sx, y: by - 2, s: 7 },
    ];
  }
  const sx = f.w / 60,
    sy = f.h / 70;
  return [
    {
      kind: "hoodoo",
      h: {
        cx: cx + m * -4 * sx,
        by: by - 5 * sy,
        rx: 18 * sx,
        top: f.y + 20 * sy,
        seed: S + 1,
        cap: { w: 32 * sx, h: 16 * sy, dx: m * 3 * sx, round: true },
      },
    },
    { kind: "barrel", x: cx + m * 21 * sx, y: by - 2, s: 9 },
  ];
}

/** Sand heaped soft against a rock's foot, fading into the floor; pebbles strewn on it. */
function footMound(c: Ctx, r: () => number, x0: number, x1: number, y: number) {
  const w = x1 - x0;
  for (let i = 0; i < 5; i++) {
    const u = 0.1 + (i / 4) * 0.8 + (r() - 0.5) * 0.08;
    const x = lerp(x0, x1, u);
    const rx = w * (0.16 + r() * 0.08),
      ry = 4 + r() * 3;
    blob(c, x, y - 2, rx, ry, [196, 158, 124], 0.85);
  }
  // Its sunward slope lit, the far side in shade.
  blob(c, lerp(x0, x1, 0.32), y - 4, w * 0.34, 4, [222, 190, 154], 0.45);
  blob(c, lerp(x0, x1, 0.8), y - 1, w * 0.22, 4, [140, 96, 70], 0.22);
  // A few wind ripples across it, and pebbles strewn about.
  c.strokeStyle = "rgba(120,80,56,0.18)";
  c.lineWidth = 0.6;
  for (let i = 0; i < 3; i++) {
    const x = lerp(x0 + w * 0.15, x1 - w * 0.15, r()),
      yy = y - 1 - r() * 3;
    c.beginPath();
    c.moveTo(x - 5, yy);
    c.quadraticCurveTo(x, yy - 1.2, x + 5, yy);
    c.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const x = lerp(x0 - 4, x1 + 4, r()),
      yy = y - 5 + r() * 7 + (r() - 0.5) * 2;
    if (r() < 0.75) pebble(c, x, yy, 0.9 + r() * 1.5, Math.floor(r() * 1e9));
    else stone(c, x, yy, 3 + r() * 3, 2.2 + r() * 2, Math.floor(r() * 1e9));
  }
}

function block(c: Ctx, f: Rect, index: number) {
  const r = rng(300 + index * 13);
  const by = f.y + f.h;
  const parts = partsOf(f, index);
  for (const p of parts) {
    if (p.kind === "hoodoo") hoodoo(c, p.h);
    else if (p.kind === "boulder") boulder(c, p.b);
  }
  // Sand heaped soft at the foot, the picture's front edge.
  footMound(c, r, f.x + 4, f.x + f.w - 4, by - 0.5);
  for (const p of parts) {
    if (p.kind === "barrel") barrel(c, r, p.x, p.y, p.s);
    else if (p.kind === "scrub") scrub(c, r, p.x, p.y, p.s);
    else if (p.kind === "tuft") tuft(c, r, p.x, p.y, p.s);
  }
}

/** A block's ground shadow (into one blurred layer): each part's footprint swept along the sun. */
function blockShadow(s: Ctx, f: Rect, index: number) {
  const by = f.y + f.h;
  ellipse(s, f.x + f.w / 2 + 4, by - 2, f.w * 0.55, 6);
  s.fill();
  const sweep = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    z: number,
    tr: number,
  ) => {
    const tx = cx + SUN.x * z,
      ty = cy + SUN.y * z;
    const pts: [number, number][] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
      pts.push([tx + Math.cos(a) * tr, ty + Math.sin(a) * tr * K * 0.6]);
    }
    poly(s, hull(pts));
    s.fill();
  };
  for (const p of partsOf(f, index)) {
    if (p.kind === "hoodoo") {
      const h = p.h;
      const baseY = h.by - h.rx * K * 0.5;
      const z = (baseY - h.top + (h.cap ? h.cap.h : h.rx * 0.8)) * 1.25;
      const tr = h.cap ? h.cap.w * 0.5 : h.rx * 0.6;
      sweep(h.cx, baseY, h.rx * 1.1, h.rx * K * 0.6, z, tr);
    } else if (p.kind === "boulder") {
      const b = p.b;
      const rx = b.w / 2;
      const baseY = b.by - rx * K * 0.42;
      sweep(b.cx, baseY, rx, rx * K * 0.5, b.h * 1.3, rx * 0.7);
    }
  }
}

// ───────────────────────────── floor ─────────────────────────────

type Band = { x: number; y: number; w: number; h: number; dir: number };
const bandsOf = (layout: CourtLayout): Band[] =>
  layout.hazards
    .filter((z: Hazard) => z.kind === "wind" && !!z.rect)
    .map((z: Hazard) => ({ ...z.rect!, dir: (z.push?.x ?? 0) < 0 ? -1 : 1 }));
/** How much of a band's loose sand lies at (x, y): 1 inside, a soft edge. */
function bandMask(b: Band, x: number, y: number) {
  if (x < b.x - 12 || x > b.x + b.w + 12 || y < b.y - 12 || y > b.y + b.h + 12)
    return 0;
  const dx = Math.min(x - b.x, b.x + b.w - x);
  const dy = Math.min(y - b.y, b.y + b.h - y);
  // A ragged, grainy edge: drift sand thinning out over the floor.
  const wob =
    (valueNoise(x / 30, y / 26, 81) - 0.5) * 8 +
    (valueNoise(x / 9, y / 5, 83) - 0.5) * 5 +
    (valueNoise(x / 2.2, y / 2.2, 87) - 0.5) * 3;
  return smooth(-2, 10, Math.min(dx * 0.8, dy) + wob);
}

/** The trodden paths, in world px (the half-turn twins added below). */
const HALF_PATHS: P[][] = [
  [
    [44, 468],
    [150, 460],
    [260, 450],
  ],
  [
    [260, 450],
    [370, 456],
    [446, 498],
    [530, 512],
    [630, 494],
    [716, 462],
    [800, 450],
  ],
  [
    [260, 250],
    [330, 298],
    [420, 326],
    [530, 340],
    [630, 360],
    [716, 404],
    [800, 450],
  ],
  [
    [260, 650],
    [330, 604],
    [396, 556],
    [446, 500],
  ],
  [
    [70, 150],
    [170, 200],
    [260, 250],
  ],
  [
    [70, 770],
    [170, 706],
    [260, 650],
  ],
];
const PATHS: P[][] = [
  ...HALF_PATHS,
  ...HALF_PATHS.map((pl) => pl.map(([x, y]) => [W - x, H - y] as P)),
];
const STARTS: readonly P[] = [
  [260, 450],
  [1340, 450],
  [260, 250],
  [1340, 250],
  [260, 650],
  [1340, 650],
];
const ORBS: readonly P[] = [
  [800, 370],
  [800, 530],
];
const SEGS = PATHS.flatMap((pl) =>
  pl.slice(1).map((b, i) => {
    const a = pl[i];
    return {
      ax: a[0],
      ay: a[1],
      bx: b[0],
      by: b[1],
      x0: Math.min(a[0], b[0]) - 32,
      x1: Math.max(a[0], b[0]) + 32,
      y0: Math.min(a[1], b[1]) - 32,
      y1: Math.max(a[1], b[1]) + 32,
    };
  }),
);
/** How trodden the sand is (0..1): the paths and the start areas. */
function trod(x: number, y: number) {
  let w = 0;
  for (const s of SEGS) {
    if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
    const d =
      segD(x, y, s.ax, s.ay, s.bx, s.by) / (14 + 5 * Math.sin(x / 70 + y / 50));
    if (d < 1.4) w = Math.max(w, smooth(1.4, 0.35, d));
  }
  if (x < 420 || x > 1180)
    for (const [sx, sy] of STARTS) {
      const qx = (x - sx) / 66,
        qy = (y - sy) / 46;
      const d = Math.sqrt(qx * qx + qy * qy);
      if (d < 1.2) w = Math.max(w, smooth(1.2, 0.4, d) * 0.65);
    }
  return w * (0.72 + 0.28 * valueNoise(x / 30, y / 20, 13));
}

/** Patches of cracked hardpan (world px, radius); their half-turn twins too. */
const HALF_PANS: [number, number, number][] = [
  [160, 800, 85],
  [560, 812, 55],
  [430, 100, 55],
];
const PANS = [
  ...HALF_PANS,
  ...HALF_PANS.map(
    ([x, y, r]) => [W - x, H - y, r] as [number, number, number],
  ),
];
function hardpan(x: number, y: number) {
  let w = 0;
  for (const [px, py, r] of PANS) {
    const dx = (x - px) / r,
      dy = (y - py) / (r * 0.72);
    if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) continue;
    const d =
      Math.sqrt(dx * dx + dy * dy) +
      (valueNoise(x / 36, y / 36, 51) - 0.5) * 0.5;
    w = Math.max(w, smooth(1, 0.72, d));
  }
  return w;
}

/**
 * The low drift ridge along the court's left, right and front edges (0..1):
 * its crest a little inside the edge, so the edge itself falls on its gentle
 * outer slope and the floor and the ground round it meet without a step.
 */
function berm(x: number, y: number) {
  if (x > 80 && x < W - 80 && y < H - 80) return 0;
  if (y < WALL_FOOT) return 0;
  const d = Math.min(x, W - x, H - y) - 15;
  if (d > 64) return 0;
  return (
    Math.exp(-((d / (d < 0 ? 20 : 30)) ** 2)) *
    (0.75 + 0.5 * valueNoise(x / 40, y / 40, 85))
  );
}

/** The sand's surface height (broad swells and the edge ridge). */
const relief = (x: number, y: number) =>
  valueNoise(x / 240, y / 110, 31) * 0.6 +
  valueNoise(x / 90 + y / 260, y / 38, 33) * 0.25 +
  berm(x, y) * 0.18;

/** A wind ripple's profile over one wavelength: a gentle stoss, a steep lee at s. */
function ripH(p: number, s: number) {
  const f = p - Math.floor(p);
  const t = f < s ? f / s : (1 - f) / (1 - s);
  return t * t * (3 - 2 * t);
}

// The colour being worked on (kept in module scope so the hot loops allocate little).
let CR = 0,
  CG = 0,
  CB = 0;
/** How strong the fine ripples are at the last texel (for the fine pass). */
let AMP_F = 0;
function tint(c: RGB, t: number) {
  if (t <= 0) return;
  CR += (c[0] - CR) * t;
  CG += (c[1] - CG) * t;
  CB += (c[2] - CB) * t;
}
function rampTo(stops: readonly RGB[], t: number) {
  const x = clamp01(t) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  const f = x - i,
    a = stops[i],
    b = stops[i + 1];
  CR = a[0] + (b[0] - a[0]) * f;
  CG = a[1] + (b[1] - a[1]) * f;
  CB = a[2] + (b[2] - a[2]) * f;
}
const IRON: RGB = hex("#b8765a"),
  PALE: RGB = hex("#d8c09e"),
  WARM_LIGHT: RGB = [255, 236, 206],
  COOL_SHADE: RGB = [104, 66, 70],
  EDGE_DARK: RGB = [86, 48, 36];
/** The bands' sand: the floor's tan, a little lighter. */
const DRIFT_BAND: RGB[] = DRIFT.map((d) => mix(d, hex("#bf9672"), 0.34));
/**
 * Pairs of ripple dislocations along a band (x, top, bottom): between each
 * pair an extra crest runs, so ripples fork and end as real ones do.
 */
const DISLOC = new Map<string, [number, number, number][]>();
function dislocations(b: Band) {
  const key = `${b.x},${b.y},${b.w},${b.h}`;
  let list = DISLOC.get(key);
  if (!list) {
    const r = rng(1601 + b.y);
    list = [];
    for (let x = b.x + 20 + r() * 40; x < b.x + b.w - 20; x += 40 + r() * 70) {
      const y1 = b.y + 6 + r() * (b.h - 30);
      list.push([x, y1, Math.min(b.y + b.h + 20, y1 + 16 + r() * 40)]);
    }
    DISLOC.set(key, list);
  }
  return list;
}

/** sandColor's answer (reused: read it before the next call). */
const SC_OUT: RGB = [0, 0, 0];
/** A clear texel, and rippleShade's reused answer. */
const CLEAR: [number, number, number, number] = [0, 0, 0, 0];
const RS_OUT: [number, number, number, number] = [0, 0, 0, 0];
function rgba(r: number, g: number, b: number, a: number) {
  RS_OUT[0] = r;
  RS_OUT[1] = g;
  RS_OUT[2] = b;
  RS_OUT[3] = a;
  return RS_OUT;
}

/**
 * The sand's broad colour at (x, y), given how its swell faces the light
 * (`litC`): everything but the fine ripples (see rippleShade). `court`: the
 * court's own marks (paths, hardpan, ripple fields, the bands).
 */
function sandColor(
  x: number,
  y: number,
  litC: number,
  bands: readonly Band[],
  court: boolean,
): RGB {
  const inCourt = court && x > -30 && x < W + 30 && y < H + 30;
  const tr = inCourt ? trod(x, y) : 0;
  const hp = inCourt ? hardpan(x, y) : 0;
  let bm = 0,
    bi = -1;
  for (let i = 0; i < bands.length; i++) {
    const m = bandMask(bands[i], x, y);
    if (m > bm) {
      bm = m;
      bi = i;
    }
  }
  const n =
    valueNoise(x / 330, y / 230, 3) * 0.62 +
    valueNoise(x / 150, y / 105, 4) * 0.38;
  // Big, old ripples everywhere.
  const p2 = (0.3 * x + y) / 40 + 3 * valueNoise(x / 300, y / 220, 45);
  const a2 = 0.05 + 0.1 * n;
  const litR = ((ripH(p2 + 0.03, 0.62) - ripH(p2, 0.62)) / 0.03) * a2 * 0.15;
  // Where fine wind ripples lie across the court (none on the paths and hardpan).
  const ox = Math.max(0, -x, x - W),
    oy = Math.max(0, y - H);
  const out = Math.sqrt(ox * ox + oy * oy);
  const bmr = berm(x, y);
  AMP_F =
    out > 170 || y < 30
      ? 0
      : 0.9 *
        smooth(0.34, 0.62, valueNoise(x / 170, y / 120, 41)) *
        (1 - smooth(60, 170, out)) *
        smooth(4, 34, Math.abs(Math.min(x, W - x, H - y))) *
        smooth(30, 60, y) *
        (1 - tr * 0.92) *
        (1 - hp) *
        (1 - bm) *
        (1 - Math.min(1, bmr * 1.3));
  let t = 0.5 + (n - 0.5) * 0.3 + clamp(litC * 1.6, -0.16, 0.16) + litR;
  t = lerp(t, 0.44, tr * 0.5);
  rampTo(SAND, t);
  // Iron-red and pale patches.
  const iron = valueNoise(x / 210 + 5, y / 160, 9);
  tint(IRON, clamp01((iron - 0.6) * 3) * 0.22);
  tint(PALE, clamp01((0.4 - iron) * 3) * 0.18);
  tint(TROD, tr * 0.45);
  if (hp > 0) {
    const r0 = CR,
      g0 = CG,
      b0 = CB;
    rampTo(
      HARDPAN,
      0.55 +
        (valueNoise(x / 14, y / 14, 53) - 0.5) * 0.25 +
        clamp(litC, -0.1, 0.1),
    );
    const k = hp * 0.85;
    CR = r0 + (CR - r0) * k;
    CG = g0 + (CG - g0) * k;
    CB = b0 + (CB - b0) * k;
  }
  if (bmr > 0) tint(DRIFT[2], bmr * 0.12);
  if (bi >= 0 && bm > 0.001) {
    const band = bands[bi];
    const u = (x - band.x) / band.w;
    const down = band.dir < 0 ? 1 - u : u;
    const tb =
      0.42 +
      clamp(litC * 1.3, -0.15, 0.15) +
      (valueNoise(x / 90, y / 30, 61) - 0.5) * 0.12 +
      (down - 0.5) * 0.08;
    const r0 = CR,
      g0 = CG,
      b0 = CB;
    rampTo(DRIFT_BAND, tb);
    CR = r0 + (CR - r0) * bm;
    CG = g0 + (CG - g0) * bm;
    CB = b0 + (CB - b0) * bm;
  }
  // The afternoon light: warm from the upper left, a little dimmer to the lower right.
  const g = (x * 0.6 + y) / (W * 0.6 + H);
  tint(WARM_LIGHT, clamp01(0.5 - g) * 0.2);
  tint(COOL_SHADE, clamp01(g - 0.5) * 0.18);
  const vx = (x - 800) / 980,
    vy = (y - 470) / 640;
  tint(EDGE_DARK, smooth(0.62, 1.35, Math.sqrt(vx * vx + vy * vy)) * 0.22);
  SC_OUT[0] = CR;
  SC_OUT[1] = CG;
  SC_OUT[2] = CB;
  return SC_OUT;
}

/**
 * The fine ripples' light and shade at (x, y), laid over the broad colour:
 * `amp` of the court's ripple fields, `bm` of band `band` (its ripples run
 * across its wind, the steep lee face downwind).
 */
function rippleShade(
  x: number,
  y: number,
  amp: number,
  bm: number,
  band: Band | undefined,
): [number, number, number, number] {
  let lum = 0,
    dark = 0;
  if (amp > 0.01) {
    const p = (0.42 * x + y) / 14 + 2.6 * valueNoise(x / 130, y / 90, 43);
    lum += ((ripH(p + 0.04, 0.66) - ripH(p, 0.66)) / 0.04) * amp * 0.022;
  }
  if (band && bm > 0.01) {
    const s = band.dir < 0 ? 0.3 : 0.7;
    // The spacing drifts along the band (slow noise in the phase), and
    // dislocation pairs fork crests.
    let p =
      x / 9 +
      7 * valueNoise(x / 190, y / 70, 69) +
      1.9 * valueNoise(x / 70, y / 20, 63) +
      0.5 * valueNoise(x / 24, y / 8, 65);
    for (const [dx0, y1, y2] of dislocations(band)) {
      const ddx = x - dx0;
      if (ddx > 150 || ddx < -150) continue;
      p += (Math.atan2(y - y1, ddx) - Math.atan2(y - y2, ddx)) * 0.159;
    }
    const hb = ripH(p, s);
    const d = (ripH(p + 0.04, s) - hb) / 0.04;
    const st = valueNoise(x / 120, y / 4.2, 67);
    const ampV = 0.45 + 0.8 * valueNoise(x / 110, y / 36, 71);
    lum += (d * 0.03 * ampV + (st - 0.5) * 0.12) * bm;
    // Heavy dark grains settle in the troughs.
    dark += Math.pow(1 - hb, 4) * 0.2 * bm * ampV;
  }
  if (lum > 0) {
    const a = Math.min(1, lum * 1.7);
    return dark > a * 0.5
      ? rgba(80, 50, 32, Math.round(Math.min(1, dark - a * 0.5) * 255))
      : rgba(248, 226, 192, Math.round(a * 255));
  }
  return rgba(74, 42, 26, Math.round(Math.min(1, -lum * 0.9 + dark) * 255));
}

/**
 * Sand over a world rect, texel by texel at `cell` px: the swell worked out
 * once per texel, its light from the neighbours. `skip` leaves texels clear.
 * With `fine`, the ripples are laid over it at `fine` px per texel.
 */
function sandField(c: Ctx, ...args: Parameters<typeof prepareSandField>) {
  finish(prepareSandField(...args))(c);
}
/**
 * sandField's pure work over frames (Prepare): the field's texels in
 * `parts`, then its ripples', then each band's, then the drawing of all
 * three in that order.
 */
function* prepareSandField(
  x0: number,
  y0: number,
  w: number,
  h: number,
  cell: number,
  bands: readonly Band[],
  skip?: (x: number, y: number) => boolean,
  court = true,
  fine = 0,
  parts = 1,
): Prepare {
  const tw = Math.max(1, Math.ceil(w / cell)),
    th = Math.max(1, Math.ceil(h / cell));
  const hw = tw + 2;
  const hts = new Float32Array(hw * (th + 2));
  for (let j = -1; j <= th; j++)
    for (let i = -1; i <= tw; i++) {
      const x = x0 + (i + 0.5) * cell,
        y = y0 + (j + 0.5) * cell;
      let v = relief(x, y);
      for (const b of bands) v += bandMask(b, x, y) * 0.3;
      hts[(j + 1) * hw + i + 1] = v;
    }
  const amp = new Float32Array(tw * th);
  const k = 14 / (2 * cell);
  const field = yield* texelStages(x0, y0, w, h, cell, parts, (x, y) => {
    if (skip && skip(x, y)) return CLEAR;
    const i = Math.min(tw - 1, Math.floor((x - x0) / cell)) + 1,
      j = Math.min(th - 1, Math.floor((y - y0) / cell)) + 1;
    const gx = hts[j * hw + i + 1] - hts[j * hw + i - 1],
      gy = hts[(j + 1) * hw + i] - hts[(j - 1) * hw + i];
    const lit = -(gx * LX + gy * LY) * k;
    const col = sandColor(x, y, lit, bands, court);
    const q = (j - 1) * tw + i - 1;
    amp[q] = AMP_F;
    return col;
  });
  if (!fine) return (c) => drawTexels(c, field);
  yield;
  /** A coarse field read back smoothly at (x, y). */
  const read = (a: Float32Array, x: number, y: number) => {
    const u = clamp((x - x0) / cell - 0.5, 0, tw - 1.001),
      v = clamp((y - y0) / cell - 0.5, 0, th - 1.001);
    const i = Math.floor(u),
      j = Math.floor(v);
    const fu = u - i,
      fv = v - j;
    const i1 = Math.min(tw - 1, i + 1),
      j1 = Math.min(th - 1, j + 1);
    const a0 = a[j * tw + i] + (a[j * tw + i1] - a[j * tw + i]) * fu,
      a1 = a[j1 * tw + i] + (a[j1 * tw + i1] - a[j1 * tw + i]) * fu;
    return a0 + (a1 - a0) * fv;
  };
  // The court's ripple fields, then each band's finer ripples.
  const ripples = yield* texelStages(x0, y0, w, h, fine, parts, (x, y) => {
    const a = read(amp, x, y);
    if (a < 0.01) return CLEAR;
    return rippleShade(x, y, a, 0, undefined);
  });
  yield;
  const bandRipples: Texels[] = [];
  for (const b of bands) {
    const bx0 = Math.max(x0, b.x - 12),
      by0 = Math.max(y0, b.y - 12),
      bx1 = Math.min(x0 + w, b.x + b.w + 12),
      by1 = Math.min(y0 + h, b.y + b.h + 12);
    if (bx1 <= bx0 || by1 <= by0) continue;
    bandRipples.push(
      yield* texelStages(
        bx0,
        by0,
        bx1 - bx0,
        by1 - by0,
        fine * 0.7,
        1,
        (x, y) => {
          const m = bandMask(b, x, y);
          if (m < 0.01) return CLEAR;
          return rippleShade(x, y, 0, m, b);
        },
      ),
    );
  }
  return (c) => {
    drawTexels(c, field);
    drawTexels(c, ripples);
    for (const t of bandRipples) drawTexels(c, t);
  };
}

/** Value noise that repeats every px cells across and py down. */
function wrapNoise(x: number, y: number, px: number, seed: number, py = px) {
  const xi = Math.floor(x),
    yi = Math.floor(y);
  const xf = x - xi,
    yf = y - yi;
  const u = xf * xf * (3 - 2 * xf),
    v = yf * yf * (3 - 2 * yf);
  const X = (i: number) => ((i % px) + px) % px,
    Y = (j: number) => ((j % py) + py) % py;
  const a = hash(X(xi), Y(yi), seed),
    b = hash(X(xi + 1), Y(yi), seed),
    cc = hash(X(xi), Y(yi + 1), seed),
    d = hash(X(xi + 1), Y(yi + 1), seed);
  return a + (b - a) * u + (cc - a) * v + (a - b - cc + d) * u * v;
}
/** Grain: the sand's fine grit, a tile laid over a rect as a pattern. */
function grain(c: Ctx, x: number, y: number, w: number, h: number, a = 1) {
  const T = 198;
  const t = c.getTransform();
  const k = Math.hypot(t.a, t.b) || 1;
  const cv = document.createElement("canvas");
  cv.width = cv.height = Math.ceil(T * k);
  const g = cv.getContext("2d")!;
  g.scale(cv.width / T, cv.height / T);
  texture(g, 0, 0, T, T, 1, (gx, gy) => {
    const v =
      (wrapNoise(gx / 1.3, gy / 1.3, 152, 21) - 0.5) * 0.3 +
      (wrapNoise(gx / 7, gy / 5, 28, 23, 40) - 0.5) * 0.1;
    return v > 0
      ? [255, 242, 220, Math.min(255, v * 260 * a)]
      : [90, 52, 32, Math.min(255, -v * 260 * a)];
  });
  const pat = c.createPattern(cv, "repeat")!;
  pat.setTransform(new DOMMatrix([T / cv.width, 0, 0, T / cv.height, 0, 0]));
  c.fillStyle = pat;
  c.fillRect(x, y, w, h);
  cv.width = cv.height = 0;
}

/** Mud cracks over a hardpan patch: curled plates with dark gaps, faded at its edge. */
function crackPatch(c: Ctx, px: number, py: number, rad: number, seed: number) {
  const R = rad * 1.05,
    RY = rad * 0.72 * 1.05;
  const t = c.getTransform();
  const k = Math.hypot(t.a, t.b) || 1;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(2 * R * k);
  cv.height = Math.ceil(2 * RY * k);
  const g = cv.getContext("2d")!;
  g.scale(k, k);
  g.translate(-(px - R), -(py - RY));
  const r = rng(seed);
  const S = 11;
  const cols = Math.ceil((2 * R) / S) + 2,
    rows = Math.ceil((2 * RY) / (S * 0.8)) + 2;
  const V: P[][] = [];
  for (let j = 0; j < rows; j++) {
    const row: P[] = [];
    for (let i = 0; i < cols; i++)
      row.push([
        px - R - S + (i + (j % 2) * 0.5) * S + (r() - 0.5) * S * 0.6,
        py - RY - S * 0.5 + j * S * 0.8 + (r() - 0.5) * S * 0.45,
      ]);
    V.push(row);
  }
  const edges: [P, P][] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = V[j][i];
      if (i + 1 < cols && r() < 0.62) edges.push([a, V[j][i + 1]]);
      if (j + 1 < rows) {
        const l = j % 2 ? i : i - 1,
          rr = j % 2 ? i + 1 : i;
        if (l >= 0 && r() < 0.85) edges.push([a, V[j + 1][l]]);
        if (rr < cols && r() < 0.85) edges.push([a, V[j + 1][rr]]);
      }
    }
  // Plate tones.
  const tones = [new Path2D(), new Path2D()];
  for (let i = 0; i < rad * 2; i++) {
    const x = px + (r() - 0.5) * 2 * R,
      y = py + (r() - 0.5) * 2 * RY;
    const rx = 3 + r() * 5,
      ry = 2 + r() * 3;
    const tp = tones[r() < 0.5 ? 0 : 1];
    tp.moveTo(x + rx, y);
    tp.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  }
  g.fillStyle = "rgba(240,212,180,0.16)";
  g.fill(tones[0]);
  g.fillStyle = "rgba(130,80,54,0.12)";
  g.fill(tones[1]);
  g.lineCap = "round";
  g.lineJoin = "round";
  const mids = edges.map(([a, b]) => {
    const mx = (a[0] + b[0]) / 2 + (r() - 0.5) * 2.4,
      my = (a[1] + b[1]) / 2 + (r() - 0.5) * 2.4;
    return [a, [mx, my] as P, b] as const;
  });
  const draw = (dx: number, dy: number, lw: number, col: string) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    for (const [a, m, b] of mids) {
      g.moveTo(a[0] + dx, a[1] + dy);
      g.quadraticCurveTo(m[0] + dx, m[1] + dy, b[0] + dx, b[1] + dy);
    }
    g.stroke();
  };
  draw(0.4, 0.5, 2, "rgba(120,70,44,0.18)");
  draw(0, 0, 0.95, "rgba(92,52,32,0.62)");
  draw(0.75, 0.8, 0.5, "rgba(255,236,210,0.5)");
  // Fade to nothing at the patch's edge.
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "destination-in";
  g.translate(cv.width / 2, cv.height / 2);
  g.scale(1, cv.height / cv.width);
  const rg = g.createRadialGradient(0, 0, 0, 0, 0, cv.width / 2);
  rg.addColorStop(0, "rgba(0,0,0,1)");
  rg.addColorStop(0.62, "rgba(0,0,0,0.85)");
  rg.addColorStop(0.9, "rgba(0,0,0,0)");
  g.fillStyle = rg;
  g.fillRect(-cv.width / 2, -cv.width / 2, cv.width, cv.width);
  c.drawImage(cv, px - R, py - RY, cv.width / k, cv.height / k);
  cv.width = cv.height = 0;
}

/** The bands at rest: drift tongues, sand tails behind pebbles, streaks along the wind. */
function bandDetails(c: Ctx, bands: readonly Band[]) {
  for (const b of bands) {
    const r = rng(500 + b.y);
    const dir = b.dir;
    c.save();
    c.beginPath();
    c.rect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
    c.clip();
    // Long faint streaks of finer sand along the wind.
    c.lineCap = "round";
    for (let i = 0; i < 90; i++) {
      const x = b.x + r() * b.w,
        y = b.y + 6 + r() * (b.h - 12),
        l = 14 + r() * 40;
      c.strokeStyle =
        r() < 0.65 ? "rgba(250,232,204,0.1)" : "rgba(130,90,60,0.1)";
      c.lineWidth = 0.6 + r() * 0.8;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        x + (dir * l) / 2,
        y + (r() - 0.5) * 2,
        x + dir * l,
        y + (r() - 0.5) * 1.5,
      );
      c.stroke();
    }
    // Drift tongues.
    for (let i = 0; i < 12; i++) {
      const x = b.x + 50 + r() * (b.w - 100),
        y = b.y + 14 + r() * (b.h - 28);
      tongue(c, x, y, 50 + r() * 100, 3 + r() * 5, dir, 0.16 + r() * 0.18);
    }
    // Pebbles and small rocks, each with its tail of sand downwind.
    for (let i = 0; i < 46; i++) {
      const x = b.x + 18 + r() * (b.w - 36),
        y = b.y + 10 + r() * (b.h - 20),
        s = 1.2 + r() * r() * 4.2,
        seed = Math.floor(r() * 1e9);
      sandTail(c, x, y, s, dir, r);
      if (s > 3.6) stone(c, x, y, s * 2, s * 1.4, seed);
      else pebble(c, x, y, s, seed);
    }
    // The downwind end piled into low drifts.
    const ex = dir < 0 ? b.x + 34 : b.x + b.w - 34;
    for (let i = 0; i < 5; i++) {
      const y = b.y + 12 + (i / 4) * (b.h - 24) + (r() - 0.5) * 6;
      tongue(
        c,
        ex + (r() - 0.5) * 14,
        y,
        36 + r() * 20,
        5 + r() * 3,
        dir,
        0.22,
      );
    }
    c.restore();
  }
}

/** Boot prints along the paths: a few walkers each, some half filled by sand. */
function footprints(c: Ctx, blocks: readonly Rect[], bands: readonly Band[]) {
  const r = rng(71);
  const blocked = (x: number, y: number) =>
    blocks.some(
      (f) =>
        x > f.x - 4 && x < f.x + f.w + 4 && y > f.y - 4 && y < f.y + f.h + 4,
    ) || bands.some((b) => bandMask(b, x, y) > 0.2);
  for (const pl of PATHS) {
    const walkers = 1 + Math.floor(r() * 2);
    for (let wk = 0; wk < walkers; wk++) {
      const off = (r() - 0.5) * 14;
      let side = 1;
      for (let i = 1; i < pl.length; i++) {
        const [ax, ay] = pl[i - 1],
          [bx, by] = pl[i];
        const len = Math.hypot(bx - ax, by - ay);
        const ux = (bx - ax) / len,
          uy = (by - ay) / len;
        const a = Math.atan2(uy, ux);
        for (let d = r() * 12; d < len; d += 11 + r() * 2) {
          side = -side;
          const x = ax + ux * d - uy * (off + side * 3.2),
            y = ay + uy * d + ux * (off + side * 3.2);
          if (blocked(x, y) || r() < 0.25) continue;
          const fade = 0.5 + r() * 0.5;
          c.save();
          c.translate(x, y);
          c.rotate(a);
          c.scale(1, 0.8);
          ellipse(c, -0.3, -0.3, 2.8, 1.25);
          c.fillStyle = `rgba(92,58,36,${0.22 * fade})`;
          c.fill();
          ellipse(c, 0.5, 0.6, 2.2, 0.8);
          c.fillStyle = `rgba(255,240,215,${0.16 * fade})`;
          c.fill();
          c.restore();
        }
      }
    }
  }
}

/** The things lying on the floor: pebbles, stones, scrub, grass, cacti, bones. */
function floorProps(c: Ctx, blocks: readonly Rect[], bands: readonly Band[]) {
  const nearBlock = (x: number, y: number, m: number) =>
    blocks.some(
      (f) =>
        x > f.x - m &&
        x < f.x + f.w + m + 34 &&
        y > f.y - m &&
        y < f.y + f.h + m,
    );
  const inBand = (x: number, y: number, m: number) =>
    bands.some(
      (b) =>
        x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m,
    );
  const open = (x: number, y: number, m: number) =>
    x > 28 + m &&
    x < W - 28 - m &&
    y > 46 + m &&
    y < H - 28 - m &&
    !nearBlock(x, y, m) &&
    !inBand(x, y, 6 + m) &&
    ORBS.every(([ox, oy]) => Math.hypot(x - ox, y - oy) > 44 + m) &&
    STARTS.every(([sx, sy]) => Math.hypot((x - sx) / 1.3, y - sy) > 36 + m);
  /** The open middle between the bands: kept plain. */
  const middle = (x: number, y: number) =>
    Math.hypot((x - 800) / 1.6, y - 450) < 150;
  const r = rng(73);
  // Pebbles, thicker in loose clusters.
  for (let i = 0; i < 1100; i++) {
    const x = r() * W,
      y = r() * H,
      s = 0.8 + r() * r() * 3,
      seed = Math.floor(r() * 1e9);
    if (!open(x, y, 0)) continue;
    const cl = valueNoise(x / 120, y / 100, 75);
    if (r() > cl * 1.3) continue;
    if (trod(x, y) > 0.45 && r() < 0.85) continue;
    if (middle(x, y) && r() < 0.75) continue;
    pebble(c, x, y, s, seed);
  }
  // Stones.
  for (let i = 0; i < 90; i++) {
    const x = r() * W,
      y = r() * H,
      s = 4 + r() * r() * 7,
      seed = Math.floor(r() * 1e9);
    if (!open(x, y, 6) || trod(x, y) > 0.2 || middle(x, y)) continue;
    stone(c, x, y, s * 1.5, s, seed);
  }
  // Scrub and grass.
  for (let i = 0; i < 140; i++) {
    const x = r() * W,
      y = r() * H,
      k = r(),
      s = r(),
      seed = Math.floor(r() * 1e9);
    if (!open(x, y, 12) || trod(x, y) > 0.15 || middle(x, y)) continue;
    if (hardpan(x, y) > 0.5 && k < 0.6) continue;
    const rr = rng(seed);
    if (k < 0.45) scrub(c, rr, x, y, 7 + s * 7);
    else tuft(c, rr, x, y, 5 + s * 5);
  }
  // A few cacti and bleached bones, placed (their half-turn twins too):
  // kind (0 barrel, 1 prickly pear, 2 skull, 3 bone), x, y, size.
  const placed: [number, number, number, number][] = [
    [0, 92, 316, 13],
    [0, 340, 846, 11],
    [1, 52, 628, 20],
    [1, 590, 52, 18],
    [2, 128, 566, 13],
    [3, 150, 584, 9],
    [3, 108, 590, 7],
    [0, 980, 862, 10],
  ];
  const all = [
    ...placed,
    ...placed.map(
      ([k, x, y, s]) =>
        [k, W - x, H - y, s] as [number, number, number, number],
    ),
  ].sort((a, b) => a[2] - b[2]);
  const rp = rng(77);
  for (const [k, x, y, s] of all) {
    if (k === 0) barrel(c, rp, x, y, s);
    else if (k === 1) pricklyPear(c, rp, x, y, s);
    else if (k === 2) skull(c, x, y, s, (rp() - 0.5) * 0.8);
    else bone(c, x, y, s, rp() * Math.PI);
  }
}

// ── the court's edges: drifts of sand with stones along them ──

const DRIFTS: DriftLook = {
  sun: hex("#f6d9ac"),
  shade: hex("#4d2412"),
  sunAlpha: 0.62,
  shadeAlpha: 0.56,
};

/** Stones along the left, right and front edges (world px): x, y, size, seed. */
const EDGE_STONES: [number, number, number, number][] = (() => {
  const list: [number, number, number, number][] = [];
  const r = rng(1301);
  const edge = (ax: number, ay: number, bx: number, by: number) => {
    const len = Math.hypot(bx - ax, by - ay);
    const ux = (bx - ax) / len,
      uy = (by - ay) / len;
    for (let d = r() * 10; d < len; d += 6 + r() * 22) {
      const off = (r() + r() + r() - 1.5) * 12 - 13;
      const s = 1.2 + r() * r() * 5 + (r() < 0.06 ? 4 : 0);
      list.push([
        ax + ux * d - uy * off,
        ay + uy * d + ux * off,
        s,
        Math.floor(r() * 1e9),
      ]);
    }
  };
  edge(0, WALL_FOOT + 16, 0, H);
  edge(0, H, W, H);
  edge(W, H, W, WALL_FOOT + 16);
  return list.sort((a, b) => a[1] - b[1]);
})();
function edgeStones(c: Ctx, x0: number, x1: number, y0: number, y1: number) {
  for (const [x, y, s, seed] of EDGE_STONES) {
    if (x < x0 - 12 || x > x1 + 12 || y < y0 - 12 || y > y1 + 12) continue;
    if (s > 4.5) stone(c, x, y, s * 1.6, s * 1.1, seed);
    else pebble(c, x, y, s, seed);
  }
}

/**
 * The floor's last px along its left, right and front edges, cross-faded
 * into the ground round the court as the surround paints it (no court marks,
 * no fine ripples, its softer texture), so the edge shows no line.
 */
function edgeFade(c: Ctx) {
  const E = 26,
    cl = 4;
  const lit = (x: number, y: number) =>
    -(
      (relief(x + cl, y) - relief(x - cl, y)) * LX +
      (relief(x, y + cl) - relief(x, y - cl)) * LY
    ) *
    (14 / (2 * cl));
  const fade = (x: number, y: number) => {
    const d = Math.min(x, W - x, H - y);
    if (d > E) return CLEAR;
    const col = sandColor(x, y, lit(x, y), [], false);
    const a = Math.round((1 - smooth(0, E, d)) * 235);
    return rgba(col[0], col[1], col[2], a);
  };
  texture(c, 0, WALL_FOOT, E, H - WALL_FOOT, cl, fade);
  texture(c, W - E, WALL_FOOT, E, H - WALL_FOOT, cl, fade);
  texture(c, E, H - E, W - 2 * E, E, cl, fade);
  // The surround's grain, a little softer, over the faded rim.
  c.save();
  c.beginPath();
  c.rect(0, 0, E * 0.6, H);
  c.rect(W - E * 0.6, 0, E * 0.6, H);
  c.rect(0, H - E * 0.6, W, E * 0.6);
  c.clip();
  grain(c, 0, 0, W, H, 0.45);
  c.restore();
}

/**
 * The floor's pure work over frames (Prepare): the sand's texels, its
 * ripples' and its bands', in parts. Painted in one go the floor was the
 * largest picture of any court (1.25–1.5 s at a 6x CPU throttle).
 */
function* prepareFloor(layout: CourtLayout): Prepare {
  const blocks = layout.obstacles;
  const bands = bandsOf(layout);
  const sand = yield* prepareSandField(
    0,
    0,
    W,
    H,
    6,
    bands,
    undefined,
    true,
    2,
    2,
  );
  return (c) => drawFloor(c, blocks, bands, sand);
}
function drawFloor(
  c: Ctx,
  blocks: CourtLayout["obstacles"],
  bands: readonly Band[],
  sand: Draw,
) {
  sand(c);
  grain(c, 0, 0, W, H);
  edgeFade(c);
  PANS.forEach(([x, y, r], i) => crackPatch(c, x, y, r, 1401 + i * 7));
  footprints(c, blocks, bands);
  bandDetails(c, bands);
  floorProps(c, blocks, bands);
  shadowLayer(
    c,
    (s) => {
      blocks.forEach((f, i) => blockShadow(s, f, i));
      // The ledge behind.
      s.fillRect(-20, 0, W + 40, WALL_FOOT + SUN.y * 50 + 6);
    },
    0.5,
    undefined,
    SHADE_TINT,
  );
  // Contact shade right where each block meets the sand.
  for (const f of blocks) {
    blob(c, f.x + f.w / 2, f.y + f.h - 1, f.w * 0.6, 4, [60, 24, 12], 0.4);
    blob(c, f.x + f.w / 2 + 6, f.y + f.h + 1, f.w * 0.7, 7, [60, 24, 12], 0.18);
  }
  courtDrifts(c, DRIFTS, 2);
  edgeStones(c, 0, W, 0, H);
  wall(c, 0, W, 0, WALL_FOOT + 12);
  footDrifts(c, 0, W);
}

// ───────────────────────────── round the court ─────────────────────────────
// All painted in world coordinates (each strip translates its canvas), so
// stands, beyond, apron and surround are one picture.

const STANDS_H = 96,
  BEYOND_H = 192,
  APRON_H = 96;
const TOP = -STANDS_H - BEYOND_H;
/** The backdrop's texture cells are multiplied by this (coarser in the half-density surround). */
let cell = 1;

// The ledge: a sandstone face from its lip down to its foot, under a sandy shelf.
const lipY = skyline(
  (x) =>
    -32 + 3 * Math.sin(x / 97 + 0.7) + (valueNoise(x / 29, 2, 901) - 0.5) * 5,
);
const footY = skyline(
  (x) => WALL_FOOT - 1 + (valueNoise(x / 23, 3, 903) - 0.5) * 4,
);
/** The shelf's back edge, where the canyon's talus starts. */
const shelfBack = skyline(
  (x) =>
    -74 + 4 * Math.sin(x / 150 + 2) + (valueNoise(x / 37, 5, 907) - 0.5) * 8,
);
/** The canyon walls' foot (where the talus meets the cliff). */
const cliffBase = skyline(
  (x) => -100 - (valueNoise(x / 60, 1, 609) - 0.5) * 10,
);
/** The near canyon walls' rim: buttes with flat tops and sheer sides. */
const nearTop = skyline(
  (x) =>
    -146 -
    74 * smooth(0.34, 0.42, valueNoise(x / 210, 0.1, 611)) -
    24 * smooth(0.55, 0.6, valueNoise(x / 92, 0.9, 613)) -
    (valueNoise(x / 9, 0.3, 615) - 0.5) * 3,
);
/** The far mesas' rim. */
const farTop = skyline(
  (x) =>
    -204 -
    50 * smooth(0.4, 0.48, valueNoise(x / 270, 0.3, 601)) -
    16 * smooth(0.5, 0.56, valueNoise(x / 120, 0.7, 603)) -
    (valueNoise(x / 12, 0.5, 605) - 0.5) * 2,
);
const SUN_AT: P = [240, -296];
const SUN_WHITE = hex("#fff3da"),
  MESA_LIT = hex("#cc9580"),
  MESA_BAND = hex("#dcae94"),
  MESA_HAZE = hex("#f0cfb0"),
  LEDGE_RED = hex("#a55a3a");
const SKY: RGB[] = ["#9fb5c2", "#c8c8ba", "#ead0ad", "#f6dab2"].map(hex);
const MESA: RGB = hex("#b97a64");
const TALUS_TOP: RGB = hex("#a8664a"),
  TALUS_FOOT: RGB = hex("#c69a74");
/** Scree on the talus (world px): x, y, size, seed. */
const SCREE: [number, number, number, number][] = (() => {
  const r = rng(1551);
  const list: [number, number, number, number][] = [];
  for (let x = -820; x < 2440; x += 4 + r() * 16) {
    const y = lerp(cliffBase(x) + 3, shelfBack(x) + 2, r());
    list.push([x, y, 1.6 + r() * r() * 6, Math.floor(r() * 1e9)]);
  }
  return list.sort((a, b) => a[1] - b[1]);
})();

/** A course of rock in a canyon wall: where its top runs, colour, hard (a ledge). */
type Course = { y: number; ph: number; col: RGB; hard: boolean; k: number };
/** The near walls' courses, top to bottom (world px). */
const COURSES: Course[] = (() => {
  const r = rng(1561);
  const list: Course[] = [];
  let k = 0;
  for (let y = -262; y < -94; k++) {
    const hard = r() < 0.36;
    const base = STRATA[Math.floor(r() * STRATA.length)];
    list.push({
      y,
      ph: r() * 6.28,
      col: hard ? lighten(base, 0.16 + r() * 0.1) : darken(base, r() * 0.14),
      hard,
      k,
    });
    y += hard ? 4 + r() * 4 : 7 + r() * 10;
  }
  return list;
})();
/** Where course `cs` starts at x: gently wavy, a little ragged. */
const courseY = (cs: Course, x: number) =>
  cs.y +
  1.6 * Math.sin(x / 61 + cs.ph) +
  (valueNoise(x / 37, cs.k, 651) - 0.5) * 3;
/** The far mesas' faint courses. */
const FAR_COURSES: Course[] = (() => {
  const r = rng(1571);
  const list: Course[] = [];
  let k = 0;
  for (let y = -272; y < -110; k++) {
    list.push({ y, ph: r() * 6.28, col: MESA, hard: r() < 0.5, k: k + 40 });
    y += 4 + r() * 7;
  }
  return list;
})();
/** Gullies down the near walls (world px): x, width, where they start below the rim, full height. */
const GULLIES: [number, number, number, boolean, number][] = (() => {
  const r = rng(1581);
  const list: [number, number, number, boolean, number][] = [];
  for (let x = -830; x < 2450; x += 16 + r() * 40) {
    const big = r() < 0.28;
    list.push([
      x,
      big ? 4 + r() * 6 : 1.2 + r() * 1.8,
      3 + r() * 10,
      big,
      r() * 6.28,
    ]);
  }
  return list;
})();
/** Points along a skyline from x0 to x1, every `step` px. */
function along(f: (x: number) => number, x0: number, x1: number, step: number) {
  const pts: P[] = [];
  for (let x = x0; x < x1 + step; x += step) pts.push([x, f(x)]);
  return pts;
}
/** Shade a wall by how its rim slopes (a butte's sunward and shaded sides). */
function slopeShade(
  c: Ctx,
  top: (x: number) => number,
  bot: number,
  x0: number,
  x1: number,
  span: number,
  k: number,
) {
  const st = 2;
  const lit = new Path2D(),
    dark = new Path2D();
  for (let x = Math.floor(x0 / st) * st; x < x1; x += st) {
    const sl = (top(x + span) - top(x - span)) / (2 * span);
    // Only a butte's real sides, not the rim's small wiggles.
    if (Math.abs(sl) < 0.22) continue;
    const v = clamp(-sl * k, -0.5, 0.42);
    (v > 0 ? lit : dark).rect(x, top(x) - 1, st + 0.4, bot - top(x) + 1);
  }
  // Strongest under the rim, fading down the face.
  const lg = c.createLinearGradient(0, -250, 0, bot);
  lg.addColorStop(0, "rgba(255,226,186,0.2)");
  lg.addColorStop(1, "rgba(255,226,186,0.04)");
  c.fillStyle = lg;
  c.fill(lit);
  const dg = c.createLinearGradient(0, -250, 0, bot);
  dg.addColorStop(0, "rgba(60,22,12,0.32)");
  dg.addColorStop(1, "rgba(60,22,12,0.1)");
  c.fillStyle = dg;
  c.fill(dark);
}
/** A hawk gliding, wings spread. */
function hawk(c: Ctx, x: number, y: number, s: number) {
  c.fillStyle = "rgba(60,36,30,0.75)";
  c.beginPath();
  c.moveTo(x - s, y - s * 0.15);
  c.quadraticCurveTo(x - s * 0.5, y - s * 0.45, x - s * 0.1, y);
  c.lineTo(x, y + s * 0.18);
  c.lineTo(x + s * 0.1, y);
  c.quadraticCurveTo(x + s * 0.5, y - s * 0.45, x + s, y - s * 0.15);
  c.quadraticCurveTo(x + s * 0.45, y - s * 0.15, x, y + s * 0.05);
  c.quadraticCurveTo(x - s * 0.45, y - s * 0.15, x - s, y - s * 0.15);
  c.fill();
}

/** Dust veils hanging at the canyon walls' feet (world px). */
const DUST: [number, number, number, number, number][] = (() => {
  const r = rng(1501);
  const list: [number, number, number, number, number][] = [];
  for (let x = -900; x < 2500; x += 120 + r() * 160)
    list.push([
      x,
      -118 - r() * 34,
      140 + r() * 200,
      9 + r() * 14,
      0.2 + r() * 0.22,
    ]);
  return list;
})();

function far(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  const top = Math.max(ya, TOP),
    bot = Math.min(yb, -56);
  if (bot <= top) return;
  const X0 = x0 - 24,
    X1 = x1 + 24;
  const st = 3;
  c.save();
  c.beginPath();
  c.rect(x0 - 1, top, x1 - x0 + 2, bot - top);
  c.clip();
  // The sky: one gradient, the sun's glare, long dust veils.
  const sky = c.createLinearGradient(0, TOP, 0, -110);
  SKY.forEach((col, i) =>
    sky.addColorStop(Math.min(1, (i * 50) / 178), css(col)),
  );
  c.fillStyle = sky;
  c.fillRect(X0, TOP, X1 - X0, 200);
  blob(c, SUN_AT[0], SUN_AT[1], 560, 250, SUN_WHITE, 0.55);
  blob(c, SUN_AT[0], SUN_AT[1], 220, 110, SUN_WHITE, 0.5);
  for (const [x, y, rx, ry, a] of DUST)
    if (x + rx * 2 > X0 && x - rx * 2 < X1)
      blob(c, x * 1.3 - 200, y - 110, rx * 2, ry * 0.5, HAZE, a * 0.5);
  // The far mesas: flat colour, faint courses, shaded sides, then their haze.
  const fp = along(farTop, X0, X1, st);
  c.save();
  poly(c, [...fp, [X1, -90], [X0, -90]]);
  c.clip();
  c.fillStyle = css(mix(MESA, MESA_LIT, 0.25));
  c.fillRect(X0, TOP, X1 - X0, 200);
  c.lineWidth = 1.4;
  for (const cs of FAR_COURSES) {
    c.strokeStyle = cs.hard
      ? css(MESA_BAND, 0.5)
      : css(darken(MESA, 0.3), 0.28);
    path(
      c,
      along((x) => courseY(cs, x), X0, X1, 6),
    );
    c.stroke();
  }
  slopeShade(c, farTop, -90, X0, X1, 16, 2.2);
  for (const [gx, w, d0, big, ph] of GULLIES) {
    if (!big || gx < X0 || gx > X1) continue;
    const y0 = farTop(gx) + d0 * 0.6;
    const len = 30 + ((ph * 13) % 40);
    c.fillStyle = "rgba(90,40,30,0.16)";
    poly(c, [
      [gx - w * 0.3, y0],
      [gx + w * 0.3, y0],
      [gx + w * 0.15 + Math.sin(ph) * 2, y0 + len],
      [gx - w * 0.15 + Math.sin(ph) * 2, y0 + len],
    ]);
    c.fill();
  }
  const fh = c.createLinearGradient(0, -262, 0, -120);
  fh.addColorStop(0, css(MESA_HAZE, 0.3));
  fh.addColorStop(1, css(MESA_HAZE, 0.66));
  c.fillStyle = fh;
  c.fillRect(X0, TOP, X1 - X0, 200);
  c.restore();
  c.strokeStyle = css(MESA_HAZE, 0.55);
  c.lineWidth = 1.2;
  path(c, fp);
  c.stroke();
  // The near walls: courses of hard and soft rock, gullies, shaded sides.
  const np = along(nearTop, X0, X1, st);
  const bp = along((x) => cliffBase(x) + 3, X0, X1, st).reverse();
  c.save();
  poly(c, [...np, ...bp]);
  c.clip();
  for (let i = 0; i < COURSES.length; i++) {
    const cs = COURSES[i];
    const up = along((x) => courseY(cs, x), X0, X1, 4);
    const next = COURSES[i + 1];
    const dn = next
      ? along((x) => courseY(next, x), X0, X1, 4).reverse()
      : ([
          [X1, 0],
          [X0, 0],
        ] as P[]);
    c.fillStyle = css(cs.col);
    poly(c, [...up, ...dn]);
    c.fill();
    if (cs.hard) {
      // A ledge: its lit lip, and the shadow it throws on the soft rock below.
      c.strokeStyle = "rgba(255,222,180,0.4)";
      c.lineWidth = 1;
      path(c, up);
      c.stroke();
      if (next) {
        c.strokeStyle = "rgba(60,20,10,0.32)";
        c.lineWidth = 2;
        path(
          c,
          along((x) => courseY(next, x) + 1, X0, X1, 4),
        );
        c.stroke();
      }
    }
  }
  slopeShade(c, nearTop, -94, X0, X1, 16, 2.4);
  // Gullies: a shadowed slot, its sunward wall lit; thin flutes between.
  for (const [gx, w, d0, big, ph] of GULLIES) {
    if (gx < X0 - 10 || gx > X1 + 10) continue;
    const y0 = nearTop(gx) + d0;
    const y1 = big ? cliffBase(gx) + 2 : y0 + 24 + ((ph * 17) % 46);
    const wob = (y: number) => Math.sin(y / 23 + ph) * 1.6;
    const L: P[] = [],
      R: P[] = [];
    for (let y = y0; y <= y1 + 0.1; y += 6) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const hw = w * (0.35 + 0.65 * Math.sin(Math.min(1, t * 1.6) * 1.57));
      L.push([gx + wob(y) - hw * 0.5, y]);
      R.push([gx + wob(y) + hw * 0.5, y]);
    }
    c.fillStyle = big ? "rgba(70,26,14,0.34)" : "rgba(70,26,14,0.18)";
    poly(c, [...L, ...R.reverse()]);
    c.fill();
    R.reverse();
    c.strokeStyle = big ? "rgba(255,214,170,0.26)" : "rgba(255,214,170,0.12)";
    c.lineWidth = 1;
    path(
      c,
      R.map(([x, y]) => [x + 0.8, y] as P),
    );
    c.stroke();
  }
  // Dust gathering low on the walls: one smooth gradient.
  const nh = c.createLinearGradient(0, -232, 0, -98);
  nh.addColorStop(0, css(HAZE, 0.1));
  nh.addColorStop(0.6, css(HAZE, 0.2));
  nh.addColorStop(1, css(HAZE, 0.5));
  c.fillStyle = nh;
  c.fillRect(X0, TOP, X1 - X0, 200);
  c.restore();
  // The sunlit rim.
  c.strokeStyle = css(CREAMY[2], 0.75);
  c.lineWidth = 2;
  path(c, np);
  c.stroke();
  c.strokeStyle = "rgba(70,26,14,0.3)";
  c.lineWidth = 1;
  path(
    c,
    np.map(([x, y]) => [x, y + 2.4] as P),
  );
  c.stroke();
  // The talus, with a fan of scree under each big gully.
  const tp = along((x) => cliffBase(x) + 1, X0, X1, st);
  const tg = c.createLinearGradient(0, -104, 0, -70);
  tg.addColorStop(0, css(mix(TALUS_TOP, HAZE, 0.32)));
  tg.addColorStop(1, css(TALUS_FOOT));
  c.fillStyle = tg;
  poly(c, [...tp, [X1, -50], [X0, -50]]);
  c.fill();
  for (const [gx, w, , big, ph] of GULLIES) {
    if (!big || gx < X0 - 30 || gx > X1 + 30) continue;
    const cb = cliffBase(gx);
    const fw = 12 + w * 3 + ((ph * 7) % 8);
    const g = c.createLinearGradient(0, cb, 0, cb + 26);
    g.addColorStop(0, "rgba(214,170,128,0.26)");
    g.addColorStop(1, "rgba(214,170,128,0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(gx - w * 0.4, cb);
    c.quadraticCurveTo(gx - fw * 0.9, cb + 6, gx - fw * 1.3, cb + 26);
    c.lineTo(gx + fw * 1.3, cb + 26);
    c.quadraticCurveTo(gx + fw * 0.9, cb + 6, gx + w * 0.4, cb);
    c.fill();
    c.strokeStyle = "rgba(80,34,20,0.1)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(gx + w * 0.4, cb);
    c.quadraticCurveTo(gx + fw * 0.9, cb + 6, gx + fw * 1.3, cb + 26);
    c.stroke();
  }
  for (const [x, y, s, seed] of SCREE)
    if (x > X0 && x < X1) {
      const t = clamp01((y - cliffBase(x)) / 28);
      if (s > 4) stone(c, x, y, s * 1.5, s, seed);
      else pebble(c, x, y, s, seed);
      if (t < 0.6) blob(c, x, y - s * 0.4, s * 2, s, HAZE, 0.3 * (1 - t));
    }
  for (const [x, y, rx, ry, a] of DUST)
    if (x + rx > X0 && x - rx < X1) blob(c, x, y, rx, ry, HAZE, a * 0.8);
  for (const [x, y, s] of [
    [1180, -252, 7],
    [1214, -264, 5],
    [-320, -240, 6],
    [2010, -258, 6],
  ] as const)
    if (x > X0 && x < X1) hawk(c, x, y, s);
  c.restore();
}

/** The shelf of sand on top of the ledge. */
function shelf(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  const top = Math.max(ya, -92),
    bot = Math.min(yb, -24);
  if (bot <= top) return;
  texture(c, x0, top, x1 - x0, bot - top, Math.max(cell, 2), (x, y) => {
    const sb = shelfBack(x);
    if (y < sb - 1) return [0, 0, 0, 0];
    let col = sandColor(x, y, 0.04, [], false);
    // A crease of shade where the talus meets it, more light toward the lip.
    col = darken(col, (1 - smooth(sb, sb + 6, y)) * 0.25);
    col = lighten(col, smooth(sb + 10, lipY(x), y) * 0.06);
    const a = smooth(sb - 1, sb + 1.5, y);
    return [col[0], col[1], col[2], Math.round(a * 255)];
  });
}

/** The ledge's strata, top to bottom: where each ends (0..1 down the face), colour, hard. */
const LEDGE_STRATA: [number, RGB, boolean][] = [
  [0.16, hex("#cf8656"), true],
  [0.25, hex("#8e3c25"), false],
  [0.46, hex("#b65a35"), true],
  [0.53, hex("#dcac80"), true],
  [0.76, hex("#a24a2c"), false],
  [1.2, hex("#7c3420"), false],
];
/** The ledge's face: sandstone courses split by joints, from the lip to the foot. */
function wallColor(
  x: number,
  y: number,
): RGB | [number, number, number, number] {
  const lip = lipY(x),
    foot = footY(x);
  if (y < lip - 1.5 || y > foot + 1.5) return [0, 0, 0, 0];
  const v = (y - lip) / (foot - lip);
  // Blocks between joints that wander a little.
  const ph =
    x / 62 +
    1.6 * valueNoise(x / 150, 0.5, 915) +
    (valueNoise(y / 8, x / 90, 917) - 0.5) * 0.1;
  const bi = Math.floor(ph),
    f = ph - bi;
  const tilt = hash(bi, 0, 919) - 0.5;
  const vv = v + (valueNoise(x / 60, 1, 921) - 0.5) * 0.12 + tilt * 0.05;
  let i = 0;
  while (i < LEDGE_STRATA.length - 1 && vv > LEDGE_STRATA[i][0]) i++;
  const lo = i ? LEDGE_STRATA[i - 1][0] : -0.2,
    hi = LEDGE_STRATA[i][0];
  const u = (vv - lo) / (hi - lo);
  let col = mix(LEDGE_STRATA[i][1], LEDGE_RED, hash(bi, i, 923) * 0.25);
  let lit = tilt * 0.26 + (0.5 - f) * 0.14 - 0.04;
  if (LEDGE_STRATA[i][2]) lit += u < 0.18 ? 0.2 : 0;
  else lit -= u < 0.3 ? 0.25 * (1 - u / 0.3) : 0;
  lit += Math.sin(vv * 70 + valueNoise(x / 30, 2, 925) * 4) * 0.035;
  lit += (valueNoise(x / 1.6, y / 1.6, 927) - 0.5) * 0.14;
  const vs = valueNoise(x / 5, y / 60, 929);
  if (vs > 0.68) lit -= (vs - 0.68) * 0.9;
  if (v < 0.08) lit += 0.18;
  lit -= smooth(0.7, 1, v) * 0.22;
  col = shadeRGB(col, lit);
  // Joints: dark, with a lit far lip.
  if (f < 0.025 || f > 0.985) col = darken(col, 0.55);
  else if (f < 0.045) col = lighten(col, 0.18);
  return col;
}

function wall(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  const top = Math.max(ya, -44),
    bot = Math.min(yb, WALL_FOOT + 6);
  if (bot <= top) return;
  c.save();
  c.beginPath();
  c.rect(x0, ya, x1 - x0, yb - ya);
  c.clip();
  texture(c, x0, top, x1 - x0, bot - top, cell, wallColor);
  // The lip: a sunlit rounded edge, sand spilling over it here and there.
  c.lineCap = "round";
  c.strokeStyle = "rgba(255,218,176,0.75)";
  c.lineWidth = 1.4;
  c.beginPath();
  for (let x = x0 - 4; x <= x1 + 4; x += 3)
    x === x0 - 4 ? c.moveTo(x, lipY(x) + 0.6) : c.lineTo(x, lipY(x) + 0.6);
  c.stroke();
  c.strokeStyle = "rgba(70,24,12,0.6)";
  c.lineWidth = 0.9;
  c.beginPath();
  for (let x = x0 - 4; x <= x1 + 4; x += 3)
    x === x0 - 4 ? c.moveTo(x, lipY(x) - 0.6) : c.lineTo(x, lipY(x) - 0.6);
  c.stroke();
  const rs = rng(931);
  for (let x = -820 + rs() * 20; x < 2440; x += 30 + rs() * 70) {
    const w = 8 + rs() * 18,
      h = 3 + rs() * 7,
      keep = rs();
    if (x < x0 - 30 || x > x1 + 30 || keep < 0.35) continue;
    const y = lipY(x);
    c.beginPath();
    c.moveTo(x - w, y - 1);
    c.quadraticCurveTo(x - w * 0.3, y + h * 0.5, x - w * 0.1, y + h);
    c.quadraticCurveTo(x + w * 0.2, y + h * 0.9, x + w * 0.35, y + h * 0.3);
    c.quadraticCurveTo(x + w * 0.7, y, x + w, y - 1);
    c.closePath();
    const g = c.createLinearGradient(0, y - 1, 0, y + h);
    g.addColorStop(0, "rgba(232,204,166,0.95)");
    g.addColorStop(1, "rgba(206,166,124,0.5)");
    c.fillStyle = g;
    c.fill();
  }
  // Deep fissures, a few small plants in the cracks.
  const rf = rng(941);
  for (let x = -820 + rf() * 40; x < 2440; x += 70 + rf() * 140) {
    const keep = rf(),
      seed = Math.floor(rf() * 1e9);
    if (x < x0 - 20 || x > x1 + 20) continue;
    const rr = rng(seed);
    const pts: P[] = [];
    let px = x,
      py = lipY(x) + 1;
    pts.push([px, py]);
    const end = footY(x) - (keep < 0.5 ? 2 : 18);
    while (py < end) {
      px += (rr() - 0.5) * 3;
      py += 3 + rr() * 4;
      pts.push([px, Math.min(py, end)]);
    }
    c.strokeStyle = "rgba(30,8,4,0.6)";
    c.lineWidth = 1.1;
    path(c, pts);
    c.stroke();
    c.strokeStyle = "rgba(255,210,170,0.3)";
    c.lineWidth = 0.6;
    path(
      c,
      pts.map(([a, b]) => [a + 1, b] as P),
    );
    c.stroke();
    if (keep > 0.7) tuft(c, rr, x + 1, lipY(x) + 9 + rr() * 12, 5);
  }
  c.restore();
}

/** Sand and rubble at the ledge's foot, on the floor (and beside it). */
function footDrifts(c: Ctx, x0: number, x1: number) {
  const r = rng(951);
  for (let x = -820 + r() * 30; x < 2440; x += 22 + r() * 44) {
    const w = 16 + r() * 34,
      h = 4 + r() * 6,
      keep = r(),
      seed = Math.floor(r() * 1e9);
    if (x < x0 - 60 || x > x1 + 60) continue;
    const y = footY(x) + 1;
    if (keep > 0.25) {
      c.beginPath();
      c.moveTo(x - w, y + 5);
      c.quadraticCurveTo(x - w * 0.4, y - h * 1.1, x, y - h);
      c.quadraticCurveTo(x + w * 0.5, y - h * 0.8, x + w, y + 5);
      c.closePath();
      const g = c.createLinearGradient(0, y - h, 0, y + 5);
      g.addColorStop(0, "rgba(222,190,150,0.95)");
      g.addColorStop(1, "rgba(200,160,120,0)");
      c.fillStyle = g;
      c.fill();
    }
    const rr = rng(seed);
    if (keep < 0.5)
      stone(c, x + w * 0.3, y + 3, 6 + rr() * 6, 4 + rr() * 4, seed);
    pebble(c, x - w * 0.4, y + 4, 1.5 + rr() * 2, seed + 1);
  }
}

// ── the shelf's things: saguaros, rocks, a sign, a fence ──

type Item = { x: number; y: number; kind: number; s: number; seed: number };
const SHELF_ITEMS: Item[] = (() => {
  const r = rng(1601);
  const list: Item[] = [];
  for (let x = -820 + r() * 30; x < 2440; x += 26 + r() * 60) {
    const k = r(),
      s = r(),
      seed = Math.floor(r() * 1e9);
    const y = lerp(shelfBack(x) + 8, lipY(x) - 5, r());
    const kind = k < 0.2 ? 0 : k < 0.45 ? 1 : k < 0.62 ? 2 : k < 0.82 ? 3 : 4;
    list.push({ x, y, kind, s, seed });
  }
  return list.sort((a, b) => a.y - b.y);
})();
const SIGN = { x: 612, y: -48 };
const FENCE = [1086, 1120, 1156, 1192];

/** A weathered wooden signpost: a plank with an arrow end and old burnt marks. */
function sign(c: Ctx, x: number, y: number) {
  blob(c, x + 10, y + 1, 14, 2.5, [70, 30, 16], 0.4);
  c.fillStyle = css(WOOD[1]);
  c.fillRect(x - 1.6, y - 30, 3.2, 30);
  c.fillStyle = css(WOOD[3]);
  c.fillRect(x - 1.6, y - 30, 1.1, 30);
  const bx = x - 14,
    byy = y - 30;
  poly(c, [
    [bx, byy],
    [bx + 26, byy - 1],
    [bx + 32, byy + 4.5],
    [bx + 26, byy + 10],
    [bx, byy + 9],
  ]);
  const g = c.createLinearGradient(bx, byy, bx, byy + 10);
  g.addColorStop(0, css(WOOD[4]));
  g.addColorStop(1, css(WOOD[2]));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(40,24,14,0.85)";
  c.lineWidth = 0.8;
  c.stroke();
  // Grain and two burnt bars, a nail.
  c.strokeStyle = "rgba(80,56,36,0.45)";
  c.lineWidth = 0.4;
  c.beginPath();
  c.moveTo(bx + 1, byy + 3);
  c.lineTo(bx + 28, byy + 2.5);
  c.moveTo(bx + 1, byy + 6.5);
  c.lineTo(bx + 29, byy + 6.8);
  c.stroke();
  c.fillStyle = "rgba(60,30,18,0.7)";
  c.fillRect(bx + 4, byy + 3.6, 14, 1.2);
  c.fillRect(bx + 4, byy + 5.6, 9, 1.2);
  c.fillStyle = "#3a2a20";
  c.fillRect(x - 0.6, byy + 4, 1.2, 1.2);
}

/** A few posts of an old fence, with sagging wire between. */
function fence(c: Ctx, xs: readonly number[], y: number, lean = 0) {
  c.strokeStyle = "rgba(70,60,52,0.75)";
  c.lineWidth = 0.6;
  c.beginPath();
  for (let i = 1; i < xs.length; i++) {
    for (const h of [8, 12]) {
      c.moveTo(xs[i - 1], y - h);
      c.quadraticCurveTo((xs[i - 1] + xs[i]) / 2, y - h + 3, xs[i], y - h);
    }
  }
  c.stroke();
  xs.forEach((x, i) => {
    blob(c, x + 5, y + 1, 7, 1.6, [70, 30, 16], 0.4);
    c.save();
    c.translate(x, y);
    c.rotate(i === xs.length - 1 ? lean : 0);
    c.fillStyle = css(WOOD[1]);
    c.fillRect(-1.6, -15, 3.2, 15);
    c.fillStyle = css(WOOD[3]);
    c.fillRect(-1.6, -15, 1, 15);
    c.fillStyle = "rgba(40,24,14,0.6)";
    c.fillRect(-1.6, -15, 3.2, 0.8);
    c.restore();
  });
}

function shelfItems(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  const visible = (x: number, y: number, w: number, h: number) =>
    x + w > x0 && x - w < x1 && y + 4 > ya && y - h < yb;
  type D = { y: number; draw: () => void };
  const list: D[] = [];
  for (const it of SHELF_ITEMS) {
    const rr = rng(it.seed);
    if (it.kind === 0) {
      const h = 34 + it.s * 30;
      if (visible(it.x, it.y, h * 0.6, h))
        list.push({ y: it.y, draw: () => saguaro(c, it.x, it.y, h, it.seed) });
    } else if (it.kind === 1) {
      const w = 8 + it.s * 16;
      if (visible(it.x, it.y, w, w))
        list.push({
          y: it.y,
          draw: () => stone(c, it.x, it.y, w, w * 0.7, it.seed),
        });
    } else if (it.kind === 2) {
      if (visible(it.x, it.y, 12, 12))
        list.push({
          y: it.y,
          draw: () => barrel(c, rr, it.x, it.y, 7 + it.s * 5),
        });
    } else if (it.kind === 3) {
      if (visible(it.x, it.y, 14, 14))
        list.push({
          y: it.y,
          draw: () => scrub(c, rr, it.x, it.y, 7 + it.s * 6),
        });
    } else if (visible(it.x, it.y, 14, 18))
      list.push({
        y: it.y,
        draw: () => pricklyPear(c, rr, it.x, it.y, 12 + it.s * 8),
      });
  }
  if (visible(SIGN.x, SIGN.y, 40, 34))
    list.push({ y: SIGN.y, draw: () => sign(c, SIGN.x, SIGN.y) });
  if (visible(1140, -44, 70, 16))
    list.push({ y: -44, draw: () => fence(c, FENCE, -44, 0.25) });
  if (visible(330, -50, 20, 10))
    list.push({ y: -50, draw: () => skull(c, 330, -50, 7, 0.3) });
  list.sort((a, b) => a.y - b.y).forEach((d) => d.draw());
}

function backdrop(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  far(c, x0, x1, ya, yb);
  shelf(c, x0, x1, ya, yb);
  c.save();
  c.beginPath();
  c.rect(x0, ya, x1 - x0, yb - ya);
  c.clip();
  shelfItems(c, x0, x1, ya, yb);
  c.restore();
  wall(c, x0, x1, ya, yb);
}

function stands(c: Ctx) {
  c.save();
  c.translate(0, STANDS_H);
  backdrop(c, 0, W, -STANDS_H, 0);
  c.restore();
}

function beyond(c: Ctx) {
  c.save();
  c.translate(0, STANDS_H + BEYOND_H);
  cell = 1.5;
  backdrop(c, 0, W, TOP, -STANDS_H);
  cell = 1;
  c.restore();
}

// ── round the court: the canyon floor, rocks and cacti ──

/** Things standing round the court (world px): sparse near it, thicker further out. */
const AROUND: Item[] = (() => {
  const list: Item[] = [];
  const G = 60;
  const A = H + APRON_H;
  for (let j = 0; j * G < A + 800 + 60; j++)
    for (let i = 0; i * G < 3200; i++) {
      const x = -800 + (i + 0.15 + hash(i, j, 1101) * 0.7) * G,
        y = 60 + (j + 0.15 + hash(i, j, 1103) * 0.7) * G;
      const out = x < 0 ? -x : x > W ? x - W : 0;
      const below = Math.max(0, y - H);
      const d = Math.hypot(out, below);
      if (out === 0 && below === 0) continue;
      if (d < 64) continue;
      const k = hash(i, j, 1107);
      const kind =
        k < 0.28 ? 0 : k < 0.55 ? 1 : k < 0.7 && d > 150 ? 2 : k < 0.86 ? 3 : 4;
      const s = hash(i, j, 1109);
      const tall =
        kind === 0
          ? 40 + s * 40 + smooth(100, 500, d) * 20
          : kind === 2
            ? 50 + s * 40
            : 20;
      if (out > 0 && out < 60 && y < A + 30) continue;
      if (out === 0 && y - tall < H + 8) continue;
      const grove = valueNoise(x / 230, y / 180, 1113);
      const p =
        (smooth(64, 480, d) * 0.6 + 0.14) *
        smooth(0.3, 0.64, grove) *
        (d > 560 ? 0 : 0.8);
      if (hash(i, j, 1105) > p) continue;
      list.push({ x, y, kind, s, seed: Math.floor(hash(i, j, 1111) * 1e9) });
    }
  return list.sort((a, b) => a.y - b.y);
})();

function aroundItem(c: Ctx, it: Item, d: number) {
  const rr = rng(it.seed);
  if (it.kind === 0)
    saguaro(c, it.x, it.y, 40 + it.s * 40 + smooth(100, 500, d) * 20, it.seed);
  else if (it.kind === 1) {
    const w = 14 + it.s * 26;
    stone(c, it.x - w * 0.35, it.y - 4, w * 0.6, w * 0.45, it.seed + 1);
    boulder(c, {
      cx: it.x,
      by: it.y,
      w,
      h: w * 0.7,
      seed: it.seed,
      flat: it.s > 0.5,
    });
  } else if (it.kind === 2) {
    const rx = 9 + it.s * 7;
    blob(c, it.x + rx * 1.4, it.y + 1, rx * 2.2, rx * 0.5, [70, 30, 16], 0.35);
    hoodoo(c, {
      cx: it.x,
      by: it.y,
      rx,
      top: it.y - 50 - it.s * 40,
      seed: it.seed,
      cap: it.s > 0.4 ? { w: rx * 2.1, h: rx * 0.55, dx: 1 } : undefined,
    });
    drift(c, rr, it.x - rx * 1.4, it.x + rx * 1.4, it.y + 1, 5);
  } else if (it.kind === 3) {
    if (it.s < 0.5) barrel(c, rr, it.x, it.y, 9 + it.s * 8);
    else pricklyPear(c, rr, it.x, it.y, 14 + it.s * 10);
  } else scrub(c, rr, it.x, it.y, 8 + it.s * 8);
}

/** Small things lying in the sand round the court. */
function fieldDetails(
  c: Ctx,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  inApron: boolean,
) {
  const r = rng(1201);
  const A = H + APRON_H;
  for (let i = 0; i < 900; i++) {
    const x = -800 + r() * 3200,
      y = 30 + r() * (A + 800),
      k = r(),
      s = r(),
      seed = Math.floor(r() * 1e9);
    if (x < x0 - 20 || x > x1 + 20 || y < y0 - 10 || y > y1 + 20) continue;
    const out = x < 0 ? -x : x > W ? x - W : 0;
    const below = Math.max(0, y - H);
    const d = Math.hypot(out, below);
    if (d < 40) continue;
    // Thinner far out, where the dimming hides them anyway.
    if (d > 240 && hash(i, 7, 1203) < smooth(240, 600, d) * 0.6) continue;
    if (!inApron && x > -10 && x < W + 10 && y < A + 4) continue;
    const rr = rng(seed);
    if (k < 0.55) pebble(c, x, y, 1 + s * 2.6, seed);
    else if (k < 0.7) stone(c, x, y, 6 + s * 8, 4 + s * 6, seed);
    else if (k < 0.85) scrub(c, rr, x, y, 6 + s * 7);
    else if (k < 0.97) tuft(c, rr, x, y, 5 + s * 5);
    else bone(c, x, y, 6 + s * 5, s * 3);
  }
}

/** A broken wagon wheel lying flat in the sand, some spokes snapped. */
function wagonWheel(c: Ctx, x: number, y: number, rad: number) {
  const ry = rad * K * 0.8;
  blob(c, x + rad * 0.3, y + 2, rad * 1.2, ry * 1.1, [70, 30, 16], 0.3);
  const r = rng(1701);
  c.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    const broken = r() < 0.35;
    const l = broken ? 0.3 + r() * 0.4 : 0.95;
    c.strokeStyle = css(WOOD[1]);
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * rad * l, y + Math.sin(a) * ry * l);
    c.stroke();
    c.strokeStyle = css(WOOD[3]);
    c.lineWidth = 1.2;
    c.stroke();
  }
  // The rim: wooden felloes in an iron tyre, a gap where it broke.
  for (const [lw, col] of [
    [5.5, "rgba(40,24,14,0.9)"],
    [4, css(WOOD[2])],
    [1.4, css(WOOD[4])],
  ] as const) {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.beginPath();
    c.ellipse(x, y, rad, ry, 0, 0.9, Math.PI * 2 + 0.2);
    c.stroke();
  }
  c.strokeStyle = "rgba(96,52,36,0.85)";
  c.lineWidth = 1.4;
  c.beginPath();
  c.ellipse(x, y, rad + 2, ry + 1.5, 0, 0.9, Math.PI * 2 + 0.2);
  c.stroke();
  ellipse(c, x, y, rad * 0.18, ry * 0.2);
  c.fillStyle = css(WOOD[1]);
  c.fill();
  ellipse(c, x - 0.6, y - 0.6, rad * 0.08, ry * 0.09);
  c.fillStyle = "#2a1c12";
  c.fill();
  // Sand drifted over its far edge.
  drift(c, r, x + rad * 0.2, x + rad * 1.1, y + ry * 0.4, 4);
}

function apron(c: Ctx) {
  c.save();
  c.translate(0, -H);
  const y0 = H;
  sandField(c, -8, y0 - 6, W + 16, APRON_H + 12, 4, [], undefined, false, 2);
  grain(c, -8, y0, W + 16, APRON_H, 1);
  courtDrifts(c, DRIFTS, 2);
  edgeStones(c, 0, W, y0 - 20, y0 + APRON_H);
  fieldDetails(c, 0, W, y0, y0 + APRON_H + 140, true);
  const r = rng(1801);
  wagonWheel(c, 1196, y0 + 58, 22);
  fence(c, [292, 334, 378, 420], y0 + 80, -0.3);
  skull(c, 760, y0 + 70, 9, -0.2);
  bone(c, 784, y0 + 80, 8, 0.4);
  barrel(c, r, 560, y0 + 64, 12);
  pricklyPear(c, r, 1452, y0 + 70, 22);
  pricklyPear(c, r, 96, y0 + 76, 18);
  scrub(c, r, 940, y0 + 60, 12);
  stone(c, 640, y0 + 82, 20, 14, 1811);
  stone(c, 1010, y0 + 74, 14, 10, 1813);
  for (const it of AROUND)
    if (
      it.x > -60 &&
      it.x < W + 60 &&
      it.y > y0 + APRON_H - 30 &&
      it.y - 90 < y0 + APRON_H
    )
      aroundItem(c, it, Math.max(0, it.y - H));
  c.restore();
}

function surround(c: Ctx) {
  const SR = { x: -800, y: TOP, w: 3200, h: -TOP + H + APRON_H + 800 };
  const A = H + APRON_H;
  const bottom = SR.y + SR.h;
  c.save();
  c.translate(-SR.x, -SR.y);
  const dist = (x: number, y: number) =>
    Math.hypot(Math.max(0, -x, x - W), Math.max(0, y - A));
  // The canyon floor everywhere below the ledge (not under the floor and the apron).
  const under = (x: number, y: number) => x > 14 && x < W - 14 && y < A - 12;
  sandField(
    c,
    SR.x,
    WALL_FOOT - 10,
    SR.w,
    bottom - WALL_FOOT + 10,
    10,
    [],
    under,
    false,
  );
  // Near the court, finer, the ripples running on across its edges.
  const NEAR = 180;
  for (const [x, y, w, h] of [
    [-NEAR, WALL_FOOT - 10, NEAR + 16, A + NEAR - WALL_FOOT + 10],
    [W - 16, WALL_FOOT - 10, NEAR + 16, A + NEAR - WALL_FOOT + 10],
    [-NEAR, A - 14, W + 2 * NEAR, NEAR + 14],
  ])
    sandField(c, x, y, w, h, 5, [], under, false, 4);
  grain(c, SR.x, 0, SR.w, bottom, 0.9);
  // The canyon behind, beside the court.
  for (const [a, b, k] of [
    [SR.x, -220, 4],
    [-220, 8, 2],
    [W - 8, W + 220, 2],
    [W + 220, SR.x + SR.w, 4],
  ] as const) {
    c.save();
    c.beginPath();
    c.rect(a, SR.y, b - a, -SR.y + WALL_FOOT + 14);
    c.clip();
    cell = k;
    backdrop(c, a, b, SR.y, WALL_FOOT + 14);
    cell = 1;
    c.restore();
  }
  footDrifts(c, SR.x, -4);
  footDrifts(c, W + 4, SR.x + SR.w);
  courtDrifts(c, DRIFTS, 4);
  edgeStones(c, SR.x, SR.x + SR.w, 0, bottom);
  fieldDetails(c, SR.x, SR.x + SR.w, 0, bottom, false);
  for (const it of AROUND) aroundItem(c, it, dist(it.x, it.y));
  // The canyon floor dims and reddens away from the court.
  texture(c, SR.x, SR.y, SR.w, SR.h, 16, (x, y) => {
    const d = dist(x, y);
    return [70, 34, 26, Math.round(clamp01((d - 160) / 640) * 0.5 * 255)];
  });
  c.restore();
}

export const SANDSTORM_CANYON: CourtArt = {
  floor: (c, layout) => finish(prepareFloor(layout))(c),
  prepareFloor,
  block: (c, f, i) => block(c, f, i),
  stands,
  apron,
  beyond,
  surround,
};
