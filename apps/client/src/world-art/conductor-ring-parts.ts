/**
 * The Conductor Ring's works floor props (conductor-ring.ts lays them out):
 * tesla coils, transformers, capacitor banks, cable trays, control desks,
 * pipes, cabinets, drums, crates, spools, lamps, a gantry and the dynamos at
 * the back of the hall. Each prop is drawn at its ground spot, lit from the
 * upper left, and gives its ground shadow to one shared shadow layer.
 *
 * Conventions (brush.ts): a ground footprint (x, y, w, d) is a screen rect;
 * a point z px up is drawn z px higher; shadows fall by SUN·z.
 */
import {
  type Ctx,
  type RGB,
  K,
  SUN,
  rng,
  hex,
  mix,
  css,
  ellipse,
  poly,
  hull,
  glow,
  boxShadow,
} from "./brush";

export type Draw = (c: Ctx) => void;
/** A prop: drawn in order of its front foot y; its shadow and glow go to shared passes. */
export interface Prop {
  y: number;
  draw: Draw;
  shadow?: Draw;
  glow?: Draw;
  /** Floor work under the prop (light pools, oil), before every shadow. */
  floor?: Draw;
}

const TAU = Math.PI * 2;
export const BLUE: RGB = [80, 160, 255];
export const ARC: RGB = [150, 205, 255];
export const WARM: RGB = [255, 210, 150];

export function hash(a: number, b = 0, c = 0) {
  let h =
    (Math.imul(a | 0, 374761393) +
      Math.imul(b | 0, 668265263) +
      Math.imul(c | 0, 1440662683)) |
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// ───────────────────────────── palette ─────────────────────────────
export const STEEL = {
  hi: hex("#8796ab"),
  lit: hex("#66758b"),
  base: hex("#4b586b"),
  dark: hex("#2c3544"),
  deep: hex("#171d27"),
};
export const COPPER = {
  hi: hex("#e2b48a"),
  lit: hex("#c2875a"),
  base: hex("#9a6038"),
  dark: hex("#5c341d"),
};
const PORCELAIN = { lit: "#d6d0c2", base: "#ada697", dark: "#6f6a60" };
const GLAZE = { lit: "#a5674a", base: "#7b4430", dark: "#47251a" };
const LINE = "rgba(6,9,15,0.6)";

// ───────────────────────────── primitives ─────────────────────────────
export function lin(
  c: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: [number, string][],
) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
/** A metal face lit from the left: light at the left, darker to the right. */
function sideLit(c: Ctx, x: number, w: number, col: RGB, k = 0.18) {
  return lin(c, x, 0, x + w, 0, [
    [0, css(mix(col, [255, 255, 255], k * 0.6))],
    [0.4, css(col)],
    [1, css(mix(col, [0, 0, 0], k + 0.1))],
  ]);
}
/**
 * A box on the ground footprint (x, y, w, d), h tall: its top face (lit) and
 * front face (lit from the left, darkening toward the ground).
 */
export function box(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  col: RGB,
  opts: { topK?: number; line?: string } = {},
) {
  const topK = opts.topK ?? 0.22;
  c.fillStyle = sideLit(c, x, w, col);
  c.fillRect(x, y + d - h, w, h);
  const shade = c.createLinearGradient(0, y + d - h, 0, y + d);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(4,6,12,0.32)");
  c.fillStyle = shade;
  c.fillRect(x, y + d - h, w, h);
  c.fillStyle = lin(c, x, y - h, x + w, y - h + d, [
    [0, css(mix(col, [255, 255, 255], topK))],
    [1, css(mix(col, [255, 255, 255], topK * 0.35))],
  ]);
  c.fillRect(x, y - h, w, d);
  // The lit edge where top meets front.
  c.fillStyle = "rgba(230,238,250,0.28)";
  c.fillRect(x, y + d - h - 0.5, w, 1.4);
  c.strokeStyle = opts.line ?? LINE;
  c.lineWidth = 1.2;
  c.strokeRect(x, y - h, w, d + h);
}
export function shBox(
  s: Ctx,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
) {
  boxShadow(s, { x, y, w, h: d }, h);
}
/** The ground shadow of an upright cylinder (rx wide) h tall, foot centred at (cx, fy). */
export function shCyl(s: Ctx, cx: number, fy: number, rx: number, h: number) {
  const ry = rx * K;
  const pts: [number, number][] = [];
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * TAU,
      px = cx + Math.cos(a) * rx,
      py = fy + Math.sin(a) * ry;
    pts.push([px, py], [px + SUN.x * h, py + SUN.y * h]);
  }
  poly(s, hull(pts));
  s.fill();
}
/** An upright cylinder: body lit from the left, top face, an edge highlight. */
export function cyl(
  c: Ctx,
  cx: number,
  fy: number,
  rx: number,
  h: number,
  col: RGB,
  top?: string,
) {
  const ry = rx * K;
  const yT = fy - h;
  c.fillStyle = lin(c, cx - rx, 0, cx + rx, 0, [
    [0, css(mix(col, [0, 0, 0], 0.15))],
    [0.22, css(mix(col, [255, 255, 255], 0.3))],
    [0.5, css(col)],
    [1, css(mix(col, [0, 0, 0], 0.45))],
  ]);
  c.beginPath();
  c.moveTo(cx - rx, yT);
  c.lineTo(cx - rx, fy);
  c.ellipse(cx, fy, rx, ry, 0, Math.PI, 0, true);
  c.lineTo(cx + rx, yT);
  c.closePath();
  c.fill();
  c.strokeStyle = LINE;
  c.lineWidth = 1;
  c.stroke();
  ellipse(c, cx, yT, rx, ry);
  c.fillStyle = top ?? css(mix(col, [255, 255, 255], 0.2));
  c.fill();
  c.strokeStyle = "rgba(235,242,255,0.3)";
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(cx, yT, rx - 0.5, ry - 0.5, 0, Math.PI * 0.95, Math.PI * 1.75);
  c.stroke();
}
/** A band round an upright cylinder at height z (a rib, a hoop, a flange). */
function hoop(
  c: Ctx,
  cx: number,
  fy: number,
  rx: number,
  z: number,
  col: string,
  w = 1.6,
) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.ellipse(cx, fy - z, rx, rx * K, 0, 0, Math.PI);
  c.stroke();
}
/** A cylinder lying along x, axis at height z over the ground line fy, radius r. */
export function hcyl(
  c: Ctx,
  x0: number,
  x1: number,
  fy: number,
  r: number,
  z: number,
  col: RGB,
) {
  const cy = fy - z;
  c.fillStyle = lin(c, 0, cy - r, 0, cy + r, [
    [0, css(mix(col, [0, 0, 0], 0.1))],
    [0.25, css(mix(col, [255, 255, 255], 0.32))],
    [0.5, css(col)],
    [1, css(mix(col, [0, 0, 0], 0.5))],
  ]);
  c.fillRect(x0, cy - r, x1 - x0, 2 * r);
  c.strokeStyle = LINE;
  c.lineWidth = 1;
  c.strokeRect(x0, cy - r, x1 - x0, 2 * r);
  ellipse(c, x1, cy, r * 0.32, r);
  c.fillStyle = css(mix(col, [0, 0, 0], 0.3));
  c.fill();
  c.stroke();
}
/** A cylinder lying along y (a pipe on the floor running away from the camera). */
export function vcyl(
  c: Ctx,
  cx: number,
  y0: number,
  y1: number,
  r: number,
  col: RGB,
) {
  c.fillStyle = lin(c, cx - r, 0, cx + r, 0, [
    [0, css(mix(col, [0, 0, 0], 0.15))],
    [0.28, css(mix(col, [255, 255, 255], 0.3))],
    [0.55, css(col)],
    [1, css(mix(col, [0, 0, 0], 0.5))],
  ]);
  c.fillRect(cx - r, y0, 2 * r, y1 - y0);
  c.strokeStyle = LINE;
  c.lineWidth = 1;
  c.strokeRect(cx - r, y0, 2 * r, y1 - y0);
}
/** A stack of insulator sheds (porcelain or brown glaze) from z0, n sheds. */
export function insulator(
  c: Ctx,
  cx: number,
  fy: number,
  z0: number,
  n: number,
  rx: number,
  brown = false,
) {
  const P = brown ? GLAZE : PORCELAIN;
  const step = rx * 0.75;
  // Core.
  c.fillStyle = lin(c, cx - rx * 0.45, 0, cx + rx * 0.45, 0, [
    [0, P.base],
    [0.3, P.lit],
    [1, P.dark],
  ]);
  c.fillRect(cx - rx * 0.4, fy - z0 - n * step, rx * 0.8, n * step);
  for (let k = 0; k < n; k++) {
    const y = fy - z0 - k * step - step * 0.4;
    ellipse(c, cx, y + 1.2, rx, rx * K * 0.6);
    c.fillStyle = P.dark;
    c.fill();
    ellipse(c, cx, y, rx, rx * K * 0.6);
    c.fillStyle = lin(c, cx - rx, 0, cx + rx, 0, [
      [0, P.base],
      [0.3, P.lit],
      [1, P.dark],
    ]);
    c.fill();
    c.strokeStyle = "rgba(255,250,235,0.35)";
    c.lineWidth = 0.8;
    c.beginPath();
    c.ellipse(cx, y, rx * 0.9, rx * K * 0.5, 0, Math.PI * 1.05, Math.PI * 1.6);
    c.stroke();
  }
  // Copper cap.
  const yt = fy - z0 - n * step;
  ellipse(c, cx, yt, rx * 0.5, rx * 0.5 * K);
  c.fillStyle = css(COPPER.lit);
  c.fill();
  c.strokeStyle = css(COPPER.dark);
  c.lineWidth = 0.8;
  c.stroke();
  return yt;
}
export function rivets(c: Ctx, pts: [number, number][], r = 1.6) {
  c.fillStyle = "rgba(5,8,14,0.55)";
  c.beginPath();
  for (const [x, y] of pts) {
    c.moveTo(x + 0.6 + r, y + 0.8);
    c.arc(x + 0.6, y + 0.8, r, 0, TAU);
  }
  c.fill();
  c.fillStyle = css(STEEL.lit);
  c.beginPath();
  for (const [x, y] of pts) {
    c.moveTo(x + r, y);
    c.arc(x, y, r, 0, TAU);
  }
  c.fill();
  c.fillStyle = "rgba(225,234,248,0.6)";
  c.beginPath();
  for (const [x, y] of pts) {
    c.moveTo(x - r * 0.3 + r * 0.45, y - r * 0.35);
    c.arc(x - r * 0.3, y - r * 0.35, r * 0.45, 0, TAU);
  }
  c.fill();
}
/** A yellow warning triangle with a bolt (a sign plate), s px tall. */
export function boltSign(c: Ctx, x: number, y: number, s: number, a = 1) {
  c.save();
  c.globalAlpha *= a;
  poly(c, [
    [x, y - s * 0.55],
    [x + s * 0.55, y + s * 0.45],
    [x - s * 0.55, y + s * 0.45],
  ]);
  c.fillStyle = "#d2ad3c";
  c.fill();
  c.strokeStyle = "#1c1d20";
  c.lineWidth = Math.max(0.8, s * 0.08);
  c.stroke();
  poly(c, [
    [x + s * 0.06, y - s * 0.25],
    [x - s * 0.14, y + s * 0.1],
    [x, y + s * 0.08],
    [x - s * 0.07, y + s * 0.36],
    [x + s * 0.15, y - s * 0.02],
    [x + s * 0.01, y],
  ]);
  c.fillStyle = "#1c1d20";
  c.fill();
  c.restore();
}

