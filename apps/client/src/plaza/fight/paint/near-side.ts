/**
 * What is close to you: the bank's big cobbles and cattails at either side,
 * the end of the jetty you stand on, and the water lilies. Each is a
 * picture of its own; backdrop.ts stands them at the screen's edges.
 */
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hex,
  ink,
  inkCss,
  mix,
  pen,
  rng,
  tone,
  type Ctx,
  type RGB,
  type RGBA,
} from "./brush";
import { POND } from "./palette";
import { cattails, cobble, daisy, post, tuft, woodAt } from "./shore-things";

/** A near corner's stones, `w` × `h`, heaped at its left side. */
export function nearStones(c: Ctx, w: number, h: number, seed: number) {
  const r = rng(seed * 23 + 7);
  // The water darkens under them.
  blob(c, w * 0.32, h * 0.9, w * 0.62, h * 0.42, [8, 48, 66], 0.5);
  const stones: [number, number, number, number][] = [
    [0.2, 0.62, 0.3, 0.34],
    [0.48, 0.72, 0.24, 0.26],
    [0.02, 0.74, 0.34, 0.42],
    [0.33, 0.92, 0.34, 0.4],
    [0.62, 0.97, 0.26, 0.26],
    [0.1, 1.08, 0.4, 0.46],
    [0.8, 1.05, 0.2, 0.18],
  ];
  stones.forEach(([x, y, sw, sh], i) => {
    if (i === 3)
      for (let k = 0; k < 5; k++)
        tuft(
          c,
          w * (0.12 + k * 0.1),
          h * 0.78,
          h * (0.16 + r() * 0.1),
          seed * 10 + k,
          13,
        );
    cobble(c, x * w, y * h, sw * w, sh * h, seed * 31 + i, 2.6);
  });
  for (let k = 0; k < 4; k++)
    tuft(
      c,
      w * (0.04 + k * 0.17),
      h * (0.99 + (k % 2) * 0.02),
      h * (0.18 + r() * 0.08),
      seed * 50 + k,
      13,
    );
  const petals: RGB[] = [hex("#ffb3d1"), hex("#fff8ee"), hex("#ffb3d1")];
  petals.forEach((p, k) =>
    daisy(c, w * (0.2 + k * 0.14), h * (0.72 + (k % 2) * 0.07), h * 0.034, p),
  );
}

/** A near clump of cattails, its feet at the picture's foot. */
export const nearReeds = (c: Ctx, w: number, h: number, seed: number) =>
  cattails(c, w / 2, h + 4, w * 0.72, h * 0.93, seed, 17);

/**
 * The end of the jetty, seen from where you stand on it: planks running
 * across, narrowing away, two posts at its corners with a rope between the
 * near one and its cleat.
 */
export function jetty(c: Ctx, w: number, h: number) {
  const top = h * 0.4,
    inL = w * 0.17,
    inR = w * 0.83;
  const leftAt = (y: number) => inL * (1 - (y - top) / (h - top)),
    rightAt = (y: number) => inR + (w - inR) * ((y - top) / (h - top));
  // Its shade on the water beyond the edge.
  castShade(
    c,
    (s) => s.fillRect(inL + 8, top - 10, inR - inL - 16, 16),
    9,
    0.55,
  );
  // Posts behind the deck first: their heads stand over its end.
  for (const x of [inL + 26, inR - 26])
    post(c, x, h * 0.1, top + 20, 38, Math.round(x));
  const rows = [0, 0.16, 0.35, 0.58, 0.86, 1.2];
  for (let i = 0; i < rows.length - 1; i++) {
    const y0 = top + rows[i] * (h - top),
      y1 = top + rows[i + 1] * (h - top) - 3 - i,
      off = (hash01(i, 5) - 0.5) * 12;
    const plank = () => {
      c.beginPath();
      c.moveTo(leftAt(y0) + off, y0);
      c.lineTo(rightAt(y0) + off * 0.6, y0);
      c.lineTo(rightAt(y1) + off * 0.6, y1);
      c.lineTo(leftAt(y1) + off, y1);
      c.closePath();
    };
    // The dark gap under it, then the plank.
    plank();
    c.save();
    c.translate(0, 4 + i);
    c.fillStyle = "rgba(34,22,14,.92)";
    c.fill();
    c.restore();
    plank();
    const scale = 0.7 + i * 0.28;
    grain(c, { x: 0, y: y0 - 2, w, h: y1 - y0 + 4 }, 1, (x, y) => {
      const v = (y - y0) / (y1 - y0);
      const kx = w * (0.2 + hash01(i, 9) * 0.6),
        knot = Math.hypot(
          (x - kx) / (9 * scale),
          (y - (y0 + y1) / 2) / (4 * scale),
        );
      let col = woodAt(
        x / scale,
        y / scale,
        40 + i * 5,
        (hash01(i, 7) - 0.5) * 0.3,
      );
      if (knot < 1) col = mix(col, POND.woodDeep, 0.7 * (1 - knot * 0.6));
      // Its worn front edge catches the light; its back lies in shade.
      col = tone(col, v < 0.1 ? 0.26 : v > 0.9 ? -0.4 : 0.04);
      return [...col, 255] as RGBA;
    });
    plank();
    ink(c, 2, 0.6);
    for (const u of [0.07, 0.93]) {
      const nx = leftAt(y0) + (rightAt(y0) - leftAt(y0)) * u + off,
        ny = (y0 + y1) / 2,
        nr = 2.6 + i * 0.7;
      c.beginPath();
      c.ellipse(nx, ny, nr, nr * 0.6, 0, 0, 7);
      c.fillStyle = "#3d2a1e";
      c.fill();
      c.beginPath();
      c.ellipse(nx - nr * 0.25, ny - nr * 0.2, nr * 0.4, nr * 0.22, 0, 0, 7);
      c.fillStyle = "rgba(255,236,206,.6)";
      c.fill();
    }
  }
  ropeRound(c, inL + 26, h * 0.27, 38);
}