// ───────────────────────────── electricity ─────────────────────────────
/** A jagged electric arc from (x0, y0) to (x1, y1), with a fork or two. */
export function bolt(
  c: Ctx,
  r: () => number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  jag: number,
  w = 1.4,
  forks = 2,
) {
  const dx = x1 - x0,
    dy = y1 - y0,
    len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len,
    ny = dx / len;
  const n = Math.max(4, Math.round(len / 11));
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      o = i && i < n ? (r() - 0.5) * jag * Math.sin(Math.PI * t) * 2 : 0;
    pts.push([x0 + dx * t + nx * o, y0 + dy * t + ny * o]);
  }
  const line = (p: [number, number][]) => {
    c.beginPath();
    p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  };
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  c.globalCompositeOperation = "lighter";
  line(pts);
  c.strokeStyle = "rgba(70,130,255,0.22)";
  c.lineWidth = w * 6;
  c.stroke();
  c.strokeStyle = "rgba(130,190,255,0.55)";
  c.lineWidth = w * 2.4;
  c.stroke();
  c.globalCompositeOperation = "source-over";
  c.strokeStyle = "rgba(228,242,255,0.95)";
  c.lineWidth = w * 0.8;
  c.stroke();
  for (let f = 0; f < forks; f++) {
    const k = 1 + Math.floor(r() * (n - 2));
    const [fx, fy] = pts[k];
    const a = Math.atan2(dy, dx) + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7);
    const fl = len * (0.15 + r() * 0.2);
    const fp: [number, number][] = [[fx, fy]];
    let px = fx,
      py = fy;
    for (let s = 0; s < 4; s++) {
      px += Math.cos(a) * fl * 0.25 + (r() - 0.5) * jag;
      py += Math.sin(a) * fl * 0.25 + (r() - 0.5) * jag;
      fp.push([px, py]);
    }
    line(fp);
    c.strokeStyle = "rgba(170,215,255,0.75)";
    c.lineWidth = w * 0.7;
    c.stroke();
  }
  c.restore();
}

// ───────────────────────────── the props ─────────────────────────────

/** A tesla coil on its plinth: insulator column, copper winding, toroid and arcs. */
export function teslaCoil(x: number, fy: number, seed: number): Prop {
  const r = rng(seed);
  const plW = 96,
    plD = 54,
    plH = 20;
  const z1 = plH + 54, // top of the insulator column
    z2 = z1 + 120, // top of the winding
    zt = z2 + 16; // toroid's middle
  const draw = (c: Ctx) => {
    // Plinth: steel with a hazard band on its front.
    box(c, x - plW / 2, fy - plD, plW, plD, plH, STEEL.dark);
    c.save();
    c.beginPath();
    c.rect(x - plW / 2, fy - plH + 4, plW, plH - 8);
    c.clip();
    for (let s = -plW; s < plW; s += 12) {
      poly(c, [
        [x + s, fy - 4],
        [x + s + 6, fy - 4],
        [x + s + 18, fy - plH + 4],
        [x + s + 12, fy - plH + 4],
      ]);
      c.fillStyle = s % 24 ? "rgba(196,160,58,0.8)" : "rgba(30,30,32,0.9)";
      c.fill();
    }
    c.restore();
    rivets(c, [
      [x - plW / 2 + 6, fy - plD - plH + 6],
      [x + plW / 2 - 6, fy - plD - plH + 6],
      [x - plW / 2 + 6, fy - plH - 6],
      [x + plW / 2 - 6, fy - plH - 6],
    ]);
    // A copper ground strap off the plinth.
    c.strokeStyle = css(COPPER.base);
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x + plW / 2 - 10, fy - 6);
    c.quadraticCurveTo(x + plW / 2 + 16, fy + 4, x + plW / 2 + 30, fy + 14);
    c.stroke();
    // Insulator column.
    const cy = fy - plD / 2;
    insulator(c, x, cy, plH, 7, 20, false);
    // Base flange of the winding.
    cyl(c, x, cy - z1 + 6, 26, 8, STEEL.base);
    // The winding: a dark former wound in fine copper.
    cyl(c, x, cy - z1, 19, z2 - z1, hex("#3a2a20"));
    c.save();
    c.beginPath();
    c.rect(x - 19, cy - z2, 38, z2 - z1 + 8);
    c.clip();
    for (let z = z1 + 3, k = 0; z < z2 - 3; z += 2.3, k++) {
      c.strokeStyle = k % 2 ? "rgba(220,140,80,0.9)" : "rgba(150,82,40,0.95)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(x, cy - z, 19, 19 * K, 0, 0.05, Math.PI - 0.05);
      c.stroke();
    }
    // Lit flank and shade on the winding.
    c.fillStyle = lin(c, x - 19, 0, x + 19, 0, [
      [0, "rgba(0,0,0,0.1)"],
      [0.25, "rgba(255,225,190,0.28)"],
      [0.5, "rgba(0,0,0,0)"],
      [1, "rgba(0,0,0,0.5)"],
    ]);
    c.fillRect(x - 19, cy - z2, 38, z2 - z1);
    c.restore();
    // The toroid: a polished aluminium ring.
    const tr = 48,
      tt = 9;
    ellipse(c, x, cy - zt + tt, tr, tr * K * 0.55);
    c.fillStyle = "#4b5566";
    c.fill();
    c.fillStyle = "#4b5566";
    c.fillRect(x - tr, cy - zt - tt + 1, tr * 2, tt * 2);
    ellipse(c, x, cy - zt - tt, tr, tr * K * 0.55);
    c.fillStyle = lin(c, x - tr, cy - zt - 30, x + tr, cy - zt, [
      [0, "#e1e8f2"],
      [0.35, "#a7b3c4"],
      [0.7, "#7b8799"],
      [1, "#5a6577"],
    ]);
    c.fill();
    // Its front flank.
    c.beginPath();
    c.ellipse(x, cy - zt - tt, tr, tr * K * 0.55, 0, 0, Math.PI);
    c.lineTo(x - tr, cy - zt + tt);
    c.ellipse(x, cy - zt + tt, tr, tr * K * 0.55, 0, Math.PI, 0, true);
    c.closePath();
    c.fillStyle = lin(c, x - tr, 0, x + tr, 0, [
      [0, "#6e7a8d"],
      [0.25, "#c9d3e0"],
      [0.6, "#7d899b"],
      [1, "#3c4555"],
    ]);
    c.fill();
    // The hole.
    ellipse(c, x, cy - zt - tt, tr * 0.42, tr * K * 0.22);
    c.fillStyle = "#222a36";
    c.fill();
    c.strokeStyle = "rgba(240,246,255,0.6)";
    c.lineWidth = 1.4;
    c.beginPath();
    c.ellipse(
      x,
      cy - zt - tt,
      tr - 4,
      tr * K * 0.45,
      0,
      Math.PI * 1.05,
      Math.PI * 1.55,
    );
    c.stroke();
    // The discharge ball.
    const by = cy - zt - tt - 8;
    const bg = c.createRadialGradient(x - 2, by - 2, 1, x, by, 8);
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(0.4, "#bfe2ff");
    bg.addColorStop(1, "#4d8fdc");
    c.fillStyle = bg;
    c.beginPath();
    c.arc(x, by, 7, 0, TAU);
    c.fill();
  };
  const glowDraw = (c: Ctx) => {
    const cy = fy - plD / 2;
    const by = cy - zt - 17;
    glow(c, x, by, 110, 90, BLUE, 0.28);
    glow(c, x, by, 40, 34, ARC, 0.4);
    glow(c, x, cy, 150, 150 * K, BLUE, 0.16);
    // Arcs off the toroid: to the air, to the plinth, to the floor.
    for (let k = 0; k < 4; k++) {
      const a = r() * TAU;
      const sx = x + Math.cos(a) * 46,
        sy = cy - zt - 9 + Math.sin(a) * 12;
      const out = 45 + r() * 70;
      const ex = sx + Math.cos(a) * out,
        ey = sy + Math.sin(a) * out * 0.6 + (r() - 0.3) * 40;
      bolt(c, r, sx, sy, ex, ey, 10, 1.1, 1);
    }
    const side = r() < 0.5 ? -1 : 1;
    bolt(c, r, x + side * 44, cy - zt, x + side * 90, cy + 10, 16, 1.5, 2);
    glow(c, x + side * 90, cy + 10, 30, 14, ARC, 0.4);
  };
  const shadow = (s: Ctx) => {
    shBox(s, x - plW / 2, fy - plD, plW, plD, plH);
    shCyl(s, x, fy - plD / 2, 20, z2);
    ellipse(s, x + SUN.x * zt, fy - plD / 2 + SUN.y * zt, 48, 48 * K * 0.6);
    s.fill();
  };
  return { y: fy, draw, shadow, glow: glowDraw };
}

/** An oil-filled transformer: finned tank, conservator, three bushings. */
export function transformer(
  x: number,
  fy: number,
  w: number,
  seed: number,
): Prop {
  const d = 64,
    h = 96;
  const y = fy - d;
  const body = hex("#56686a");
  const draw = (c: Ctx) => {
    // Skid rails.
    c.fillStyle = "#1a1f27";
    c.fillRect(x - 6, fy - 8, w + 12, 9);
    c.fillStyle = "rgba(160,175,195,0.25)";
    c.fillRect(x - 6, fy - 8, w + 12, 1.5);
    box(c, x, y - 4, w, d, h, body);
    // Radiator fins across the front.
    const f0 = y - 4 + d - h + 18,
      f1 = fy - 10;
    for (let fx = x + 10; fx < x + w - 10; fx += 8) {
      c.fillStyle = "rgba(225,240,236,0.18)";
      c.fillRect(fx, f0, 2.5, f1 - f0);
      c.fillStyle = "rgba(5,10,10,0.35)";
      c.fillRect(fx + 3, f0, 3.5, f1 - f0);
    }
    c.fillStyle = "rgba(10,14,16,0.4)";
    c.fillRect(x + 8, f0 - 3, w - 16, 3);
    // Rating plate and warning sign.
    c.fillStyle = "#b8bfc4";
    c.fillRect(x + w * 0.16, f0 + 10, 26, 16);
    c.fillStyle = "rgba(30,36,40,0.7)";
    for (let k = 0; k < 4; k++)
      c.fillRect(x + w * 0.16 + 3, f0 + 13 + k * 3, 20 - k * 3, 1);
    boltSign(c, x + w * 0.78, f0 + 18, 22);
    // Conservator tank along the back of the lid.
    hcyl(
      c,
      x + 14,
      x + w - 30,
      y - 4 + 12 - h,
      11,
      16,
      mix(body, [0, 0, 0], 0.05),
    );
    c.fillStyle = "#2a3236";
    c.fillRect(x + 24, y - h - 4, 4, 12);
    c.fillRect(x + w - 48, y - h - 4, 4, 12);
    // Bushings: brown glazed sheds with copper terminals, bus bars between.
    const tops: [number, number][] = [];
    for (let k = 0; k < 3; k++) {
      const bx = x + w * (0.28 + k * 0.22),
        by = y - 4 + d * 0.7 - h;
      ellipse(c, bx, by, 10, 10 * K);
      c.fillStyle = "#30393c";
      c.fill();
      const yt = insulator(c, bx, by, 0, 6, 9, true);
      tops.push([bx, yt]);
    }
    c.strokeStyle = css(COPPER.dark);
    c.lineWidth = 4;
    c.beginPath();
    tops.forEach(([bx, by], i) => {
      c.moveTo(bx, by);
      c.quadraticCurveTo(bx + 8, by - 30 - i * 6, bx + 30 + i * 10, by - 54);
    });
    c.stroke();
    c.strokeStyle = css(COPPER.lit);
    c.lineWidth = 1.6;
    c.stroke();
    rivets(c, [
      [x + 6, y - 4 - h + 5],
      [x + w - 6, y - 4 - h + 5],
      [x + 6, y - 4 + d - h - 4],
      [x + w - 6, y - 4 + d - h - 4],
    ]);
    // Oil weep down the front.
    const r = rng(seed);
    for (let k = 0; k < 3; k++) {
      const ox = x + 14 + r() * (w - 28);
      c.fillStyle = "rgba(20,16,10,0.25)";
      c.fillRect(ox, f0, 3, (f1 - f0) * (0.3 + r() * 0.6));
    }
  };
  const shadow = (s: Ctx) => {
    shBox(s, x - 4, y - 4, w + 8, d + 4, h + 40);
  };
  const floor = (c: Ctx) => {
    // Oil stain under it.
    ellipse(c, x + w * 0.6, fy + 8, w * 0.45, 16);
    c.fillStyle = "rgba(8,8,12,0.3)";
    c.fill();
  };
  return { y: fy, draw, shadow, floor };
}

/** A capacitor bank: a low rack of cans in rows with copper bus bars. */
export function capBank(
  x: number,
  fy: number,
  cols: number,
  rows: number,
): Prop {
  const pitch = 30,
    rp = 24;
  const w = cols * pitch + 14,
    d = rows * rp + 12,
    h = 14;
  const y = fy - d;
  const draw = (c: Ctx) => {
    box(c, x, y, w, d, h, STEEL.dark);
    c.fillStyle = "rgba(196,160,58,0.8)";
    c.fillRect(x + 4, fy - h + 4, w - 8, 3);
    for (let j = 0; j < rows; j++) {
      const cy = y + 6 + rp * (j + 0.6) - h;
      for (let i = 0; i < cols; i++) {
        const cx = x + 7 + pitch * (i + 0.5);
        cyl(c, cx, cy, 11, 46, hex(j % 2 ? "#7f90a5" : "#8c9cb0"));
        hoop(c, cx, cy, 11, 8, "rgba(20,26,36,0.5)", 1.2);
        // Terminals.
        const ty = cy - 46;
        for (const [ox, col] of [
          [-4, "#2b2b2e"],
          [4, "#9b4a3c"],
        ] as [number, string][]) {
          ellipse(c, cx + ox, ty, 2.2, 1.6);
          c.fillStyle = col;
          c.fill();
        }
      }
      // Bus bar along the row.
      const by = cy - 46 - 1;
      c.fillStyle = css(COPPER.dark);
      c.fillRect(x + 7 + pitch * 0.5 - 4, by - 1.5, pitch * (cols - 1) + 8, 4);
      c.fillStyle = css(COPPER.lit);
      c.fillRect(
        x + 7 + pitch * 0.5 - 4,
        by - 1.5,
        pitch * (cols - 1) + 8,
        1.5,
      );
    }
  };
  const shadow = (s: Ctx) => shBox(s, x, y, w, d, h + 46);
  return { y: fy, draw, shadow };
}