/** Three turns of mooring rope round a post, laid strand by strand. */
function ropeRound(c: Ctx, x: number, y: number, w: number) {
  for (let k = 0; k < 3; k++) {
    const yy = y + k * 9;
    const turn = () => {
      c.beginPath();
      c.ellipse(x, yy, w * 0.56, w * 0.2, 0, 0.08, Math.PI - 0.08);
    };
    c.lineCap = "round";
    turn();
    c.lineWidth = 10.5;
    c.strokeStyle = inkCss(0.75);
    c.stroke();
    turn();
    c.lineWidth = 8;
    c.strokeStyle = "#d8bd8c";
    c.stroke();
    c.strokeStyle = "rgba(112,78,44,.6)";
    c.lineWidth = 1.3;
    for (let a = 0.2; a < Math.PI - 0.1; a += 0.2) {
      const px = x + Math.cos(a) * w * 0.56,
        py = yy + Math.sin(a) * w * 0.2;
      c.beginPath();
      c.moveTo(px - 2.6, py - 3.4);
      c.lineTo(px + 2.6, py + 3.4);
      c.stroke();
    }
  }
}

/** How flat a lily lies: you look along the water, not down on it. */
const FLAT = 0.34;

/** A water lily's pad `r` wide each way from (x, y), and its flower. */
export function lily(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  notch: number,
  flower: boolean,
) {
  c.save();
  c.translate(x, y);
  const edge = (k: number, dy = 0) => {
    c.beginPath();
    const n = 60;
    for (let i = 0; i <= n; i++) {
      const a = notch + 0.24 + (i / n) * (Math.PI * 2 - 0.48),
        wob =
          1 + (fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2, 31, 2) - 0.5) * 0.12;
      c.lineTo(
        Math.cos(a) * r * k * wob,
        Math.sin(a) * r * k * wob * FLAT + dy,
      );
    }
    c.lineTo(0, dy);
    c.closePath();
  };
  // Its shade in the water under it, straight below.
  c.save();
  c.filter = `blur(${r * 0.05}px)`;
  edge(1.03, r * 0.1);
  c.fillStyle = "rgba(6,46,62,.5)";
  c.fill();
  c.restore();
  // The rim's thickness, then the leaf.
  edge(1, r * 0.028);
  c.fillStyle = css(hex("#1f5a34"));
  c.fill();
  edge(1);
  grain(
    c,
    { x: -r * 1.1, y: -r * 0.4, w: r * 2.2, h: r * 0.8 },
    Math.max(0.6, r / 160),
    (px, py) => {
      const v = py / FLAT,
        d = Math.hypot(px, v) / r,
        a = Math.atan2(v, px);
      const blotch = fbm(px / (r * 0.26), v / (r * 0.26), 37, 3) - 0.5;
      const light = 0.62 - (px / r) * 0.26 - (v / r) * 0.2 + blotch * 0.5;
      let col = mix(hex("#2f7f3c"), hex("#8ecb62"), clamp01(light));
      // Veins from the heart, fork by fork.
      const vein = Math.abs(Math.sin((a - notch) * 7));
      if (vein < 0.1 / (0.4 + d) && d > 0.06)
        col = tone(col, 0.2 * (1 - d * 0.6));
      if (d > 0.9) col = mix(col, hex("#b5713f"), clamp01((d - 0.9) * 5) * 0.5);
      return [...col, 255] as RGBA;
    },
  );
  edge(1);
  ink(c, 1.7, 0.55);
  // A drop of water, round and bright.
  const dx = -r * 0.42,
    dy = -r * 0.07;
  c.beginPath();
  c.ellipse(dx, dy, r * 0.07, r * 0.04, 0, 0, 7);
  c.fillStyle = "rgba(226,252,246,.7)";
  c.fill();
  c.lineWidth = pen(0.7);
  c.strokeStyle = "rgba(20,70,50,.5)";
  c.stroke();
  c.beginPath();
  c.ellipse(dx - r * 0.02, dy - r * 0.013, r * 0.02, r * 0.011, 0, 0, 7);
  c.fillStyle = "#fff";
  c.fill();
  if (flower) bloom(c, r * 0.16, -r * 0.06, r * 0.42);
  c.restore();
}