/** A cable tray on low stands: rails, a slatted bed and a bundle of cables. */
export function cableTray(
  x0: number,
  y0: number,
  len: number,
  horizontal: boolean,
  seed: number,
  skip?: [number, number],
): Prop {
  const r = rng(seed);
  const tw = 28,
    z = 12;
  const cols = [
    "#16181c",
    "#2c2f35",
    "#33507a",
    "#7a5532",
    "#3c5a3f",
    "#202227",
    "#5d3a3a",
  ];
  const cables = Array.from({ length: 6 }, (_, k) => ({
    col: cols[(k + seed) % cols.length],
    o: 5 + k * 3.3 + (r() - 0.5),
    w: 2.2 + r() * 1.6,
    ph: r() * 10,
  }));
  const segs: [number, number][] = skip
    ? [
        [0, skip[0]],
        [skip[1], len],
      ]
    : [[0, len]];
  const draw = (c: Ctx) => {
    for (const [a, b] of segs) {
      if (horizontal) {
        const y = y0 - z;
        // Stands.
        for (let s = a + 30; s < b; s += 120) {
          c.fillStyle = "#1c222c";
          c.fillRect(x0 + s, y + tw, 4, z);
        }
        c.fillStyle = "#151a22";
        c.fillRect(x0 + a, y, b - a, tw);
        c.strokeStyle = "rgba(60,70,84,0.7)";
        c.lineWidth = 1;
        c.beginPath();
        for (let s = a + 6; s < b; s += 14) {
          c.moveTo(x0 + s, y + 2);
          c.lineTo(x0 + s, y + tw - 2);
        }
        c.stroke();
        for (const cb of cables) {
          c.strokeStyle = cb.col;
          c.lineWidth = cb.w;
          c.beginPath();
          for (let s = a; s <= b; s += 20) {
            const yy = y + cb.o + Math.sin(s / 60 + cb.ph) * 0.9;
            if (s === a) c.moveTo(x0 + s, yy);
            else c.lineTo(x0 + s, yy);
          }
          c.stroke();
        }
        c.strokeStyle = "rgba(200,210,225,0.18)";
        c.lineWidth = 0.8;
        c.beginPath();
        for (const cb of cables) {
          c.moveTo(x0 + a, y + cb.o - cb.w * 0.3);
          c.lineTo(x0 + b, y + cb.o - cb.w * 0.3);
        }
        c.stroke();
        // Cable ties.
        c.fillStyle = "rgba(210,215,220,0.5)";
        for (let s = a + 25; s < b; s += 45)
          c.fillRect(x0 + s, y + 3, 1.6, tw - 6);
        // Rails: lit top rail, side rail.
        c.fillStyle = css(STEEL.lit);
        c.fillRect(x0 + a, y - 2, b - a, 3);
        c.fillStyle = css(STEEL.base);
        c.fillRect(x0 + a, y + tw - 1, b - a, 3);
        c.fillStyle = css(STEEL.dark);
        c.fillRect(x0 + a, y + tw + 2, b - a, 4);
      } else {
        const x = x0;
        c.fillStyle = "#151a22";
        c.fillRect(x, y0 + a - z, tw, b - a);
        c.strokeStyle = "rgba(60,70,84,0.7)";
        c.lineWidth = 1;
        c.beginPath();
        for (let s = a + 6; s < b; s += 14) {
          c.moveTo(x + 2, y0 + s - z);
          c.lineTo(x + tw - 2, y0 + s - z);
        }
        c.stroke();
        for (const cb of cables) {
          c.strokeStyle = cb.col;
          c.lineWidth = cb.w;
          c.beginPath();
          for (let s = a; s <= b; s += 20) {
            const xx = x + cb.o + Math.sin(s / 60 + cb.ph) * 0.9;
            if (s === a) c.moveTo(xx, y0 + s - z);
            else c.lineTo(xx, y0 + s - z);
          }
          c.stroke();
        }
        c.strokeStyle = "rgba(200,210,225,0.16)";
        c.lineWidth = 0.8;
        c.beginPath();
        for (const cb of cables) {
          c.moveTo(x + cb.o - cb.w * 0.3, y0 + a - z);
          c.lineTo(x + cb.o - cb.w * 0.3, y0 + b - z);
        }
        c.stroke();
        c.fillStyle = "rgba(210,215,220,0.5)";
        for (let s = a + 25; s < b; s += 45)
          c.fillRect(x + 3, y0 + s - z, tw - 6, 1.6);
        c.fillStyle = css(STEEL.lit);
        c.fillRect(x - 2, y0 + a - z, 3, b - a);
        c.fillStyle = css(STEEL.dark);
        c.fillRect(x + tw - 1, y0 + a - z, 4, b - a);
        // The end's face toward the camera.
        c.fillStyle = css(STEEL.dark);
        c.fillRect(x - 2, y0 + b - z, tw + 5, z);
      }
    }
  };
  const shadow = (s: Ctx) => {
    for (const [a, b] of segs) {
      if (horizontal) s.fillRect(x0 + a + 4, y0 - 2, b - a, tw * 0.5 + 6);
      else s.fillRect(x0 + 6, y0 + a, tw + 2, b - a);
    }
  };
  return { y: horizontal ? y0 + tw : y0 + len, draw, shadow };
}

/** A control desk: a steel console with dials, scopes and switches, and its stool. */
export function desk(
  x: number,
  fy: number,
  w: number,
  seed: number,
  flip = false,
): Prop {
  const r = rng(seed);
  const d = 44,
    h = 42,
    rise = 30;
  const y = fy - d;
  const draw = (c: Ctx) => {
    // Raised back panel with meters.
    box(c, x, y - 10, w, 14, h + rise + 24, hex("#3c4656"));
    const mY = y - 10 + 14 - (h + rise + 24) + 8;
    for (let k = 0; k < Math.floor(w / 38); k++) {
      const mx = x + 12 + k * 38;
      c.fillStyle = "#cfc9b6";
      c.fillRect(mx, mY, 26, 18);
      c.strokeStyle = "#1a1d22";
      c.lineWidth = 1.2;
      c.strokeRect(mx, mY, 26, 18);
      c.strokeStyle = "#2b2b2b";
      c.lineWidth = 0.8;
      c.beginPath();
      c.arc(mx + 13, mY + 17, 12, Math.PI * 1.15, Math.PI * 1.85);
      c.stroke();
      const a = Math.PI * (1.2 + r() * 0.6);
      c.strokeStyle = "#8d2a24";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(mx + 13, mY + 17);
      c.lineTo(mx + 13 + Math.cos(a) * 12, mY + 17 + Math.sin(a) * 12);
      c.stroke();
    }
    // The desk body.
    box(c, x, y, w, d, h, hex("#465264"));
    // The sloped console face (between back and front).
    const top = y - h,
      backZ = rise;
    poly(c, [
      [x, top + 4 - backZ],
      [x + w, top + 4 - backZ],
      [x + w, top + d - 6],
      [x, top + d - 6],
    ]);
    c.fillStyle = lin(c, 0, top - backZ, 0, top + d, [
      [0, "#2c3442"],
      [1, "#3d4859"],
    ]);
    c.fill();
    c.strokeStyle = LINE;
    c.lineWidth = 1;
    c.stroke();
    c.fillStyle = "rgba(220,230,245,0.3)";
    c.fillRect(x, top + d - 7, w, 1.4);
    // Scopes: green phosphor screens with traces.
    const sy = top - backZ + 10;
    for (let k = 0; k < 2; k++) {
      const sx = x + 10 + k * (w * 0.5);
      c.fillStyle = "#0d1f18";
      c.fillRect(sx, sy, w * 0.3, 20);
      c.strokeStyle = "rgba(120,230,160,0.85)";
      c.lineWidth = 1;
      c.beginPath();
      for (let t = 0; t <= 20; t++) {
        const px = sx + 2 + (t / 20) * (w * 0.3 - 4);
        const py =
          sy + 10 + Math.sin(t * (0.8 + k * 0.6) + seed) * 6 * (k ? r() : 1);
        if (t) c.lineTo(px, py);
        else c.moveTo(px, py);
      }
      c.stroke();
      c.strokeStyle = "#11151b";
      c.lineWidth = 2;
      c.strokeRect(sx, sy, w * 0.3, 20);
      // Dials next to it.
      const dx = sx + w * 0.3 + 12;
      ellipse(c, dx, sy + 10, 7, 6);
      c.fillStyle = "#d6cfba";
      c.fill();
      c.strokeStyle = "#1b1d21";
      c.stroke();
      c.beginPath();
      c.moveTo(dx, sy + 10);
      const a = r() * TAU;
      c.lineTo(dx + Math.cos(a) * 5, sy + 10 + Math.sin(a) * 4);
      c.strokeStyle = "#7d2722";
      c.stroke();
    }
    // Rows of switches and lamps.
    const ry = top + 12;
    for (let k = 0; k < Math.floor((w - 20) / 9); k++) {
      const bx = x + 10 + k * 9;
      c.fillStyle = "#15191f";
      c.fillRect(bx, ry, 5, 7);
      c.fillStyle = "#b9c0c9";
      c.fillRect(bx + 1.5, ry + (hash(k, seed) < 0.5 ? 0 : 3.5), 2, 3.5);
      const lamp = hash(k, seed, 3);
      c.fillStyle = lamp < 0.4 ? "#73d68f" : lamp < 0.7 ? "#e1b24a" : "#5d6573";
      c.beginPath();
      c.arc(bx + 2.5, ry + 14, 1.8, 0, TAU);
      c.fill();
    }
    // Front: vent slots and a clipboard.
    c.fillStyle = "rgba(8,12,18,0.45)";
    for (let k = 0; k < 4; k++)
      c.fillRect(x + w * 0.62, fy - h + 10 + k * 6, w * 0.3, 2);
    c.fillStyle = "#c9c2ae";
    c.fillRect(x + 12, top + d - 22, 14, 11);
    // A stool in front.
    const stx = x + w * (flip ? 0.3 : 0.55),
      sty = fy + 26;
    c.fillStyle = "#1c2028";
    c.fillRect(stx - 1.5, sty - 22, 3, 22);
    ellipse(c, stx, sty, 10, 4);
    c.fillStyle = "#1c2028";
    c.fill();
    cyl(c, stx, sty - 22, 11, 5, hex("#40495a"));
  };
  const shadow = (s: Ctx) => {
    shBox(s, x, y - 10, w, d + 10, h + rise);
    shCyl(s, x + w * (flip ? 0.3 : 0.55), fy + 26, 10, 26);
  };
  const glowDraw = (c: Ctx) => {
    const top = y - h;
    for (let k = 0; k < 2; k++)
      glow(
        c,
        x + 10 + k * (w * 0.5) + w * 0.15,
        top - rise + 20,
        w * 0.25,
        18,
        [110, 230, 160],
        0.22,
      );
  };
  return { y: fy + 26, draw, shadow, glow: glowDraw };
}

/** A row of electrical cabinets: vented doors, lamps, a warning sticker. */
export function cabinets(x: number, fy: number, n: number, seed: number): Prop {
  const cw = 64,
    d = 36,
    h = 118;
  const y = fy - d;
  const draw = (c: Ctx) => {
    for (let k = 0; k < n; k++) {
      const cx = x + k * cw;
      const tone = hash(k, seed);
      const col =
        tone < 0.6
          ? hex("#55606f")
          : tone < 0.85
            ? hex("#5b6a63")
            : hex("#6a6450");
      box(c, cx, y, cw - 2, d, h, col);
      const fy0 = y + d - h;
      // Door seam, handle, vents.
      c.fillStyle = "rgba(6,9,14,0.6)";
      c.fillRect(cx + cw / 2 - 1.5, fy0 + 4, 1.4, h - 8);
      c.fillStyle = "#1c2027";
      c.fillRect(cx + cw / 2 + 4, fy0 + h * 0.45, 3, 12);
      for (let v = 0; v < 5; v++) {
        c.fillStyle = "rgba(6,9,14,0.55)";
        c.fillRect(cx + 6, fy + -14 - v * 5, cw / 2 - 12, 2);
        c.fillRect(cx + cw / 2 + 4, fy - 14 - v * 5, cw / 2 - 12, 2);
      }
      // Lamps.
      for (let l = 0; l < 3; l++) {
        const on = hash(k, l, seed) < 0.55;
        c.fillStyle = on ? (l === 1 ? "#e3b04c" : "#7ad693") : "#3a404a";
        c.beginPath();
        c.arc(cx + 10 + l * 8, fy0 + 12, 2.2, 0, TAU);
        c.fill();
      }
      if (hash(k, seed, 7) < 0.6) boltSign(c, cx + cw * 0.27, fy0 + 34, 14);
      // A label.
      c.fillStyle = "#c7c3b4";
      c.fillRect(cx + cw / 2 + 6, fy0 + 10, 18, 7);
    }
    // Cable glands and conduits off the top.
    c.strokeStyle = "#1a1d23";
    c.lineWidth = 4;
    c.beginPath();
    for (let k = 0; k < n; k++) {
      const gx = x + k * cw + cw * 0.5,
        gy = y - h + d * 0.4;
      c.moveTo(gx, gy);
      c.lineTo(gx, gy - 26);
    }
    c.stroke();
  };
  const shadow = (s: Ctx) => shBox(s, x, y, n * cw, d, h);
  const glowDraw = (c: Ctx) => {
    for (let k = 0; k < n; k++)
      glow(c, x + k * cw + 18, y + d - h + 12, 16, 10, [120, 230, 150], 0.2);
  };
  return { y: fy, draw, shadow, glow: glowDraw };
}

/** A pipe run on the floor (axis-aligned segments) with flanges, saddles and valve wheels. */
export function pipe(
  pts: [number, number][],
  r: number,
  col: RGB,
  seed: number,
): Prop[] {
  const out: Prop[] = [];
  const rr = rng(seed);
  const z = r + 6;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i],
      [bx, by] = pts[i + 1];
    if (ay === by) {
      const x0 = Math.min(ax, bx),
        x1 = Math.max(ax, bx);
      const valves: number[] = [];
      for (let s = x0 + 140; s < x1 - 60; s += 520 + rr() * 420) valves.push(s);
      out.push({
        y: ay + r,
        draw: (c) => {
          for (let s = x0 + 60; s < x1; s += 170) {
            c.fillStyle = "#151a22";
            c.fillRect(s - 6, ay - 6, 12, 8);
          }
          hcyl(c, x0, x1, ay, r, z, col);
          for (let s = x0 + 90; s < x1 - 10; s += 170) {
            c.fillStyle = lin(c, 0, ay - z - r - 2, 0, ay - z + r + 2, [
              [0, css(mix(col, [255, 255, 255], 0.25))],
              [1, css(mix(col, [0, 0, 0], 0.5))],
            ]);
            c.fillRect(s, ay - z - r - 2, 6, 2 * r + 4);
            c.fillStyle = "rgba(230,236,245,0.5)";
            c.fillRect(s + 1, ay - z - r - 1, 1.2, 2);
          }
          for (const v of valves) wheel(c, v, ay - z - r, 11);
        },
        shadow: (s) => s.fillRect(x0 + 4, ay - 2, x1 - x0, r + 6),
      });
    } else {
      const y0 = Math.min(ay, by),
        y1 = Math.max(ay, by);
      out.push({
        y: y1,
        draw: (c) => {
          vcyl(c, ax, y0 - z, y1 - z, r, col);
          for (let s = y0 + 80; s < y1 - 10; s += 170) {
            c.fillStyle = lin(c, ax - r - 2, 0, ax + r + 2, 0, [
              [0, css(mix(col, [255, 255, 255], 0.25))],
              [1, css(mix(col, [0, 0, 0], 0.5))],
            ]);
            c.fillRect(ax - r - 2, s - z, 2 * r + 4, 5);
          }
          // Elbow at each end.
          for (const ey of [y0, y1]) {
            ellipse(c, ax, ey - z, r + 1, r * 0.8);
            c.fillStyle = css(mix(col, [0, 0, 0], 0.2));
            c.fill();
          }
          if (y1 - y0 > 300) wheel(c, ax + r + 6, (y0 + y1) / 2 - z, 10);
        },
        shadow: (s) => s.fillRect(ax + r * 0.4, y0, r + 8, y1 - y0),
      });
    }
  }
  return out;
}
/** A valve's handwheel seen from above. */
export function wheel(c: Ctx, x: number, y: number, r: number) {
  c.fillStyle = "#2b2f36";
  c.fillRect(x - 2, y - 2, 4, 9);
  ellipse(c, x, y, r, r * K);
  c.strokeStyle = "#5a2420";
  c.lineWidth = 3.4;
  c.stroke();
  c.strokeStyle = "#a54a3c";
  c.lineWidth = 1.6;
  c.beginPath();
  c.ellipse(x, y - 0.6, r, r * K, 0, Math.PI, TAU);
  c.stroke();
  c.lineWidth = 1.2;
  c.strokeStyle = "#6e3029";
  c.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI;
    c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r * K);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * K);
  }
  c.stroke();
}

/** A steel drum (oil, coolant): ribs, a bung, rust or paint. */
export function drumBarrel(
  x: number,
  fy: number,
  col: RGB,
  tipped = false,
): Prop {
  const rx = 15,
    h = 40;
  const draw = (c: Ctx) => {
    if (tipped) {
      hcyl(c, x - 20, x + 20, fy, rx, rx, col);
      c.strokeStyle = "rgba(10,10,14,0.4)";
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(x - 8, fy - 2 * rx);
      c.lineTo(x - 8, fy);
      c.moveTo(x + 8, fy - 2 * rx);
      c.lineTo(x + 8, fy);
      c.stroke();
      return;
    }
    cyl(c, x, fy, rx, h, col);
    hoop(c, x, fy, rx, 13, "rgba(10,12,16,0.45)");
    hoop(c, x, fy, rx, 27, "rgba(10,12,16,0.45)");
    hoop(c, x, fy, rx, h - 1, "rgba(235,240,250,0.35)", 1.2);
    ellipse(c, x - 5, fy - h - 1, 2.6, 1.8);
    c.fillStyle = "rgba(10,12,16,0.6)";
    c.fill();
    ellipse(c, x - 3, fy - h + 2, 6, 3);
    c.fillStyle = "rgba(90,50,24,0.35)";
    c.fill();
  };
  const shadow = (s: Ctx) =>
    tipped ? s.fillRect(x - 18, fy - 4, 46, 10) : shCyl(s, x, fy, rx, h);
  return { y: fy + rx * K, draw, shadow };
}