/** The pond's pink water lily: three rings of pointed petals, a gold heart. */
function bloom(c: Ctx, x: number, y: number, s: number) {
  c.save();
  c.translate(x, y);
  c.save();
  c.filter = `blur(${s * 0.08}px)`;
  c.beginPath();
  c.ellipse(0, s * 0.06, s * 0.9, s * 0.26, 0, 0, 7);
  c.fillStyle = "rgba(20,60,34,.5)";
  c.fill();
  c.restore();
  const petal = (
    a: number,
    len: number,
    wide: number,
    rise: number,
    col: RGB,
  ) => {
    // Foreshortened: its tip out on the pad's plane, lifted by its rise.
    const tx = Math.cos(a) * len,
      ty = Math.sin(a) * len * 0.36 - rise,
      nx = -Math.sin(a) * wide + (Math.abs(Math.cos(a)) < 0.5 ? wide * 0.2 : 0),
      ny = Math.cos(a) * wide * 0.5,
      mx = tx * 0.55,
      my = ty * 0.5;
    const px = Math.abs(nx) < wide * 0.4 ? wide * 0.4 * Math.sign(nx || 1) : nx;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(mx + px, my + ny, tx, ty);
    c.quadraticCurveTo(mx - px, my - ny, 0, 0);
    c.closePath();
    const g = c.createLinearGradient(0, 0, tx, ty);
    g.addColorStop(0, css(mix(col, [255, 246, 236], 0.55)));
    g.addColorStop(0.6, css(col));
    g.addColorStop(1, css(tone(col, -0.1)));
    c.fillStyle = g;
    c.fill();
    c.lineWidth = Math.min(pen(1), s * 0.03);
    c.strokeStyle = "rgba(140,50,84,.65)";
    c.stroke();
  };
  const ring = (
    n: number,
    len: number,
    wide: number,
    rise: number,
    col: RGB,
    turn: number,
  ) => {
    const as = Array.from(
      { length: n },
      (_, i) => turn + (i / n) * Math.PI * 2,
    );
    // Those behind first, those toward you last.
    as.sort((a, b) => Math.sin(a) - Math.sin(b));
    as.forEach((a) =>
      petal(a, s * len, s * wide, s * rise, tone(col, -Math.cos(a) * 0.1)),
    );
  };
  ring(10, 1, 0.2, 0.12, hex("#f58cb6"), 0.1);
  ring(8, 0.8, 0.2, 0.34, hex("#ffabca"), 0.45);
  ring(6, 0.5, 0.17, 0.5, hex("#ffd0e0"), 0.2);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    c.beginPath();
    c.ellipse(
      Math.cos(a) * s * 0.13,
      -s * 0.24 + Math.sin(a) * s * 0.05,
      s * 0.045,
      s * 0.07,
      0,
      0,
      7,
    );
    c.fillStyle = i % 2 ? "#ffd65b" : "#eaa52a";
    c.fill();
  }
  c.restore();
}