/** A crate: wooden planks with battens and a stencil, or a ribbed steel case. */
export function crate(
  x: number,
  fy: number,
  w: number,
  d: number,
  h: number,
  wood: boolean,
  seed: number,
): Prop {
  const y = fy - d;
  const draw = (c: Ctx) => {
    const col = wood
      ? hex(hash(seed) < 0.5 ? "#8a6744" : "#7a5c3e")
      : hex("#556274");
    box(c, x, y, w, d, h, col);
    c.strokeStyle = wood ? "rgba(40,24,12,0.5)" : "rgba(10,14,20,0.5)";
    c.lineWidth = 1;
    c.beginPath();
    const ft = y + d - h;
    for (let k = 1; k < 4; k++) {
      c.moveTo(x, ft + (h * k) / 4);
      c.lineTo(x + w, ft + (h * k) / 4);
    }
    for (let k = 1; k < 3; k++) {
      c.moveTo(x + (w * k) / 3, y - h);
      c.lineTo(x + (w * k) / 3, y - h + d);
    }
    c.stroke();
    if (wood) {
      c.strokeStyle = "rgba(60,38,20,0.7)";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x + 3, ft + 3);
      c.lineTo(x + w - 3, fy - 3);
      c.stroke();
      // A "this way up" stencil: two arrows, no words.
      c.fillStyle = "rgba(25,18,10,0.55)";
      const ah = h * 0.32,
        aw = ah * 0.5;
      for (const ax of [x + w * 0.35, x + w * 0.62]) {
        const ay = ft + h * 0.5 + (hash(seed, 2) - 0.5) * 4;
        poly(c, [
          [ax, ay - ah / 2],
          [ax + aw / 2, ay - ah / 8],
          [ax + aw / 6, ay - ah / 8],
          [ax + aw / 6, ay + ah / 2],
          [ax - aw / 6, ay + ah / 2],
          [ax - aw / 6, ay - ah / 8],
          [ax - aw / 2, ay - ah / 8],
        ]);
        c.fill();
      }
    } else {
      c.fillStyle = "rgba(196,160,58,0.8)";
      c.fillRect(x + 4, ft + h * 0.4, w - 8, 4);
    }
  };
  const shadow = (s: Ctx) => shBox(s, x, y, w, d, h);
  return { y: fy, draw, shadow };
}

/** A cable reel standing on end: wooden flanges, a core wound with cable. */
export function spool(x: number, fy: number, r: number, cable: string): Prop {
  const draw = (c: Ctx) => {
    const wood = hex("#8d6a46");
    cyl(c, x, fy, r, 6, wood);
    cyl(c, x, fy - 6, r * 0.66, 22, hex("#22252b"));
    c.save();
    c.beginPath();
    c.rect(x - r, fy - 30, 2 * r, 30);
    c.clip();
    for (let z = 8; z < 28; z += 2.6) hoop(c, x, fy, r * 0.66, z, cable, 1.6);
    c.restore();
    cyl(c, x, fy - 28, r, 6, wood, "#a88560");
    ellipse(c, x, fy - 34, r * 0.2, r * 0.2 * K);
    c.fillStyle = "#3a2a1a";
    c.fill();
    c.strokeStyle = "rgba(60,40,22,0.5)";
    c.lineWidth = 1;
    for (let k = 1; k < 4; k++) {
      c.beginPath();
      c.ellipse(
        x,
        fy - 34,
        r * (0.25 + k * 0.22),
        r * (0.25 + k * 0.22) * K,
        0,
        0,
        TAU,
      );
      c.stroke();
    }
    // The loose end trailing off.
    c.strokeStyle = cable;
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(x + r * 0.66, fy - 12);
    c.bezierCurveTo(
      x + r * 1.4,
      fy - 4,
      x + r * 1.2,
      fy + 18,
      x + r * 2.4,
      fy + 22,
    );
    c.stroke();
  };
  const shadow = (s: Ctx) => shCyl(s, x, fy, r, 34);
  return { y: fy + r * K, draw, shadow };
}

/** A floodlight on a pole with a cantilevered head; its light pool on the floor. */
export function lamp(x: number, fy: number, dir: number, warm = true): Prop {
  const h = 190,
    reach = 46 * dir;
  const col: RGB = warm ? WARM : [190, 215, 255];
  const draw = (c: Ctx) => {
    ellipse(c, x, fy, 10, 5);
    c.fillStyle = "#1a1f27";
    c.fill();
    c.fillStyle = lin(c, x - 3, 0, x + 3, 0, [
      [0, "#7a8597"],
      [1, "#2a313d"],
    ]);
    c.fillRect(x - 3, fy - h, 6, h);
    c.strokeStyle = "#2a313d";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x, fy - h + 4);
    c.lineTo(x + reach, fy - h + 10);
    c.stroke();
    // The head.
    poly(c, [
      [x + reach - 14, fy - h + 4],
      [x + reach + 14, fy - h + 4],
      [x + reach + 10, fy - h + 16],
      [x + reach - 10, fy - h + 16],
    ]);
    c.fillStyle = "#39414f";
    c.fill();
    c.fillStyle = warm ? "#ffe6b8" : "#e2efff";
    c.fillRect(x + reach - 9, fy - h + 14, 18, 3);
  };
  const shadow = (s: Ctx) => {
    s.save();
    s.lineWidth = 5;
    s.beginPath();
    s.moveTo(x, fy);
    s.lineTo(x + SUN.x * h, fy + SUN.y * h);
    s.stroke();
    s.restore();
  };
  const floor = (c: Ctx) => glow(c, x + reach, fy + 30, 160, 86, col, 0.2);
  const glowDraw = (c: Ctx) => {
    glow(c, x + reach, fy - h + 16, 26, 14, col, 0.55);
    glow(c, x + reach, fy - h + 60, 30, 70, col, 0.06);
  };
  return { y: fy + 5, draw, shadow, floor, glow: glowDraw };
}

/** A warning board on two legs: a yellow bolt and a dark plate. */
export function signBoard(x: number, fy: number): Prop {
  const draw = (c: Ctx) => {
    c.fillStyle = "#20252e";
    c.fillRect(x - 18, fy - 40, 3, 40);
    c.fillRect(x + 15, fy - 40, 3, 40);
    c.fillStyle = "#c9cdd2";
    c.fillRect(x - 22, fy - 68, 44, 34);
    c.strokeStyle = "#1c1d20";
    c.lineWidth = 1.5;
    c.strokeRect(x - 22, fy - 68, 44, 34);
    boltSign(c, x, fy - 55, 18);
    c.fillStyle = "#8a2b26";
    c.fillRect(x - 18, fy - 42, 36, 5);
  };
  const shadow = (s: Ctx) => s.fillRect(x - 18, fy - 3, 44 + SUN.x * 60, 6);
  return { y: fy, draw, shadow };
}

/** A traffic cone (muted orange, white band). */
export function cone(x: number, fy: number): Prop {
  const draw = (c: Ctx) => {
    c.fillStyle = "#1f2228";
    c.fillRect(x - 11, fy - 4, 22, 5);
    poly(c, [
      [x - 3, fy - 30],
      [x + 3, fy - 30],
      [x + 9, fy - 4],
      [x - 9, fy - 4],
    ]);
    c.fillStyle = lin(c, x - 9, 0, x + 9, 0, [
      [0, "#e08a4a"],
      [1, "#8c4a22"],
    ]);
    c.fill();
    c.fillStyle = "rgba(225,222,210,0.85)";
    c.fillRect(x - 5.5, fy - 19, 11, 4);
  };
  const shadow = (s: Ctx) => s.fillRect(x - 4, fy - 3, 22, 5);
  return { y: fy, draw, shadow };
}

/** A workbench with a vice, tools and a toolbox. */
export function bench(x: number, fy: number, w: number): Prop {
  const d = 40,
    h = 40;
  const y = fy - d;
  const draw = (c: Ctx) => {
    c.fillStyle = "#1c2129";
    c.fillRect(x + 4, fy - h, 5, h);
    c.fillRect(x + w - 9, fy - h, 5, h);
    c.fillStyle = "rgba(10,14,20,0.6)";
    c.fillRect(x + 8, fy - 12, w - 16, 4);
    // The top: worn wood.
    box(c, x, y - (h - 6), w, d, 6, hex("#7e6448"));
    const ty = y - h;
    // Toolbox (dark red), vice, a wrench, a coil of wire.
    box(c, x + w * 0.6, ty + 6, 40, 20, 18, hex("#7d3029"));
    c.fillStyle = "#1f1f22";
    c.fillRect(x + w * 0.6 + 14, ty + 6 - 21, 12, 3);
    c.fillStyle = "#44505f";
    c.fillRect(x + 10, ty - 2, 22, 12);
    c.fillStyle = "#2b333e";
    c.fillRect(x + 14, ty - 8, 14, 6);
    c.strokeStyle = "#9aa6b6";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + w * 0.38, ty + 4);
    c.lineTo(x + w * 0.5, ty + 12);
    c.stroke();
    c.strokeStyle = css(COPPER.lit);
    c.lineWidth = 1.2;
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.ellipse(x + w * 0.3, ty + 14, 9 - k, 4 - k * 0.4, 0, 0, TAU);
      c.stroke();
    }
  };
  const shadow = (s: Ctx) => shBox(s, x, y, w, d, h);
  return { y: fy, draw, shadow };
}

/** An I-beam column rising out of view, with a base plate and bolts. */
export function column(x: number, fy: number, h: number): Prop {
  const draw = (c: Ctx) => {
    c.fillStyle = "#1a1f28";
    c.fillRect(x - 20, fy - 10, 40, 12);
    c.fillStyle = "#2c3441";
    c.fillRect(x - 20, fy - 16, 40, 8);
    c.fillStyle = sideLit(c, x - 14, 28, hex("#3f4a5b"), 0.3);
    c.fillRect(x - 14, fy - h, 28, h - 12);
    c.fillStyle = "rgba(8,10,16,0.5)";
    c.fillRect(x - 5, fy - h, 10, h - 12);
    c.fillStyle = "rgba(200,212,230,0.25)";
    c.fillRect(x - 14, fy - h, 2, h - 12);
    // A hazard sleeve near the foot.
    for (let k = 0; k < 4; k++) {
      c.fillStyle = k % 2 ? "rgba(28,28,30,0.9)" : "rgba(188,152,54,0.85)";
      c.fillRect(x - 14, fy - 60 + k * 10, 28, 10);
    }
    rivets(c, [
      [x - 16, fy - 12],
      [x + 16, fy - 12],
    ]);
  };
  const shadow = (s: Ctx) => {
    poly(s, [
      [x - 14, fy],
      [x + 14, fy],
      [x + 14 + SUN.x * h, fy + SUN.y * h],
      [x - 14 + SUN.x * h, fy + SUN.y * h],
    ]);
    s.fill();
  };
  return { y: fy, draw, shadow };
}

/** A dynamo on its skid at the back of the hall: ribbed casing, end bells, slip rings. */
export function dynamo(x: number, fy: number, w: number): Prop {
  const r = 58,
    z = r + 16,
    d = 2 * r * K + 20;
  const col = hex("#3f5462");
  const draw = (c: Ctx) => {
    box(c, x - 12, fy - d, w + 24, d, 16, STEEL.dark);
    // Feet.
    c.fillStyle = "#1a2029";
    c.fillRect(x + 20, fy - d * 0.5 - 30, 30, 30);
    c.fillRect(x + w - 50, fy - d * 0.5 - 30, 30, 30);
    const ay = fy - d * 0.5;
    hcyl(c, x, x + w * 0.78, ay, r, z, col);
    // Ribs.
    for (let s = x + 14; s < x + w * 0.78 - 6; s += 13) {
      c.fillStyle = "rgba(220,235,245,0.13)";
      c.fillRect(s, ay - z - r + 3, 3, 2 * r - 6);
      c.fillStyle = "rgba(4,8,12,0.35)";
      c.fillRect(s + 3, ay - z - r + 3, 4, 2 * r - 6);
    }
    // End bell and slip rings.
    hcyl(
      c,
      x + w * 0.78,
      x + w * 0.9,
      ay,
      r * 0.7,
      z,
      mix(col, [0, 0, 0], 0.15),
    );
    hcyl(c, x + w * 0.9, x + w, ay, r * 0.35, z, COPPER.base);
    for (let s = x + w * 0.91; s < x + w - 3; s += 6) {
      c.fillStyle = "rgba(255,220,180,0.4)";
      c.fillRect(s, ay - z - r * 0.35, 1.5, r * 0.7);
    }
    // Name plate and terminal box.
    c.fillStyle = "#b7a879";
    c.fillRect(x + w * 0.3, ay - z - 14, 50, 18);
    c.fillStyle = "rgba(40,34,20,0.7)";
    c.fillRect(x + w * 0.3 + 5, ay - z - 9, 40, 3);
    c.fillRect(x + w * 0.3 + 5, ay - z - 3, 28, 2);
    box(c, x + w * 0.5, ay - z - r + 10, 46, 20, 26, mix(col, [0, 0, 0], 0.1));
  };
  const shadow = (s: Ctx) => shBox(s, x - 12, fy - d, w + 24, d, z + r);
  return { y: fy, draw, shadow };
}

/** A gantry crane: two legs, a box beam high up, a trolley and a hook. */
export function gantry(x0: number, x1: number, fy: number, h: number): Prop {
  const draw = (c: Ctx) => {
    for (const x of [x0, x1]) {
      c.fillStyle = "#1a1f28";
      c.fillRect(x - 24, fy - 10, 48, 12);
      c.fillStyle = sideLit(c, x - 12, 24, hex("#a4842e"), 0.3);
      c.fillRect(x - 12, fy - h, 24, h - 8);
      c.strokeStyle = "rgba(20,16,8,0.5)";
      c.lineWidth = 1.5;
      c.beginPath();
      for (let y = fy - h + 20; y < fy - 20; y += 40) {
        c.moveTo(x - 12, y);
        c.lineTo(x + 12, y + 20);
      }
      c.stroke();
    }
    // The beam.
    box(c, x0 - 24, fy - h - 20, x1 - x0 + 48, 22, 26, hex("#b08f34"));
    c.fillStyle = "rgba(25,20,10,0.8)";
    for (let s = x0; s < x1; s += 30) c.fillRect(s, fy - h - 8, 14, 6);
    // Trolley, chain, hook.
    const tx = x0 + (x1 - x0) * 0.62;
    box(c, tx - 26, fy - h - 26, 52, 26, 20, STEEL.base);
    c.strokeStyle = "#2a2f38";
    c.lineWidth = 2;
    c.setLineDash([4, 3]);
    c.beginPath();
    c.moveTo(tx, fy - h + 6);
    c.lineTo(tx, fy - h * 0.45);
    c.stroke();
    c.setLineDash([]);
    box(c, tx - 10, fy - h * 0.45, 20, 6, 18, hex("#a4842e"));
    c.strokeStyle = "#3a404b";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(tx, fy - h * 0.45 + 14, 8, -0.4, Math.PI);
    c.stroke();
  };
  const shadow = (s: Ctx) => {
    const dx = SUN.x * h,
      dy = SUN.y * h;
    s.fillRect(x0 - 24 + dx, fy - 20 + dy, x1 - x0 + 48, 22);
    for (const x of [x0, x1]) {
      poly(s, [
        [x - 12, fy],
        [x + 12, fy],
        [x + 12 + dx, fy + dy],
        [x - 12 + dx, fy + dy],
      ]);
      s.fill();
    }
  };
  return { y: fy, draw, shadow };
}

/** Sparks spraying from a broken cable end. */
export function sparks(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  n: number,
) {
  glow(c, x, y, 30, 24, [255, 220, 150], 0.4);
  c.save();
  c.globalCompositeOperation = "lighter";
  c.lineCap = "round";
  for (let k = 0; k < n; k++) {
    const a = -Math.PI * (0.1 + r() * 0.8),
      l = 6 + r() * 28;
    const ex = x + Math.cos(a) * l,
      ey = y + Math.sin(a) * l * 0.8 + l * l * 0.02;
    c.strokeStyle = `rgba(255,${200 + ((r() * 50) | 0)},140,${0.5 + r() * 0.4})`;
    c.lineWidth = 1 + r();
    c.beginPath();
    c.moveTo(ex - Math.cos(a) * 4, ey - Math.sin(a) * 4);
    c.lineTo(ex, ey);
    c.stroke();
  }
  c.restore();
}

/** A control booth: a steel cabin with lit windows, a door, a roof unit and a rail. */
export function booth(x: number, fy: number, w: number, seed: number): Prop {
  const d = 80,
    h = 112;
  const y = fy - d;
  const r = rng(seed);
  const draw = (c: Ctx) => {
    box(c, x, y, w, d, h, hex("#46546a"));
    const f0 = fy - h;
    // Windows: a lit room behind glass, monitors and a figure-less chair.
    const wx0 = x + 14,
      ww = w * 0.62,
      wy0 = f0 + 16,
      wh = 46;
    c.fillStyle = lin(c, 0, wy0, 0, wy0 + wh, [
      [0, "#1d3a4c"],
      [1, "#2c5266"],
    ]);
    c.fillRect(wx0, wy0, ww, wh);
    for (let k = 0; k < 3; k++) {
      const mx = wx0 + 10 + k * (ww / 3);
      c.fillStyle = "#0e1a22";
      c.fillRect(mx, wy0 + 20, ww / 3 - 18, 16);
      c.fillStyle = k === 1 ? "rgba(225,180,90,0.85)" : "rgba(110,225,170,0.8)";
      c.fillRect(mx + 2, wy0 + 22, ww / 3 - 22, 12);
    }
    c.fillStyle = "rgba(200,230,255,0.16)";
    poly(c, [
      [wx0 + 8, wy0],
      [wx0 + 30, wy0],
      [wx0 + 10, wy0 + wh],
      [wx0 - 12 + 8, wy0 + wh],
    ]);
    c.fill();
    c.strokeStyle = "#1b222c";
    c.lineWidth = 3;
    c.strokeRect(wx0, wy0, ww, wh);
    c.beginPath();
    c.moveTo(wx0 + ww / 2, wy0);
    c.lineTo(wx0 + ww / 2, wy0 + wh);
    c.stroke();
    // Door with a small window and a bolt sign.
    const dx = x + w - 44;
    c.fillStyle = "#38445a";
    c.fillRect(dx, fy - 82, 30, 80);
    c.strokeStyle = "#151b24";
    c.lineWidth = 1.5;
    c.strokeRect(dx, fy - 82, 30, 80);
    c.fillStyle = "#2c5266";
    c.fillRect(dx + 8, fy - 74, 14, 14);
    boltSign(c, dx + 15, fy - 40, 14);
    // Step.
    c.fillStyle = "#2a313d";
    c.fillRect(dx - 6, fy - 2, 42, 6);
    // Roof: an air unit with a fan grille, a vent pipe, an aerial.
    box(c, x + 20, y - h + 10, 60, 30, 18, hex("#6f7b88"));
    ellipse(c, x + 50, y - h + 10 - 18 + 15, 14, 9);
    c.fillStyle = "#1e252e";
    c.fill();
    c.strokeStyle = "rgba(160,170,185,0.6)";
    c.lineWidth = 1;
    for (let k = 0; k < 5; k++) {
      c.beginPath();
      c.moveTo(x + 38 + k * 6, y - h - 2);
      c.lineTo(x + 38 + k * 6, y - h + 12);
      c.stroke();
    }
    c.strokeStyle = "#222932";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + w - 30, y - h + 30);
    c.lineTo(x + w - 30, y - h - 30);
    c.stroke();
    c.fillStyle = "#c95a48";
    c.beginPath();
    c.arc(x + w - 30, y - h - 31, 2.4, 0, TAU);
    c.fill();
    rivets(
      c,
      Array.from(
        { length: Math.floor(w / 20) },
        (_, k) => [x + 10 + k * 20, f0 + 6] as [number, number],
      ),
      1.4,
    );
    void r;
  };
  const shadow = (s: Ctx) => shBox(s, x, y, w, d, h + 20);
  const glowDraw = (c: Ctx) => {
    glow(c, x + 14 + w * 0.31, fy - h + 40, w * 0.4, 34, [120, 200, 230], 0.2);
    glow(c, x + 14 + w * 0.31, fy + 30, w * 0.5, 40, [120, 200, 230], 0.12);
    glow(c, x + w - 30, y - h - 31, 10, 10, [255, 110, 90], 0.5);
  };
  return { y: fy, draw, shadow, glow: glowDraw };
}

/** Gas cylinders chained in a rack (nitrogen, SF6, argon). */
export function gasRack(x: number, fy: number, n: number): Prop {
  const cols = [hex("#4a5a48"), hex("#7a7f86"), hex("#5c3434"), hex("#3e5466")];
  const draw = (c: Ctx) => {
    c.fillStyle = "#1b2029";
    c.fillRect(x - 4, fy - 30, n * 22 + 8, 30);
    for (let k = 0; k < n; k++) {
      const cx = x + 11 + k * 22,
        col = cols[(k + n) % cols.length];
      cyl(c, cx, fy - 6, 9, 70, col);
      // Shoulder and valve.
      ellipse(c, cx, fy - 76, 6, 4);
      c.fillStyle = css(mix(col, [255, 255, 255], 0.15));
      c.fill();
      c.fillStyle = "#9aa3ad";
      c.fillRect(cx - 2, fy - 86, 4, 9);
      c.fillStyle = "#2a2f36";
      c.fillRect(cx - 5, fy - 87, 10, 3);
    }
    // Chains across.
    c.strokeStyle = "rgba(170,178,190,0.8)";
    c.lineWidth = 1.4;
    c.setLineDash([2.5, 2]);
    for (const z of [26, 50]) {
      c.beginPath();
      c.moveTo(x - 4, fy - 6 - z);
      c.lineTo(x + n * 22 + 4, fy - 6 - z);
      c.stroke();
    }
    c.setLineDash([]);
    c.fillStyle = "#2a313d";
    c.fillRect(x - 6, fy - 64, 4, 64);
    c.fillRect(x + n * 22 + 2, fy - 64, 4, 64);
  };
  const shadow = (s: Ctx) => shBox(s, x - 4, fy - 20, n * 22 + 8, 20, 80);
  return { y: fy, draw, shadow };
}

/** A Jacob's ladder: two horns on insulators with an arc climbing between them. */
export function jacobsLadder(x: number, fy: number, seed: number): Prop {
  const r = rng(seed);
  const draw = (c: Ctx) => {
    box(c, x - 30, fy - 30, 60, 30, 16, STEEL.dark);
    boltSign(c, x, fy - 8, 11);
    for (const s of [-1, 1]) {
      const ix = x + s * 14;
      const yt = insulator(c, ix, fy - 15 - 16, 0, 3, 6, true);
      c.strokeStyle = css(COPPER.dark);
      c.lineWidth = 3.2;
      c.beginPath();
      c.moveTo(ix, yt);
      c.quadraticCurveTo(ix + s * 2, yt - 50, ix + s * 26, yt - 104);
      c.stroke();
      c.strokeStyle = css(COPPER.hi);
      c.lineWidth = 1.2;
      c.stroke();
    }
  };
  const glowDraw = (c: Ctx) => {
    const yb = fy - 31 - 14;
    const t = 0.55 + r() * 0.25;
    const yy = yb - 104 * t,
      half = 12 + 26 * t;
    glow(c, x, yy, half * 2, 30, BLUE, 0.35);
    bolt(c, r, x - half, yy + 4, x + half, yy - 2, 9, 1.2, 0);
    bolt(c, r, x - 15, yb - 20, x + 15, yb - 22, 4, 0.7, 0);
    glow(c, x, fy, 70, 30, BLUE, 0.14);
  };
  const shadow = (s: Ctx) => {
    shBox(s, x - 30, fy - 30, 60, 30, 16);
    s.save();
    s.lineWidth = 4;
    s.beginPath();
    s.moveTo(x - 30 + SUN.x * 60, fy - 10);
    s.lineTo(x + 40 + SUN.x * 140, fy - 2 + SUN.y * 140);
    s.stroke();
    s.restore();
  };
  return { y: fy, draw, shadow, glow: glowDraw };
}

/** A pallet stacked with sacks or boxed parts under wrap. */
export function pallet(
  x: number,
  fy: number,
  w: number,
  d: number,
  seed: number,
): Prop {
  const r = rng(seed);
  const draw = (c: Ctx) => {
    box(c, x, fy - d, w, d, 10, hex("#7a5e40"));
    c.fillStyle = "rgba(20,12,6,0.6)";
    for (let k = 0; k < 3; k++)
      c.fillRect(x + 6 + k * ((w - 18) / 2), fy - 7, 6, 5);
    const sacks = r() < 0.5;
    if (sacks) {
      for (let row = 0; row < 2; row++)
        for (let k = 0; k < 3; k++) {
          const sx = x + 6 + k * ((w - 12) / 3) + (row ? 8 : 0),
            sy = fy - d + 6 + row * (d * 0.45) - 10 - row * 8;
          ellipse(c, sx + (w - 12) / 6, sy + 8, (w - 12) / 6, 9);
          c.fillStyle = lin(c, sx, sy, sx, sy + 18, [
            [0, "#bfb393"],
            [1, "#857a60"],
          ]);
          c.fill();
          c.strokeStyle = "rgba(60,50,30,0.5)";
          c.lineWidth = 1;
          c.stroke();
        }
    } else {
      box(c, x + 4, fy - d + 2, w - 8, d - 6, 44, hex("#5f6d7c"));
      c.fillStyle = "rgba(210,225,240,0.14)";
      for (let k = 0; k < 4; k++) c.fillRect(x + 4, fy - 52 + k * 10, w - 8, 3);
      c.fillStyle = "rgba(196,160,58,0.8)";
      c.fillRect(x + w * 0.3, fy - 40, w * 0.4, 8);
    }
  };
  const shadow = (s: Ctx) => shBox(s, x, fy - d, w, d, 50);
  return { y: fy, draw, shadow };
}
