import type { CourtLayout, Hazard } from "@arena/shared";
import type { CourtArt } from "./types";
import {
  type Ctx,
  type Rect,
  type RGB,
  W,
  H,
  K,
  SUN,
  WALL_FOOT,
  rng,
  valueNoise,
  fbm,
  hex,
  mix,
  css,
  ramp,
  lerp,
  ellipse,
  poly,
  shadowLayer,
  boxShadow,
  glow,
  blob,
  texture,
  grade,
  vignette,
  clamp01,
} from "./kit";

/**
 * Frostbite Lake: a snowfield in a mountain valley on a clear winter
 * morning. The floor is packed snow, kept a soft cool blue-grey so every
 * fighter reads: drifts and wind ripples, trodden paths with footprints
 * between the start areas, frosty grass and stones poking through. In the
 * middle the frozen lake (the ice hazard, drawn exactly on its circle):
 * teal ice with depth, cracks, trapped bubbles, skate marks and the sun's
 * sheen, inside a lumpy snow bank. The cover is ice boulders (glacial ice
 * and snow-capped rock) and snowy pine stands. Behind, a dry-stone wall
 * under a thick snow cap, pines and a snowman on the bank above it, a pine
 * forest, a cabin's smoke and snowy peaks in a morning sky; in front and all
 * round, snow berms, the snowfield and the forest.
 *
 * Everything round the court (stands, beyond, apron, surround) is painted in
 * world coordinates by shared functions, so the strips meet without seams.
 */

// ── palette ──
/** Packed snow, shade to lit: the floor sits in the middle of it (mid-light, never glaring). */
const SNOW: RGB[] = [
  hex("#5f7493"),
  hex("#7a8eaa"),
  hex("#97a8bf"),
  hex("#b0bdcf"),
  hex("#c5d0de"),
  hex("#d9e1eb"),
  hex("#eef2f7"),
];
const TROD: RGB = hex("#a39f9f");
const ICE: RGB[] = [
  hex("#0f3a5a"),
  hex("#18557a"),
  hex("#23739a"),
  hex("#3c93b8"),
  hex("#6ab6d2"),
  hex("#a6dbea"),
  hex("#e0f4f9"),
];
const ROCK: RGB[] = [
  hex("#1c212c"),
  hex("#2b3240"),
  hex("#3e4757"),
  hex("#555f71"),
  hex("#6f7a8d"),
  hex("#8f9aac"),
  hex("#b3bccb"),
];
const PINE: RGB[] = [
  hex("#0b211f"),
  hex("#12322c"),
  hex("#1a4238"),
  hex("#245344"),
  hex("#316551"),
  hex("#467b63"),
  hex("#62947b"),
];
const BARK: RGB[] = [
  hex("#2a1d17"),
  hex("#463125"),
  hex("#664a36"),
  hex("#876a4d"),
];
const STRAW = ["#a58b55", "#c2a76c", "#8a7448", "#d8c18a", "#77653f"];
/** Haze of the far valley (morning air). */
const MIST: RGB = hex("#b9c9dc");
const WARM: RGB = [255, 196, 120];
const SNOW_LIT = "#f6f8fb",
  SNOW_MID = "#dce5ef",
  SNOW_DEEP = "#a3b4cb";
/** Toward the light, in the picture's plane (the sun is up and to the left). */
const LX = -0.82,
  LY = -0.57;

const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
/** A hash of integers to 0..1. */
function hash(a: number, b: number, s: number) {
  let h = (a * 374761393 + b * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
type P = [number, number];
function path(c: Ctx, pts: readonly P[]) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
}
/** A four-pointed glint. */
function glint(c: Ctx, x: number, y: number, s: number, a = 0.9) {
  glow(c, x, y, s * 1.5, s * 1.5, [200, 235, 255], a * 0.45);
  c.fillStyle = `rgba(255,255,255,${a})`;
  for (const [ux, uy] of [
    [1, 0],
    [0, 1],
  ]) {
    poly(c, [
      [x - ux * s, y - uy * s],
      [x + uy * s * 0.13, y + ux * s * 0.13],
      [x + ux * s, y + uy * s],
      [x - uy * s * 0.13, y - ux * s * 0.13],
    ]);
    c.fill();
  }
}

// ───────────────────────────── pines ─────────────────────────────

type Pine = { x: number; y: number; h: number; w: number; seed: number };

/**
 * A snowy fir: a trunk, then tiers of drooping boughs (lowest first, so each
 * tier's skirt hangs over the one below), dark green lit from the left, with
 * snow lying on each tier's upper side. `haze` mixes it toward `hazeCol`
 * (far away); `detail` 0 paints one silhouette with streaks of snow.
 */
function pine(c: Ctx, p: Pine, haze = 0, hazeCol: RGB = MIST, detail = 1) {
  const r = rng(p.seed);
  const tone = (col: RGB) => (haze ? mix(col, hazeCol, haze) : col);
  const { x, y, h, w } = p;
  const trunkH = h * 0.12;
  const top = y - h,
    base = y - trunkH;
  const lean = (r() - 0.5) * w * 0.08;
  const n =
    detail > 0
      ? Math.max(4, Math.min(8, Math.round(h / 15)))
      : Math.max(3, Math.min(6, Math.round(h / 13)));
  const tiers: { yA: number; yB: number; hw: number; ax: number }[] = [];
  for (let i = 0; i < n; i++) {
    const t0 = i / n,
      t1 = (i + 1) / n;
    tiers.push({
      yA: top + (base - top) * t0 * 0.9 - (i ? 2 : 0),
      yB: top + (base - top) * t1,
      hw: (w / 2) * (0.2 + 0.8 * Math.pow(t1, 0.9)) * (0.9 + r() * 0.18),
      ax: x + lean * (1 - t0),
    });
  }
  if (detail <= 0) {
    // One silhouette: zigzag sides, lit left half, snow streaks on the boughs.
    const left: P[] = [],
      right: P[] = [];
    for (const T of tiers) {
      const step = T.yB - T.yA;
      left.push([T.ax - T.hw * 0.5, T.yA + step * 0.3], [T.ax - T.hw, T.yB]);
      right.push([T.ax + T.hw * 0.5, T.yA + step * 0.3], [T.ax + T.hw, T.yB]);
    }
    const last = tiers[n - 1];
    poly(c, [
      [tiers[0].ax, top - 1],
      ...left,
      [last.ax, last.yB - 1.5],
      ...right.reverse(),
    ]);
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, css(tone(PINE[4])));
    g.addColorStop(0.45, css(tone(PINE[2])));
    g.addColorStop(1, css(tone(PINE[0])));
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = css(tone([246, 248, 252]), 0.85);
    c.lineCap = "round";
    c.lineWidth = Math.max(0.8, w * 0.07);
    c.beginPath();
    for (const T of tiers) {
      c.moveTo(T.ax - T.hw * 0.1, T.yA + 1.5);
      c.lineTo(T.ax - T.hw * 0.85, T.yB - 0.6);
      if (T.hw > 3) {
        c.moveTo(T.ax + T.hw * 0.05, T.yA + 2);
        c.lineTo(T.ax + T.hw * 0.5, T.yB - (T.yB - T.yA) * 0.3);
      }
    }
    c.stroke();
    return;
  }
  // The trunk under the lowest boughs.
  const tw = Math.max(1.4, w * 0.09);
  const tg = c.createLinearGradient(x - tw, 0, x + tw, 0);
  tg.addColorStop(0, css(tone(BARK[3])));
  tg.addColorStop(0.5, css(tone(BARK[1])));
  tg.addColorStop(1, css(tone(BARK[0])));
  c.fillStyle = tg;
  c.fillRect(x - tw / 2, base - trunkH * 1.2, tw, trunkH * 2.2 + 1);
  for (let i = n - 1; i >= 0; i--) {
    const { yA, yB, hw, ax } = tiers[i];
    const step = yB - yA;
    const m = Math.max(2, Math.min(6, Math.round(hw / 5)));
    const droop = Math.min(4, 1 + step * 0.18);
    const tips: P[] = [];
    for (let j = 0; j <= m; j++) {
      const u = j / m;
      tips.push([
        ax - hw + u * hw * 2 + (j && j < m ? (r() - 0.5) * hw * 0.18 : 0),
        yB + droop * (0.5 + 0.5 * (1 - Math.abs(2 * u - 1))) + (r() - 0.5),
      ]);
    }
    const tier = new Path2D();
    tier.moveTo(ax, yA);
    tier.quadraticCurveTo(
      ax - hw * 0.42,
      yA + step * 0.42,
      tips[0][0],
      tips[0][1],
    );
    for (let j = 1; j <= m; j++) {
      const px = tips[j - 1][0],
        [qx, qy] = tips[j];
      tier.lineTo(lerp(px, qx, 0.55), yB - step * (0.14 + r() * 0.1));
      tier.lineTo(qx, qy);
    }
    tier.quadraticCurveTo(ax + hw * 0.42, yA + step * 0.42, ax, yA);
    tier.closePath();
    const g = c.createLinearGradient(ax - hw, 0, ax + hw, 0);
    g.addColorStop(0, css(tone(PINE[5])));
    g.addColorStop(0.35, css(tone(PINE[3])));
    g.addColorStop(1, css(tone(PINE[0])));
    c.fillStyle = g;
    c.fill(tier);
    c.save();
    c.clip(tier);
    // The underside of the boughs, darker.
    const ug = c.createLinearGradient(0, yB - step * 0.45, 0, yB + droop);
    ug.addColorStop(0, css(tone(PINE[0]), 0));
    ug.addColorStop(1, css(tone(PINE[0]), 0.55));
    c.fillStyle = ug;
    c.fillRect(
      ax - hw - 2,
      yB - step * 0.45,
      hw * 2 + 4,
      step * 0.45 + droop + 2,
    );
    // Needle texture: short strokes.
    if (hw > 6) {
      c.strokeStyle = css(tone(PINE[6]), 0.35);
      c.lineWidth = 0.6;
      c.beginPath();
      for (let k = 0; k < hw * 0.9; k++) {
        const sx = ax - hw * 0.9 + r() * hw * 1.8,
          sy = yA + step * (0.35 + r() * 0.55);
        c.moveTo(sx, sy);
        c.lineTo(sx + (sx < ax ? -1.5 : 1.5), sy + 1.6);
      }
      c.stroke();
    }
    // Snow on the tier's top: more on the lit left.
    const sL = 0.5 + r() * 0.2,
      sR = 0.28 + r() * 0.15;
    const snow = new Path2D();
    snow.moveTo(ax - hw - 3, yA - 3);
    const k = 5;
    let px = ax - hw - 3,
      py = yA + step * sL;
    snow.lineTo(px, py);
    for (let q = 1; q <= k; q++) {
      const u = q / k;
      const nx = ax - hw - 3 + u * (hw * 2 + 6);
      const ny = yA + step * lerp(sL, sR, u) + (r() - 0.3) * step * 0.12;
      snow.quadraticCurveTo(
        (px + nx) / 2,
        Math.max(py, ny) + step * 0.16,
        nx,
        ny,
      );
      px = nx;
      py = ny;
    }
    snow.lineTo(ax + hw + 3, yA - 3);
    snow.closePath();
    const sg = c.createLinearGradient(ax - hw, yA, ax + hw, yB);
    sg.addColorStop(0, css(tone(hex(SNOW_LIT))));
    sg.addColorStop(0.5, css(tone(hex(SNOW_MID))));
    sg.addColorStop(1, css(tone(hex(SNOW_DEEP))));
    c.fillStyle = sg;
    c.fill(snow);
    c.strokeStyle = css(tone([30, 52, 70]), 0.3);
    c.lineWidth = 0.9;
    c.save();
    c.translate(0, 0.9);
    c.stroke(snow);
    c.restore();
    c.restore();
    // Snow lumps on the bough tips of the lit side.
    for (let j = 0; j < m; j++) {
      const [tx, ty] = tips[j];
      if (tx > ax + hw * 0.3 || r() < 0.35) continue;
      ellipse(c, tx + 1.2, ty - 1.2, 1.6 + hw * 0.05, 1 + hw * 0.03);
      c.fillStyle = css(tone(hex(j < m / 2 ? SNOW_LIT : SNOW_MID)), 0.95);
      c.fill();
    }
  }
  // A cap of snow on the very top.
  poly(c, [
    [tiers[0].ax, top - 2],
    [tiers[0].ax - tiers[0].hw * 0.55, top + (tiers[0].yB - top) * 0.55],
    [tiers[0].ax + tiers[0].hw * 0.25, top + (tiers[0].yB - top) * 0.4],
  ]);
  c.fillStyle = css(tone(hex(SNOW_LIT)));
  c.fill();
}

// ───────────────────────────── small things ─────────────────────────────

/** A stone half sunk in the snow: a lit top, a dark side, a cap of snow. */
function snowRock(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  r: () => number,
  cap = 0.6,
) {
  blob(c, x + s * 0.6, y + s * 0.15, s * 1.5, s * 0.5, [40, 60, 100], 0.35);
  const pts: P[] = [];
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const k = 0.8 + r() * 0.3;
    pts.push([x + Math.cos(a) * s * k, y + Math.sin(a) * s * 0.8 * k]);
  }
  poly(c, pts);
  const g = c.createLinearGradient(x - s, y - s, x + s * 0.8, y);
  g.addColorStop(0, css(ROCK[5]));
  g.addColorStop(0.5, css(ROCK[3]));
  g.addColorStop(1, css(ROCK[1]));
  c.fillStyle = g;
  c.fill();
  if (cap > 0) {
    c.save();
    poly(c, pts);
    c.clip();
    c.beginPath();
    c.moveTo(x - s * 1.2, y - s * 2);
    c.lineTo(x - s * 1.2, y - s * 0.8 * (1 - cap) - s * 0.15);
    for (let i = 0; i <= 4; i++) {
      const u = i / 4;
      c.lineTo(
        x - s + u * s * 2,
        y - s * 0.8 * (1 - cap * (0.75 + r() * 0.35)) + u * s * 0.25,
      );
    }
    c.lineTo(x + s * 1.2, y - s * 2);
    c.closePath();
    const sg = c.createLinearGradient(x - s, 0, x + s, 0);
    sg.addColorStop(0, SNOW_LIT);
    sg.addColorStop(1, SNOW_DEEP);
    c.fillStyle = sg;
    c.fill();
    c.restore();
  }
  // Snow banked round its foot.
  ellipse(c, x - s * 0.2, y + 0.4, s * 1.15, s * 0.28);
  c.fillStyle = "rgba(226,234,243,0.9)";
  c.fill();
}

/** Dry grass poking through the snow, frost on its tips. */
function tuft(c: Ctx, r: () => number, x: number, y: number, s: number) {
  blob(c, x + 1, y + 0.5, s * 0.9, s * 0.3, [50, 70, 110], 0.25);
  const n = 5 + Math.floor(r() * 6);
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.6;
    const l = s * (0.5 + r() * 0.7);
    const bx = x + (r() - 0.5) * s * 0.5;
    const ex = bx + Math.cos(a) * l,
      ey = y + Math.sin(a) * l;
    c.strokeStyle = STRAW[Math.floor(r() * STRAW.length)];
    c.lineWidth = 0.6 + r() * 0.5;
    c.beginPath();
    c.moveTo(bx, y);
    c.quadraticCurveTo(bx + (ex - bx) * 0.3, y - l * 0.6, ex, ey);
    c.stroke();
    if (r() < 0.6) {
      c.fillStyle = "rgba(250,252,255,0.85)";
      c.fillRect(ex - 0.5, ey - 0.5, 1.1, 1.1);
    }
  }
  // Snow round the base.
  ellipse(c, x, y + 0.3, s * 0.45, s * 0.14);
  c.fillStyle = "rgba(232,238,246,0.9)";
  c.fill();
}

/** A bare twig of a shrub sticking out of the snow. */
function twig(c: Ctx, r: () => number, x: number, y: number, s: number) {
  c.strokeStyle = "#4b3a2c";
  c.lineCap = "round";
  const branch = (bx: number, by: number, a: number, l: number, d: number) => {
    const ex = bx + Math.cos(a) * l,
      ey = by + Math.sin(a) * l;
    c.lineWidth = Math.max(0.5, 1.4 - d * 0.4);
    c.beginPath();
    c.moveTo(bx, by);
    c.lineTo(ex, ey);
    c.stroke();
    if (d < 2) {
      branch(ex, ey, a - 0.5 - r() * 0.3, l * 0.6, d + 1);
      branch(ex, ey, a + 0.4 + r() * 0.3, l * 0.55, d + 1);
    } else if (r() < 0.5) {
      c.fillStyle = "rgba(250,252,255,0.9)";
      c.fillRect(ex - 0.6, ey - 0.8, 1.4, 1);
    }
  };
  branch(x, y, -Math.PI / 2 + (r() - 0.5) * 0.5, s * 0.5, 0);
  ellipse(c, x, y, s * 0.25, s * 0.08);
  c.fillStyle = "rgba(232,238,246,0.9)";
  c.fill();
}

/** One boot print pressed in the snow (squashed by the camera). */
function bootPrint(
  c: Ctx,
  x: number,
  y: number,
  a: number,
  s: number,
  al0: number,
) {
  const al = al0 * 1.3;
  c.save();
  c.translate(x, y);
  c.scale(1, K);
  c.rotate(a);
  ellipse(c, 0, 0, 3.1 * s, 1.45 * s);
  c.fillStyle = `rgba(74,94,134,${0.24 * al})`;
  c.fill();
  ellipse(c, 0.6, 0.5, 2.2 * s, 0.8 * s);
  c.fillStyle = `rgba(52,70,110,${0.16 * al})`;
  c.fill();
  c.restore();
  // The pressed-down rim catches the light on its far side.
  c.fillStyle = `rgba(248,250,255,${0.35 * al})`;
  c.fillRect(x - 2 * s, y + 1.2 * s * K, 3.4 * s, 0.7);
}

/** A soft drift: lit on its upper left, a blue shade on its lower right. */
function drift(c: Ctx, x: number, y: number, rx: number, ry: number, a = 1) {
  blob(
    c,
    x + rx * 0.25,
    y + ry * 0.55,
    rx * 1.05,
    ry * 0.8,
    [60, 84, 130],
    0.2 * a,
  );
  blob(
    c,
    x - rx * 0.15,
    y - ry * 0.3,
    rx * 0.9,
    ry * 0.75,
    [252, 250, 248],
    0.32 * a,
  );
}

/** Wind ripples: a few parallel wavy ridges, a lit crest over a blue lee. */
function ripples(c: Ctx, r: () => number, x: number, y: number, s: number) {
  const n = 3 + Math.floor(r() * 4);
  const a = (r() - 0.5) * 0.35;
  const len = s * (0.8 + r() * 0.6);
  const ca = Math.cos(a),
    sa = Math.sin(a);
  for (let i = 0; i < n; i++) {
    const off = (i - n / 2) * (5 + r() * 2);
    const l = len * (1 - Math.abs(i - n / 2) / n) * (0.7 + r() * 0.4);
    const ph = r() * 6;
    const pts: P[] = [];
    for (let k = 0; k <= 10; k++) {
      const u = (k / 10 - 0.5) * l;
      const v = off + Math.sin(u / 9 + ph) * 1.6;
      pts.push([x + u * ca - v * sa, y + u * sa + v * ca]);
    }
    const fade = 0.6 + r() * 0.4;
    path(
      c,
      pts.map(([px, py]) => [px, py + 1.3] as P),
    );
    c.strokeStyle = `rgba(70,94,140,${0.2 * fade})`;
    c.lineWidth = 1.4;
    c.stroke();
    path(c, pts);
    c.strokeStyle = `rgba(250,251,255,${0.42 * fade})`;
    c.lineWidth = 1;
    c.stroke();
  }
}

function icicle(c: Ctx, x: number, y: number, len: number, w: number) {
  poly(c, [
    [x - w, y],
    [x + w, y],
    [x + 0.2, y + len],
  ]);
  const g = c.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, "rgba(250,254,255,0.95)");
  g.addColorStop(0.6, "rgba(170,220,240,0.9)");
  g.addColorStop(1, "rgba(90,150,190,0.9)");
  c.fillStyle = g;
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.9)";
  c.fillRect(x - w * 0.5, y + 0.5, 0.7, len * 0.6);
}

// ───────────────────────────── blocks ─────────────────────────────

/** One chunk of a boulder: glacial ice or rock, faceted, standing with its foot on y. */
type Chunk = {
  x: number;
  y: number;
  w: number;
  h: number;
  ice: boolean;
  seed: number;
  /** How deep its snow cap reaches (0 none). */
  snow: number;
};

function chunkShape(k: Chunk) {
  const r = rng(k.seed);
  const n = k.ice ? 5 : 7;
  const hw = k.w / 2;
  const peak = (r() - 0.5) * 0.5;
  const pts: P[] = [[k.x - hw * 0.9, k.y]];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const kk = (k.ice ? 0.82 : 0.86) + r() * (k.ice ? 0.28 : 0.2);
    const up = -Math.sin(a);
    pts.push([
      k.x + Math.cos(a) * hw * kk + peak * hw * up * up,
      k.y -
        k.h * 0.12 +
        Math.sin(a) * k.h * 0.88 * (k.ice ? 0.82 + up * 0.18 : kk),
    ]);
  }
  pts.push([k.x + hw * 0.9, k.y]);
  // The front face: the outline drawn in toward a point a little right of
  // the middle (so the lit left bevels are broad, the shaded right ones thin).
  const C: P = [k.x + hw * (0.08 + r() * 0.1), k.y - k.h * (0.42 + r() * 0.08)];
  const inner: P[] = pts.map(([x, y], i) => {
    if (i === 0 || i === pts.length - 1) return [x, y];
    const t = (k.ice ? 0.5 : 0.42) + r() * 0.12;
    return [C[0] + (x - C[0]) * t, C[1] + (y - C[1]) * t + 1];
  });
  return { pts, inner, C, r };
}

/** How a face whose outward direction is (dx, dy) catches the light (-1..1). */
const faceLight = (dx: number, dy: number) => {
  const l = Math.hypot(dx, dy) || 1;
  return (dx / l) * LX + (dy / l) * LY;
};

function chunk(c: Ctx, k: Chunk) {
  const { pts, inner, C, r } = chunkShape(k);
  const N = pts.length;
  const sil = () => poly(c, pts);
  const tone = (lit: number, j: number) =>
    k.ice
      ? ramp(ICE, 0.5 + lit * 0.3 + j)
      : mix(ramp(ROCK, 0.5 + lit * 0.28 + j), [120, 140, 170], 0.12);
  // Bevels between the outline and the front face, each lit by which way it faces.
  for (let i = 0; i < N - 1; i++) {
    const a = pts[i],
      b = pts[i + 1],
      ia = inner[i],
      ib = inner[i + 1];
    const lit = faceLight((a[0] + b[0]) / 2 - C[0], (a[1] + b[1]) / 2 - C[1]);
    const j = (r() - 0.5) * 0.08;
    poly(c, [a, b, ib, ia]);
    if (k.ice) {
      const g = c.createLinearGradient(
        (ia[0] + ib[0]) / 2,
        (ia[1] + ib[1]) / 2,
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2,
      );
      g.addColorStop(0, css(tone(lit + 0.15, j)));
      g.addColorStop(1, css(tone(lit - 0.05, j)));
      c.fillStyle = g;
    } else c.fillStyle = css(tone(lit, j));
    c.fill();
    c.strokeStyle = c.fillStyle;
    c.lineWidth = 0.5;
    c.stroke();
  }
  // The front face, toward the camera: lit from the upper left.
  const front = () => poly(c, inner);
  front();
  const minY = Math.min(...inner.map(([, y]) => y));
  const fg = c.createLinearGradient(
    k.x - k.w * 0.3,
    minY,
    k.x + k.w * 0.3,
    k.y,
  );
  if (k.ice) {
    fg.addColorStop(0, css(ramp(ICE, 0.72)));
    fg.addColorStop(0.5, css(ramp(ICE, 0.52)));
    fg.addColorStop(1, css(ramp(ICE, 0.3)));
  } else {
    fg.addColorStop(0, css(tone(0.25, 0)));
    fg.addColorStop(1, css(tone(-0.25, 0)));
  }
  c.fillStyle = fg;
  c.fill();
  c.save();
  sil();
  c.clip();
  if (k.ice) {
    // Light caught deep in the ice, and blue toward its foot.
    c.save();
    c.globalCompositeOperation = "screen";
    blob(
      c,
      C[0] - k.w * 0.1,
      C[1] - k.h * 0.05,
      k.w * 0.35,
      k.h * 0.3,
      [150, 225, 255],
      0.45,
    );
    c.restore();
    const dg = c.createLinearGradient(0, k.y - k.h * 0.3, 0, k.y);
    dg.addColorStop(0, "rgba(10,50,90,0)");
    dg.addColorStop(1, "rgba(10,50,90,0.35)");
    c.fillStyle = dg;
    c.fillRect(k.x - k.w, k.y - k.h * 0.3, k.w * 2, k.h * 0.32);
    // Fractures inside, and a few bubbles.
    c.lineCap = "round";
    c.strokeStyle = "rgba(235,250,255,0.45)";
    c.lineWidth = 0.6;
    c.beginPath();
    for (let q = 0; q < 2; q++) {
      let fx = C[0] + (r() - 0.5) * k.w * 0.4,
        fy = C[1] + (r() - 0.5) * k.h * 0.4;
      c.moveTo(fx, fy);
      for (let s = 0; s < 3; s++) {
        fx += (r() - 0.4) * k.w * 0.18;
        fy += (r() - 0.6) * k.h * 0.16;
        c.lineTo(fx, fy);
      }
    }
    c.stroke();
    for (let q = 0; q < 4; q++) {
      ellipse(
        c,
        C[0] + (r() - 0.5) * k.w * 0.5,
        C[1] + (r() - 0.3) * k.h * 0.45,
        0.5 + r() * 0.8,
        0.4 + r() * 0.6,
      );
      c.fillStyle = "rgba(240,252,255,0.55)";
      c.fill();
    }
  } else {
    // Grain, a little grey-green lichen, a crack.
    for (let q = 0; q < k.w * k.h * 0.04; q++) {
      c.fillStyle = r() < 0.5 ? "rgba(220,228,240,0.2)" : "rgba(10,14,24,0.22)";
      c.fillRect(k.x + (r() - 0.5) * k.w, k.y - r() * k.h, 1, 0.8);
    }
    for (let q = 0; q < 2; q++) {
      ellipse(
        c,
        k.x + (r() - 0.5) * k.w * 0.6,
        k.y - k.h * (0.12 + r() * 0.25),
        1.4 + r() * 1.6,
        0.9 + r() * 0.6,
      );
      c.fillStyle = "rgba(150,170,140,0.35)";
      c.fill();
    }
    c.strokeStyle = "rgba(12,16,26,0.5)";
    c.lineWidth = 0.7;
    c.beginPath();
    let cx = C[0] + (r() - 0.5) * k.w * 0.3,
      cy = C[1] - k.h * 0.1;
    c.moveTo(cx, cy);
    for (let s = 0; s < 3; s++) {
      cx += (r() - 0.5) * 4;
      cy += k.h * 0.12;
      c.lineTo(cx, cy);
    }
    c.stroke();
  }
  // Ambient shade at the foot.
  const ag = c.createLinearGradient(0, k.y - 7, 0, k.y);
  ag.addColorStop(0, "rgba(10,20,40,0)");
  ag.addColorStop(1, "rgba(10,20,40,0.32)");
  c.fillStyle = ag;
  c.fillRect(k.x - k.w, k.y - 7, k.w * 2, 7);
  c.restore();
  // The front face's edges: lit where they face the light, dark where not.
  c.lineCap = "round";
  for (let i = 1; i < N - 2; i++) {
    const a = inner[i],
      b = inner[i + 1];
    const lit = faceLight((a[0] + b[0]) / 2 - C[0], (a[1] + b[1]) / 2 - C[1]);
    c.strokeStyle =
      lit > 0
        ? k.ice
          ? `rgba(240,253,255,${0.4 + lit * 0.45})`
          : `rgba(205,215,230,${0.2 + lit * 0.3})`
        : k.ice
          ? "rgba(10,45,80,0.3)"
          : "rgba(10,12,20,0.3)";
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.stroke();
  }
  // The lit rim along the upper left.
  c.strokeStyle = k.ice ? "rgba(240,253,255,0.8)" : "rgba(210,220,235,0.45)";
  c.lineWidth = 1;
  path(c, pts.slice(1, Math.ceil(N / 2)));
  c.stroke();
  // A crisp dark edge, so it reads against the snow.
  sil();
  c.strokeStyle = k.ice ? "rgba(10,40,70,0.75)" : "rgba(10,12,20,0.7)";
  c.lineWidth = 1;
  c.lineJoin = "round";
  c.stroke();
  if (k.snow > 0) snowCap(c, k, pts, inner, r);
  if (k.ice) {
    const tip = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
    glint(c, tip[0] + 1, tip[1] + k.h * 0.14, 2.5 + k.w * 0.05, 0.85);
  }
}

/** Snow lying on a chunk's top bevels, lumpy, a few icicles at its edge. */
function snowCap(c: Ctx, k: Chunk, pts: P[], inner: P[], r: () => number) {
  const idx: number[] = [];
  pts.forEach(([, y], i) => {
    if (y < k.y - k.h * (0.66 - k.snow * 0.22)) idx.push(i);
  });
  if (idx.length < 2) return;
  const upper = idx.map((i) => pts[i]);
  const lower: P[] = idx.map((i) => {
    const [ox, oy] = pts[i],
      [ix, iy] = inner[i];
    const d = k.snow * (0.55 + r() * 0.4);
    return [ox + (ix - ox) * d, oy + (iy - oy) * d + 1.5];
  });
  const cap = new Path2D();
  cap.moveTo(upper[0][0] - 1.2, upper[0][1] + 1.5);
  for (let i = 1; i < upper.length; i++) {
    const [ax, ay] = upper[i - 1],
      [bx, by] = upper[i];
    cap.quadraticCurveTo((ax + bx) / 2, Math.min(ay, by) - 2.2, bx, by - 0.4);
  }
  const last = upper[upper.length - 1];
  cap.lineTo(last[0] + 1.2, last[1] + 1.8);
  for (let i = lower.length - 1; i > 0; i--) {
    const [ax, ay] = lower[i],
      [bx, by] = lower[i - 1];
    const mx = (ax + bx) / 2,
      my = (ay + by) / 2;
    cap.quadraticCurveTo(mx + 2, my + 2 + r() * 2.5, mx, my + 0.5);
    cap.quadraticCurveTo(mx - 2, my + 2 + r() * 2.5, bx, by);
  }
  cap.closePath();
  c.save();
  c.translate(1, 1.4);
  c.fillStyle = "rgba(10,30,60,0.28)";
  c.fill(cap);
  c.restore();
  const minX = Math.min(...upper.map(([x]) => x)),
    maxX = Math.max(...upper.map(([x]) => x));
  const g = c.createLinearGradient(minX, k.y - k.h, maxX, k.y - k.h * 0.5);
  g.addColorStop(0, SNOW_LIT);
  g.addColorStop(0.5, SNOW_MID);
  g.addColorStop(1, SNOW_DEEP);
  c.fillStyle = g;
  c.fill(cap);
  c.strokeStyle = "rgba(70,96,140,0.45)";
  c.lineWidth = 0.6;
  c.stroke(cap);
  c.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 3; i++) {
    const [ux, uy] = upper[Math.floor(r() * upper.length)];
    c.fillRect(ux + (r() - 0.5) * 3, uy + 1.2 + r() * 1.5, 1, 1);
  }
  // A few icicles where the cap's edge hangs over the front.
  for (let i = 1; i < lower.length - 1; i++) {
    if (r() < 0.45) continue;
    const [lx, ly] = lower[i];
    icicle(c, lx + (r() - 0.5) * 4, ly + 1.2, 2.5 + r() * 4.5, 0.8 + r() * 0.8);
  }
}

/** A mound of snow along a block's foot: its front ends on y. */
function mound(
  c: Ctx,
  r: () => number,
  x0: number,
  x1: number,
  y: number,
  h: number,
) {
  const n = 9;
  const top: P[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const arch = Math.pow(Math.sin(u * Math.PI), 0.7);
    const lump = i === 0 || i === n ? 0 : 0.8 + r() * 0.4;
    top.push([lerp(x0, x1, u), y - h * arch * lump]);
  }
  const shape = new Path2D();
  shape.moveTo(x0, y);
  shape.lineTo(top[0][0], top[0][1]);
  for (let i = 1; i <= n; i++) {
    const [ax, ay] = top[i - 1],
      [bx, by] = top[i];
    shape.quadraticCurveTo((ax + bx) / 2, Math.min(ay, by) - h * 0.18, bx, by);
  }
  shape.quadraticCurveTo((x0 + x1) / 2, y + h * 0.3, x0, y);
  shape.closePath();
  ellipse(c, (x0 + x1) / 2 + 2, y + h * 0.1, (x1 - x0) * 0.47, h * 0.22);
  c.fillStyle = "rgba(50,70,110,0.16)";
  c.fill();
  const g = c.createLinearGradient(0, y - h * 1.2, 0, y + h * 0.2);
  g.addColorStop(0, "#e8eef5");
  g.addColorStop(0.55, "#cfd9e5");
  g.addColorStop(1, "#aebdd0");
  c.fillStyle = g;
  c.fill(shape);
  c.save();
  c.clip(shape);
  const sg = c.createLinearGradient(x0, 0, x1, 0);
  sg.addColorStop(0, "rgba(255,246,236,0.3)");
  sg.addColorStop(1, "rgba(60,84,130,0.25)");
  c.fillStyle = sg;
  c.fillRect(x0, y - h * 1.5, x1 - x0, h * 1.5);
  for (let i = 0; i < (x1 - x0) * 0.3; i++) {
    c.fillStyle = r() < 0.6 ? "rgba(255,255,255,0.7)" : "rgba(80,104,150,0.25)";
    c.fillRect(lerp(x0, x1, r()), y - r() * h, 0.9, 0.9);
  }
  c.restore();
  c.strokeStyle = "rgba(255,255,255,0.4)";
  c.lineWidth = 0.7;
  path(
    c,
    top.slice(1, Math.ceil(n * 0.6)).map(([x, yy]) => [x, yy + 0.8] as P),
  );
  c.stroke();
}

/** A low, lumpy drift of snow banked against the front of a block. */
function fringe(
  c: Ctx,
  r: () => number,
  x0: number,
  x1: number,
  y: number,
  h: number,
) {
  const n = Math.max(4, Math.round((x1 - x0) / 11));
  const shape = new Path2D();
  shape.moveTo(x0 - 3, y);
  let px = x0 - 3;
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n) + (r() - 0.5) * 4;
    const hh = h * (0.45 + r() * 0.65) * (i === 0 || i === n ? 0.6 : 1);
    shape.quadraticCurveTo((px + x) / 2, y - hh * 1.9, x, y - hh * 0.35);
    px = x;
  }
  shape.quadraticCurveTo(x1 + 2, y - h * 0.3, x1 + 4, y);
  shape.closePath();
  const g = c.createLinearGradient(0, y - h * 1.6, 0, y);
  g.addColorStop(0, "#e9eff6");
  g.addColorStop(0.6, "#d0dae6");
  g.addColorStop(1, "#b4c2d4");
  c.fillStyle = g;
  c.fill(shape);
  c.save();
  c.clip(shape);
  const sg = c.createLinearGradient(x0, 0, x1, 0);
  sg.addColorStop(0, "rgba(255,246,236,0.25)");
  sg.addColorStop(1, "rgba(60,84,130,0.22)");
  c.fillStyle = sg;
  c.fillRect(x0 - 4, y - h * 2, x1 - x0 + 8, h * 2);
  c.restore();
}

/** Which kind a block is: 0 a boulder pile, 1 a shore boulder, 2 a pine stand. */
const kindOf = (index: number) => Math.floor(index / 2) % 3;

/** The chunks of a block, back to front (from its footprint and index only). */
function chunksOf(f: Rect, index: number): Chunk[] {
  const kind = kindOf(index);
  const m = index % 2 ? -1 : 1;
  const by = f.y + f.h,
    cx = f.x + f.w / 2;
  const sx = f.w / (kind === 0 ? 100 : 80),
    sy = f.h / (kind === 0 ? 70 : 90);
  const S = 1000 + index * 97;
  const mk = (
    dx: number,
    dy: number,
    w: number,
    h: number,
    ice: boolean,
    snow: number,
    s: number,
  ): Chunk => ({
    x: cx + m * dx * sx,
    y: by - dy * sy,
    w: w * sx,
    h: h * sy,
    ice,
    seed: S + s,
    snow,
  });
  const list =
    kind === 0
      ? [
          mk(-14, 18, 52, 52, true, 0.5, 1),
          mk(23, 21, 44, 46, false, 0.8, 2),
          mk(-35, 5, 32, 28, false, 0.9, 3),
          mk(6, 3, 34, 36, true, 0.4, 4),
          mk(39, 2, 20, 17, false, 0.9, 5),
        ]
      : [
          mk(-5, 12, 54, 78, true, 0.45, 1),
          mk(23, 24, 32, 40, false, 0.85, 2),
          mk(-25, 3, 30, 27, false, 0.9, 3),
          mk(21, 2, 20, 25, true, 0.4, 4),
        ];
  return list.sort((a, b) => a.y - b.y);
}

function boulderBlock(c: Ctx, f: Rect, index: number) {
  const r = rng(300 + index * 13);
  const by = f.y + f.h;
  const list = chunksOf(f, index);
  const back = list.filter((k) => k.y < by - 8),
    front = list.filter((k) => k.y >= by - 8);
  for (const k of back) chunk(c, k);
  mound(c, r, f.x + 2, f.x + f.w - 2, by - 3, Math.min(16, f.h * 0.22));
  for (const k of front) chunk(c, k);
  // A low drift along the front, the picture's front edge.
  fringe(c, r, f.x + 5, f.x + f.w - 5, by - 0.5, 4.5);
  // Small ice shards fallen at the foot.
  for (let i = 0; i < 3; i++) {
    const x = f.x + 6 + r() * (f.w - 12),
      y = by - 1 - r() * 2,
      s = 2 + r() * 2;
    poly(c, [
      [x - s, y],
      [x - s * 0.2, y - s * 1.6],
      [x + s, y - s * 0.3],
      [x + s * 0.6, y + 0.5],
    ]);
    c.fillStyle = css(ICE[4]);
    c.fill();
    c.strokeStyle = "rgba(10,40,70,0.6)";
    c.lineWidth = 0.6;
    c.stroke();
  }
}

/** A pine stand's trees (back to front): two behind, one in front. */
function pinesOf(f: Rect, index: number): Pine[] {
  const m = index % 2 ? -1 : 1;
  const by = f.y + f.h,
    cx = f.x + f.w / 2;
  const sx = f.w / 80,
    sy = f.h / 60;
  const S = 2000 + index * 53;
  const at = (
    dx: number,
    dy: number,
    h: number,
    w: number,
    s: number,
  ): Pine => ({
    x: cx + m * dx * sx,
    y: by - dy * sy,
    h: h * sy,
    w: w * sx,
    seed: S + s,
  });
  return [at(-19, 22, 50, 34, 1), at(20, 19, 44, 31, 2), at(2, 8, 63, 46, 3)];
}

function pineBlock(c: Ctx, f: Rect, index: number) {
  const r = rng(400 + index * 17);
  const by = f.y + f.h;
  const [a, b, front] = pinesOf(f, index);
  pine(c, a);
  pine(c, b);
  mound(c, r, f.x + 3, f.x + f.w - 3, by - 6, f.h * 0.28);
  pine(c, front);
  mound(c, r, f.x + f.w * 0.18, f.x + f.w * 0.82, by - 1, 7);
  // A snowy rock at the stand's foot.
  const side = index % 2 ? 1 : -1;
  snowRock(c, f.x + f.w / 2 + side * f.w * 0.36, by - 2, 5, r, 0.7);
  // Pine cones in the snow.
  for (let i = 0; i < 3; i++) {
    const x = f.x + 8 + r() * (f.w - 16),
      y = by - 1.5 - r() * 2;
    ellipse(c, x, y, 1.8, 1.1, r() * 2);
    c.fillStyle = "#5a3e2a";
    c.fill();
  }
}

function block(c: Ctx, f: Rect, index: number) {
  if (kindOf(index) === 2) pineBlock(c, f, index);
  else boulderBlock(c, f, index);
}

/** A block's ground shadow (into one blurred layer). */
function blockShadow(s: Ctx, f: Rect, index: number) {
  const by = f.y + f.h;
  if (kindOf(index) === 2) {
    ellipse(s, f.x + f.w / 2 + 3, by - 4, f.w * 0.52, 8);
    s.fill();
    for (const p of pinesOf(f, index)) {
      poly(s, [
        [p.x - p.w * 0.42, p.y - 2],
        [p.x + p.w * 0.42, p.y - 2],
        [p.x + SUN.x * p.h + 2, p.y + SUN.y * p.h],
      ]);
      s.fill();
    }
    return;
  }
  const d = f.h * 0.42;
  boxShadow(s, { x: f.x + 6, y: by - d, w: f.w - 12, h: d - 2 }, 34);
  ellipse(s, f.x + f.w / 2 + 4, by - 1, f.w * 0.56, 6);
  s.fill();
  for (const k of chunksOf(f, index)) {
    poly(s, [
      [k.x - k.w * 0.4, k.y - 1],
      [k.x + k.w * 0.4, k.y - 1],
      [k.x + SUN.x * k.h + k.w * 0.12, by + SUN.y * k.h],
    ]);
    s.fill();
  }
}

// ───────────────────────────── floor ─────────────────────────────

type Lake = { x: number; y: number; r: number };
const lakeOf = (layout: CourtLayout): Lake | undefined => {
  const h = layout.hazards.find((z: Hazard) => z.kind === "ice");
  return h ? { x: h.x, y: h.y, r: h.radius } : undefined;
};

/** The trodden paths, in world px (the half-turn twins added below). */
const HALF_PATHS: P[][] = [
  [
    [30, 466],
    [150, 457],
    [260, 450],
    [380, 446],
    [520, 452],
    [640, 452],
  ],
  [
    [260, 250],
    [300, 330],
    [362, 404],
    [440, 448],
  ],
  [
    [260, 650],
    [312, 574],
    [372, 504],
    [446, 456],
  ],
  [
    [260, 250],
    [380, 298],
    [520, 320],
    [640, 352],
  ],
  [
    [80, 160],
    [170, 210],
    [260, 250],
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
  return Math.hypot(x - ax - vx * t, y - ay - vy * t);
}
/** How trodden the snow is (0..1): the paths, the start areas, a ring round the lake. */
/** The paths' segments with their bounds (margin included), for quick tests. */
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
function trod(x: number, y: number, lake?: Lake) {
  let w = 0;
  for (const s of SEGS) {
    if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
    const d =
      segD(x, y, s.ax, s.ay, s.bx, s.by) / (15 + 5 * Math.sin(x / 70 + y / 50));
    if (d < 1.4) w = Math.max(w, smooth(1.4, 0.35, d));
  }
  if (x < 470 || x > 1130)
    for (const [sx, sy] of STARTS) {
      const d = Math.hypot((x - sx) / 70, (y - sy) / 50);
      if (d < 1.2) w = Math.max(w, smooth(1.2, 0.4, d) * 0.7);
    }
  if (lake) {
    const d = Math.abs(Math.hypot(x - lake.x, y - lake.y) - (lake.r + 52)) / 14;
    if (d < 1.4)
      w = Math.max(
        w,
        smooth(1.4, 0.3, d) * (0.45 + 0.4 * valueNoise(x / 60, y / 60, 19)),
      );
  }
  return w * (0.72 + 0.28 * valueNoise(x / 30, y / 20, 13));
}

/** The snow's surface height: broad drifts laid along the wind, and smaller dunes. */
const relief = (x: number, y: number) =>
  valueNoise(x / 180, y / 70, 31) * 0.62 +
  valueNoise(x / 70 + y / 210, y / 28, 33) * 0.3 +
  valueNoise(x / 26, y / 13, 35) * 0.08;

/**
 * The snow's colour at (x, y), given how its surface faces the light (`lit`,
 * + toward the sun) and how trodden it is.
 */
function snowColor(x: number, y: number, lit: number, tr: number): RGB {
  const n = fbm(x / 300, y / 200, 3, 3);
  const crust = valueNoise(x / 130 + 3, y / 92, 9);
  let t = 0.5 + (n - 0.5) * 0.24 + (crust - 0.5) * 0.04;
  t -= smooth(120, 24, y) * 0.08;
  // Sculpted by the wind: drifts lit on the side toward the sun, blue in their lee.
  t += Math.max(-0.15, Math.min(0.15, lit * 1.9)) * (1 - tr * 0.8);
  t = lerp(t, 0.4, tr * 0.7);
  let col = ramp(SNOW, t);
  col = mix(col, TROD, tr * 0.55);
  col = mix(col, hex("#7f93b8"), clamp01(-lit * 5 - 0.12) * 0.16 * (1 - tr));
  // Old crusted snow (a touch warm) and blue hollows.
  col = mix(col, hex("#c4bfbb"), clamp01((crust - 0.64) * 3) * 0.2);
  const hol = valueNoise(x / 210 + 9, y / 140, 11);
  col = mix(col, hex("#8ea2c2"), clamp01((hol - 0.6) * 3) * 0.22);
  return col;
}

/**
 * Snow over a world rect, texel by texel at `cell` px: the relief worked
 * out once per texel, its light from the neighbours (one height per texel,
 * not three). `skip` leaves texels transparent (under other pictures).
 */
function snowField(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  cell: number,
  lake?: Lake,
  skip?: (x: number, y: number) => boolean,
) {
  const tw = Math.max(1, Math.ceil(w / cell)),
    th = Math.max(1, Math.ceil(h / cell));
  const hw = tw + 2;
  const hts = new Float32Array(hw * (th + 2));
  for (let j = -1; j <= th; j++)
    for (let i = -1; i <= tw; i++)
      hts[(j + 1) * hw + i + 1] = relief(
        x0 + (i + 0.5) * cell,
        y0 + (j + 0.5) * cell,
      );
  // A slope of one height unit over 14 px is lit about 1 (as sampled ±7 px).
  const k = 14 / (2 * cell);
  texture(c, x0, y0, w, h, cell, (x, y) => {
    if (skip && skip(x, y)) return [0, 0, 0, 0];
    const i = Math.min(tw - 1, Math.floor((x - x0) / cell)) + 1,
      j = Math.min(th - 1, Math.floor((y - y0) / cell)) + 1;
    const gx = hts[j * hw + i + 1] - hts[j * hw + i - 1],
      gy = hts[(j + 1) * hw + i] - hts[(j - 1) * hw + i];
    const lit = -(gx * LX + gy * LY) * k;
    return snowColor(x, y, lit, x < -40 || x > W + 40 ? 0 : trod(x, y, lake));
  });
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
/** Grain: the snow's fine sparkle and pits, a tile laid over a rect as a pattern. */
function grain(c: Ctx, x: number, y: number, w: number, h: number, a = 1) {
  const T = 198;
  const t = c.getTransform();
  const k = Math.hypot(t.a, t.b) || 1;
  const cv = document.createElement("canvas");
  cv.width = cv.height = Math.ceil(T * k);
  const g = cv.getContext("2d")!;
  g.scale(cv.width / T, cv.height / T);
  texture(g, 0, 0, T, T, 2, (gx, gy) => {
    const v =
      (wrapNoise(gx / 2.2, gy / 2.2, 90, 21) - 0.5) * 0.22 +
      (wrapNoise(gx / 9, gy / 6, 22, 23, 33) - 0.5) * 0.14;
    return v > 0
      ? [255, 255, 255, Math.min(255, v * 330 * a)]
      : [60, 80, 120, Math.min(255, -v * 300 * a)];
  });
  const pat = c.createPattern(cv, "repeat")!;
  pat.setTransform(new DOMMatrix([T / cv.width, 0, 0, T / cv.height, 0, 0]));
  c.fillStyle = pat;
  c.fillRect(x, y, w, h);
  cv.width = cv.height = 0;
}

/** Boot prints along the paths: a few walkers each, some prints filled in. */
function footprints(c: Ctx, lake: Lake | undefined, blocks: readonly Rect[]) {
  const r = rng(71);
  const inBlock = (x: number, y: number) =>
    blocks.some(
      (f) =>
        x > f.x - 3 && x < f.x + f.w + 3 && y > f.y - 3 && y < f.y + f.h + 3,
    );
  const onIce = (x: number, y: number) =>
    !!lake && Math.hypot(x - lake.x, y - lake.y) < lake.r + 22;
  const walk = (pts: P[], off: number, al: number) => {
    let side = 1;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1],
        [bx, by] = pts[i];
      const len = Math.hypot(bx - ax, by - ay);
      const a = Math.atan2((by - ay) / K, bx - ax);
      const nx = -Math.sin(a),
        ny = Math.cos(a) * K;
      for (let d = r() * 9; d < len; d += 8.5 + r() * 1.5) {
        side = -side;
        const t = d / len;
        const x = lerp(ax, bx, t) + nx * (off + side * 3.2) + (r() - 0.5),
          y = lerp(ay, by, t) + ny * (off + side * 3.2) + (r() - 0.5) * 0.6;
        if (r() < 0.18 || inBlock(x, y) || onIce(x, y)) continue;
        bootPrint(
          c,
          x,
          y,
          a + (r() - 0.5) * 0.25,
          0.9 + r() * 0.2,
          al * (0.55 + r() * 0.45),
        );
      }
    }
  };
  for (const pl of PATHS) {
    const walkers = 2 + Math.floor(r() * 2);
    for (let k = 0; k < walkers; k++) walk(pl, (r() - 0.5) * 18, k ? 0.7 : 1);
  }
  if (lake) {
    // Round the lake, on the ring path (two partial loops).
    for (let k = 0; k < 2; k++) {
      const pts: P[] = [];
      const a0 = r() * Math.PI * 2,
        span = Math.PI * (0.6 + r() * 0.6);
      for (let q = 0; q <= 24; q++) {
        const a = a0 + (q / 24) * span;
        const rr = lake.r + 50 + (r() - 0.5) * 4;
        pts.push([lake.x + Math.cos(a) * rr, lake.y + Math.sin(a) * rr]);
      }
      walk(pts, (r() - 0.5) * 8, 0.8);
    }
  }
  // A rabbit's hops across a quiet corner, and a bird's steps.
  const hops = (x: number, y: number, dx: number, dy: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const hx = x + dx * i + (r() - 0.5) * 3,
        hy = y + dy * i + (r() - 0.5) * 2;
      if (inBlock(hx, hy)) continue;
      for (const [ox, oy, s] of [
        [0, 0, 1.4],
        [1.5, 3, 1.2],
        [7, -1.5, 1.8],
        [7.5, 2.5, 1.8],
      ] as const) {
        ellipse(c, hx + ox * Math.sign(dx || 1), hy + oy * K, s, s * 0.65);
        c.fillStyle = "rgba(70,92,134,0.26)";
        c.fill();
      }
    }
  };
  hops(110, 780, 22, -7, 9);
  hops(1490, 130, -22, 7, 8);
  hops(560, 840, 24, -2, 6);
  const bird = (x: number, y: number, dx: number, n: number) => {
    const sg = Math.sign(dx);
    c.strokeStyle = "rgba(70,92,134,0.32)";
    c.lineWidth = 0.6;
    for (let i = 0; i < n; i++) {
      const bx = x + dx * i,
        by = y + (i % 2 ? 2 : -2) + (r() - 0.5);
      c.beginPath();
      c.moveTo(bx, by);
      c.lineTo(bx + 3 * sg, by);
      c.moveTo(bx, by);
      c.lineTo(bx + 2.2 * sg, by - 1.4);
      c.moveTo(bx, by);
      c.lineTo(bx + 2.2 * sg, by + 1.4);
      c.moveTo(bx, by);
      c.lineTo(bx - 1.2 * sg, by);
      c.stroke();
    }
  };
  bird(1180, 820, 6, 10);
  bird(380, 70, -6, 8);
}

/** A sled's runners curving across a corner. */
function sledTracks(c: Ctx) {
  for (const [x0, y0, x1, y1, cx, cy] of [
    [30, 610, 330, 860, 120, 820],
    [1570, 290, 1270, 40, 1480, 80],
  ] as const) {
    for (const o of [-5, 5]) {
      c.beginPath();
      c.moveTo(x0 + o, y0);
      c.quadraticCurveTo(cx + o, cy, x1 + o, y1);
      c.strokeStyle = "rgba(70,94,138,0.2)";
      c.lineWidth = 1.6;
      c.stroke();
      c.beginPath();
      c.moveTo(x0 + o, y0 + 1.2);
      c.quadraticCurveTo(cx + o, cy + 1.2, x1 + o, y1 + 1.2);
      c.strokeStyle = "rgba(250,252,255,0.35)";
      c.lineWidth = 0.7;
      c.stroke();
    }
  }
}

/** Where the wind has scoured the snow thin: frozen grass showing through, by the edges. */
const PATCHES: [number, number, number][] = [
  [120, 120, 46],
  [430, 820, 40],
  [90, 560, 34],
  [700, 70, 30],
  [1180, 860, 34],
];
function grassPatches(c: Ctx) {
  const all = [
    ...PATCHES,
    ...PATCHES.map(([x, y, s]) => [W - x, H - y, s * 0.9] as const),
  ];
  for (const [px, py, s] of all) {
    const r = rng(Math.floor(px * 3 + py * 7));
    // The thin snow: a few soft overlapping blots of bare ground.
    for (let i = 0; i < 4; i++) {
      const ox = px + (r() - 0.5) * s * 0.9,
        oy = py + (r() - 0.5) * s * 0.5 * K,
        rr = s * (0.55 + r() * 0.35);
      c.save();
      c.translate(ox, oy);
      c.scale(1.3, K);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, rr);
      g.addColorStop(0, "rgba(126,110,80,0.3)");
      g.addColorStop(0.5, "rgba(134,124,100,0.18)");
      g.addColorStop(1, "rgba(150,150,150,0)");
      c.fillStyle = g;
      c.fillRect(-rr, -rr, rr * 2, rr * 2);
      c.restore();
    }
    // Snow still lying in small clumps over it.
    for (let i = 0; i < 9; i++) {
      const a = r() * Math.PI * 2,
        d = Math.sqrt(r()) * s * 0.8;
      const x = px + Math.cos(a) * d * 1.2,
        y = py + Math.sin(a) * d * K,
        w = 2 + r() * 3.5,
        h = 1 + r() * 1.3;
      ellipse(c, x + 0.4, y + 0.6, w, h);
      c.fillStyle = "rgba(90,104,130,0.18)";
      c.fill();
      ellipse(c, x, y, w, h);
      c.fillStyle = "rgba(226,233,242,0.7)";
      c.fill();
    }
    for (let i = 0; i < 12; i++) {
      const a = r() * Math.PI * 2,
        d = Math.sqrt(r()) * s * 0.85;
      tuft(
        c,
        r,
        px + Math.cos(a) * d * 1.2,
        py + Math.sin(a) * d * K,
        4 + r() * 5,
      );
    }
  }
}

/** Drifts, ripples, grass, stones, twigs and glitter; quiet in the middle so the fight reads. */
function floorDetails(c: Ctx, lake: Lake | undefined, blocks: readonly Rect[]) {
  const r = rng(41);
  const calm = (x: number, y: number) =>
    clamp01((Math.hypot((x - 800) / 1.3, y - 450) - 190) / 360);
  const inBlock = (x: number, y: number, pad = 4) =>
    blocks.some(
      (f) =>
        x > f.x - pad &&
        x < f.x + f.w + pad &&
        y > f.y - pad &&
        y < f.y + f.h + pad,
    );
  const nearLake = (x: number, y: number, pad: number) =>
    !!lake && Math.hypot(x - lake.x, y - lake.y) < lake.r + pad;
  // Soft drifts: along the edges, and in the lee (right) of the blocks.
  for (let i = 0; i < 90; i++) {
    const x = 20 + r() * (W - 40),
      y = 40 + r() * (H - 60),
      rx = 26 + r() * 50,
      ry = 7 + r() * 9,
      keep = r();
    const edge = Math.min(x, W - x, y * 1.4, H - y) < 150;
    if ((!edge && keep > 0.25) || nearLake(x, y, 50)) continue;
    if (trod(x, y, lake) > 0.4 || calm(x, y) < 0.25) continue;
    drift(c, x, y, rx, ry, 0.9);
  }
  for (const f of blocks) {
    drift(c, f.x + f.w + 12, f.y + f.h - 6, 30, 9, 1);
    drift(c, f.x - 6, f.y + f.h - 3, 16, 6, 0.7);
  }
  // Wind ripples in the quiet parts.
  for (let i = 0; i < 70; i++) {
    const x = 30 + r() * (W - 60),
      y = 50 + r() * (H - 80),
      s = 40 + r() * 50,
      seed = Math.floor(r() * 1e9);
    if (calm(x, y) < 0.35 || nearLake(x, y, 70) || inBlock(x, y, 40)) continue;
    if (trod(x, y, lake) > 0.15) continue;
    ripples(c, rng(seed), x, y, s);
  }
  // Grain of loose snow: tiny lumps, lit and shaded.
  for (let i = 0; i < 1400; i++) {
    const x = 6 + r() * (W - 12),
      y = 26 + r() * (H - 32);
    const keep = r(),
      s = 0.8 + r() * 1.4,
      light = r() < 0.55;
    if (keep > 0.3 + 0.7 * calm(x, y) || inBlock(x, y) || nearLake(x, y, 24))
      continue;
    c.fillStyle = light ? "rgba(255,255,255,0.6)" : "rgba(80,100,140,0.28)";
    c.fillRect(x, y, s, s * 0.7);
  }
  // Frosty grass tufts and twigs: by the edges, the lake's bank and the blocks.
  for (let i = 0; i < 150; i++) {
    const x = 14 + r() * (W - 28),
      y = 34 + r() * (H - 48),
      s = 5 + r() * 6,
      kind = r(),
      seed = Math.floor(r() * 1e9);
    const edge = Math.min(x, W - x, y * 1.6, H - y) < 110;
    const bank =
      !!lake && Math.abs(Math.hypot(x - lake.x, y - lake.y) - lake.r - 30) < 12;
    const byBlock = blocks.some(
      (f) =>
        Math.abs(x - (f.x + f.w / 2)) < f.w * 0.5 + 24 &&
        Math.abs(y - (f.y + f.h)) < 18,
    );
    if (!(edge || bank || byBlock) || inBlock(x, y, 3) || nearLake(x, y, 20))
      continue;
    if (trod(x, y, lake) > 0.3 || (!bank && !byBlock && calm(x, y) < 0.4))
      continue;
    if (kind < 0.75) tuft(c, rng(seed), x, y, s);
    else twig(c, rng(seed), x, y, s * 1.4);
  }
  // Stones poking through.
  for (let i = 0; i < 70; i++) {
    const x = 14 + r() * (W - 28),
      y = 36 + r() * (H - 50),
      s = 2 + r() * 4,
      keep = r(),
      seed = Math.floor(r() * 1e9);
    if (keep > calm(x, y) || inBlock(x, y, 8) || nearLake(x, y, 34)) continue;
    if (trod(x, y, lake) > 0.3) continue;
    const rr = rng(seed);
    snowRock(c, x, y, s, rr, 0.4 + rr() * 0.4);
  }
  // Pine needles and cones round the pine stands.
  blocks.forEach((f, i) => {
    if (kindOf(i) !== 2) return;
    for (let k = 0; k < 40; k++) {
      const a = r() * Math.PI * 2,
        d = 6 + r() * 30,
        tone = r(),
        b = r() * Math.PI;
      const x = f.x + f.w / 2 + Math.cos(a) * (f.w * 0.5 + d),
        y = f.y + f.h * 0.7 + Math.sin(a) * (f.h * 0.4 + d * K);
      if (inBlock(x, y, 1)) continue;
      if (k < 6) {
        ellipse(c, x, y, 1.9, 1.1, b);
        c.fillStyle = "#5c3f2b";
        c.fill();
      } else {
        c.strokeStyle =
          tone < 0.5 ? "rgba(46,70,52,0.55)" : "rgba(110,84,52,0.5)";
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(b) * 2.6, y + Math.sin(b) * 1.4);
        c.stroke();
      }
    }
  });
  // Ice chips round the boulders.
  blocks.forEach((f, i) => {
    if (kindOf(i) === 2) return;
    for (let k = 0; k < 7; k++) {
      const a = r() * Math.PI * 2;
      const x = f.x + f.w / 2 + Math.cos(a) * (f.w * 0.5 + 4 + r() * 22),
        y = f.y + f.h * 0.8 + Math.sin(a) * (f.h * 0.3 + 4 + r() * 12),
        s = 1.4 + r() * 2;
      if (inBlock(x, y, 2)) continue;
      blob(c, x + 1, y + 0.6, s * 1.6, s * 0.5, [40, 60, 100], 0.3);
      poly(c, [
        [x - s, y],
        [x - s * 0.1, y - s * 1.3],
        [x + s, y - s * 0.2],
        [x + s * 0.4, y + 0.4],
      ]);
      c.fillStyle = css(ICE[4 + (k % 2)]);
      c.fill();
      c.strokeStyle = "rgba(10,40,70,0.5)";
      c.lineWidth = 0.5;
      c.stroke();
    }
  });
  // Glitter where the sun catches crystals of snow.
  for (let i = 0; i < 130; i++) {
    const x = 10 + r() * (W - 20),
      y = 30 + r() * (H - 40),
      s = 1.2 + r() * 1.8,
      keep = r();
    if (inBlock(x, y, 2) || nearLake(x, y, 22) || keep > 0.35 + calm(x, y))
      continue;
    if (s > 2.6) glint(c, x, y, s, 0.7);
    else {
      c.fillStyle = "rgba(255,255,255,0.9)";
      c.fillRect(x, y, 1, 1);
    }
  }
}

// ── the frozen lake ──

/** How far the lake's snow bank reaches past the ice at angle a (px). */
const bankW = (a: number) =>
  20 +
  valueNoise(Math.cos(a) * 3 + 7, Math.sin(a) * 3 + 7, 501) * 12 +
  valueNoise(Math.cos(a) * 9 + 3, Math.sin(a) * 9 + 3, 503) * 4;

/** The bank's height round the lake (0 on the ice and out on the flat snow). */
function bankH(L: Lake, x: number, y: number) {
  const dx = x - L.x,
    dy = y - L.y;
  const d = Math.hypot(dx, dy);
  const u = (d - L.r) / bankW(Math.atan2(dy, dx));
  if (u <= 0 || u >= 1.1) return 0;
  // Steep toward the ice, a long gentle slope outward; lumpy along the crest.
  const prof =
    u < 0.3 ? Math.sin((u / 0.3) * Math.PI * 0.5) : smooth(1.1, 0.3, u);
  const lump = valueNoise(x / 9, y / 7, 507);
  return prof * (0.8 + lump * 0.5);
}

function lakeBank(c: Ctx, L: Lake) {
  const R = L.r;
  const M = R + 42;
  texture(c, L.x - M, L.y - M, M * 2, M * 2, 2, (x, y) => {
    const dx = x - L.x,
      dy = y - L.y;
    const d = Math.hypot(dx, dy);
    if (d < R - 3 || d > R + 42) return [0, 0, 0, 0];
    const u = (d - R) / bankW(Math.atan2(dy, dx));
    if (u > 1.1) return [0, 0, 0, 0];
    const h = bankH(L, x, y);
    const e = 2.5;
    const lit =
      bankH(L, x - LX * e, y - LY * e) - bankH(L, x + LX * e, y + LY * e);
    const t = 0.6 + Math.max(-0.32, Math.min(0.3, lit * 0.55)) + h * 0.07;
    let col = ramp(SNOW, t);
    col = mix(col, hex("#7a8fb8"), clamp01(-lit * 1.2 - 0.1) * 0.25);
    return [col[0], col[1], col[2], Math.round(255 * smooth(1.1, 0.8, u))];
  });
}

function lakeIce(c: Ctx, L: Lake) {
  const R = L.r;
  const r = rng(551);
  c.save();
  c.beginPath();
  c.arc(L.x, L.y, R, 0, Math.PI * 2);
  c.clip();
  texture(c, L.x - R, L.y - R, R * 2, R * 2, 1.5, (x, y) => {
    const dx = (x - L.x) / R,
      dy = (y - L.y) / R;
    const d = Math.hypot(dx, dy);
    const depth = clamp01(1 - d * d);
    const cloud = fbm(x / 46, y / 34, 561, 3);
    const clear = valueNoise(x / 70 + 4, y / 50, 563);
    const streak = valueNoise(x / 90 + y / 260, y / 5.5, 565);
    let t = 0.8 - depth * 0.62 + (cloud - 0.5) * 0.24;
    // The far side mirrors the bright sky; the near side looks deep in.
    t += -dy * 0.05;
    let col = ramp(ICE, t);
    // Black-ice patches where it froze clear, milky where it froze fast.
    col = mix(col, ICE[1], clamp01((clear - 0.62) * 3) * 0.45 * depth);
    col = mix(col, hex("#cfeaf2"), clamp01((cloud - 0.6) * 2.4) * 0.35);
    col = mix(col, hex("#e8f6fb"), clamp01((streak - 0.7) * 3.5) * 0.3);
    // Rime along the rim.
    const rim =
      smooth(0.9, 1, d) * (0.55 + 0.45 * valueNoise(x / 5, y / 5, 567));
    col = mix(col, hex("#e4f1f7"), rim * 0.75);
    return col;
  });
  // The bank's shade along the ice's upper left (the sun is behind it).
  const sh = c.createRadialGradient(L.x + 16, L.y + 11, R - 20, L.x, L.y, R);
  sh.addColorStop(0, "rgba(14,40,80,0)");
  sh.addColorStop(0.6, "rgba(14,40,80,0.12)");
  sh.addColorStop(1, "rgba(14,40,80,0.42)");
  c.fillStyle = sh;
  c.fillRect(L.x - R, L.y - R, R * 2, R * 2);
  // Snow blown onto the ice in soft streaks along the wind.
  c.save();
  for (let i = 0; i < 7; i++) {
    const a = r() * Math.PI * 2,
      d = R * (0.35 + r() * 0.55),
      len = R * (0.25 + r() * 0.3);
    c.save();
    c.translate(L.x + Math.cos(a) * d, L.y + Math.sin(a) * d);
    c.rotate(0.12 + (r() - 0.5) * 0.3);
    blob(c, 0, 0, len, 3 + r() * 4, [236, 244, 250], 0.4);
    blob(c, len * 0.2, 1, len * 0.5, 1.6, [255, 255, 255], 0.45);
    c.restore();
  }
  c.restore();
  // Frost ferns creeping in from the edge.
  c.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2;
    let x = L.x + Math.cos(a) * (R - 2),
      y = L.y + Math.sin(a) * (R - 2);
    let dir = a + Math.PI + (r() - 0.5) * 0.9;
    const len = 12 + r() * 26;
    c.strokeStyle = "rgba(240,250,255,0.32)";
    c.lineWidth = 0.6;
    c.beginPath();
    for (let s = 0; s < len; s += 3) {
      const nx = x + Math.cos(dir) * 3,
        ny = y + Math.sin(dir) * 3;
      c.moveTo(x, y);
      c.lineTo(nx, ny);
      for (const side of [-1, 1]) {
        const l = (1 - s / len) * 4 + 1;
        c.moveTo(nx, ny);
        c.lineTo(
          nx + Math.cos(dir + side * 0.9) * l,
          ny + Math.sin(dir + side * 0.9) * l,
        );
      }
      x = nx;
      y = ny;
      dir += (r() - 0.5) * 0.3;
    }
    c.stroke();
  }
  // Bubbles trapped in the ice: stacks of flat discs.
  for (let i = 0; i < 5; i++) {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r()) * R * 0.75;
    let bx = L.x + Math.cos(a) * d,
      by = L.y + Math.sin(a) * d;
    const n = 3 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const s = (2.8 - (k / n) * 1.8) * (0.6 + r() * 0.5);
      ellipse(c, bx, by, s, s * 0.55);
      c.fillStyle = "rgba(225,247,255,0.16)";
      c.fill();
      c.strokeStyle = "rgba(250,254,255,0.4)";
      c.lineWidth = 0.5;
      c.stroke();
      c.fillStyle = "rgba(255,255,255,0.75)";
      c.fillRect(bx - s * 0.5, by - s * 0.3, 0.8, 0.6);
      bx += (r() - 0.5) * 5;
      by -= 2 + r() * 3;
    }
  }
  // Single bubbles scattered.
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r()) * R * 0.92,
      s = 0.6 + r() * 1.4;
    ellipse(c, L.x + Math.cos(a) * d, L.y + Math.sin(a) * d, s, s * 0.7);
    c.fillStyle = "rgba(240,252,255,0.55)";
    c.fill();
  }
  // Cracks: a dark line under a white fracture plane, branching.
  const dark = new Path2D(),
    lit = new Path2D();
  const crack = (
    x: number,
    y: number,
    a: number,
    len: number,
    depth: number,
  ) => {
    dark.moveTo(x + 0.7, y + 0.8);
    lit.moveTo(x, y);
    let l = 0;
    while (l < len) {
      const st = 4 + r() * 7;
      a += (r() - 0.5) * 0.7;
      x += Math.cos(a) * st;
      y += Math.sin(a) * st;
      dark.lineTo(x + 0.7, y + 0.8);
      lit.lineTo(x, y);
      l += st;
      if (depth < 2 && r() < 0.16) {
        crack(
          x,
          y,
          a + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.7),
          len * 0.45,
          depth + 1,
        );
        dark.moveTo(x + 0.7, y + 0.8);
        lit.moveTo(x, y);
      }
    }
  };
  for (let i = 0; i < 4; i++) {
    const a = r() * Math.PI * 2;
    const sx = L.x + Math.cos(a) * R * (0.3 + r() * 0.5),
      sy = L.y + Math.sin(a) * R * (0.3 + r() * 0.5);
    crack(sx, sy, r() * Math.PI * 2, R * (0.3 + r() * 0.45), 0);
  }
  // A star of cracks where something heavy landed.
  const stX = L.x + R * 0.3,
    stY = L.y - R * 0.22;
  for (let k = 0; k < 7; k++)
    crack(stX, stY, (k / 7) * Math.PI * 2 + r() * 0.4, 10 + r() * 18, 2);
  for (const rr of [6, 12]) {
    for (let k = 0; k < 8; k++) {
      const skip = r(),
        a0 = (k / 8) * Math.PI * 2 + r() * 0.3,
        a1 = a0 + 0.5 + r() * 0.4;
      if (skip < 0.3) continue;
      lit.moveTo(stX + Math.cos(a0) * rr, stY + Math.sin(a0) * rr * 0.9);
      lit.lineTo(stX + Math.cos(a1) * rr, stY + Math.sin(a1) * rr * 0.9);
    }
  }
  c.lineJoin = "round";
  c.strokeStyle = "rgba(200,240,255,0.12)";
  c.lineWidth = 3.2;
  c.stroke(lit);
  c.strokeStyle = "rgba(8,40,70,0.4)";
  c.lineWidth = 1.2;
  c.stroke(dark);
  c.strokeStyle = "rgba(240,252,255,0.7)";
  c.lineWidth = 0.75;
  c.stroke(lit);
  // Skate marks: long arcs in pairs.
  c.lineWidth = 0.7;
  for (let i = 0; i < 6; i++) {
    const cx = L.x + (r() - 0.5) * R * 0.9,
      cy = L.y + (r() - 0.5) * R * 0.9,
      rx = 30 + r() * 90,
      rot = (r() - 0.5) * 1.2,
      a0 = r() * Math.PI * 2,
      span = 0.8 + r() * 1.6;
    for (const o of [0, 1.6]) {
      c.strokeStyle = `rgba(246,252,255,${o ? 0.22 : 0.38})`;
      c.beginPath();
      c.ellipse(cx, cy, rx + o, (rx + o) * 0.55, rot, a0, a0 + span);
      c.stroke();
    }
  }
  // The sun's sheen: a broad soft glare and a streak.
  c.save();
  c.globalCompositeOperation = "screen";
  blob(
    c,
    L.x - R * 0.28,
    L.y - R * 0.3,
    R * 0.6,
    R * 0.32,
    [255, 248, 236],
    0.42,
  );
  c.translate(L.x - R * 0.12, L.y - R * 0.05);
  c.rotate(-0.42);
  blob(c, 0, 0, R * 0.7, 6, [255, 255, 255], 0.35);
  blob(c, R * 0.1, 16, R * 0.45, 3, [255, 255, 255], 0.25);
  c.restore();
  // A thin line of the far bank's wall inside the ice's far edge.
  c.beginPath();
  c.arc(L.x, L.y, R, Math.PI * 1.05, Math.PI * 1.95);
  c.strokeStyle = "rgba(150,170,200,0.7)";
  c.lineWidth = 3;
  c.stroke();
  c.restore();
  // The edge: dark where the bank meets the ice, a bright line on the near side.
  c.beginPath();
  c.arc(L.x, L.y, R + 0.3, 0, Math.PI * 2);
  c.strokeStyle = "rgba(20,48,80,0.55)";
  c.lineWidth = 1.3;
  c.stroke();
  c.beginPath();
  c.arc(L.x, L.y, R - 1.4, Math.PI * 0.12, Math.PI * 0.88);
  c.strokeStyle = "rgba(240,252,255,0.6)";
  c.lineWidth = 1;
  c.stroke();
}

/** A fishing hole with its slush and broken chunks, and a tip-up's flag. */
function fishingHole(c: Ctx, L: Lake) {
  const r = rng(571);
  const x = L.x + L.r * 0.44,
    y = L.y + L.r * 0.4;
  ellipse(c, x, y, 15, 10);
  c.fillStyle = "rgba(230,242,248,0.85)";
  c.fill();
  ellipse(c, x, y, 9, 6);
  const g = c.createLinearGradient(0, y - 6, 0, y + 6);
  g.addColorStop(0, "#071d30");
  g.addColorStop(1, "#1d4c68");
  c.fillStyle = g;
  c.fill();
  ellipse(c, x + 1.5, y + 1.5, 4, 1.2);
  c.fillStyle = "rgba(150,210,235,0.5)";
  c.fill();
  c.strokeStyle = "rgba(255,255,255,0.85)";
  c.lineWidth = 1;
  ellipse(c, x, y, 9, 6);
  c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = r() * Math.PI * 2,
      d = 12 + r() * 6,
      s = 1.5 + r() * 2;
    const cx = x + Math.cos(a) * d,
      cy = y + Math.sin(a) * d * 0.66;
    poly(c, [
      [cx - s, cy],
      [cx - s * 0.4, cy - s * 0.9],
      [cx + s, cy - s * 0.5],
      [cx + s * 0.7, cy + 0.6],
    ]);
    c.fillStyle = css(ICE[5]);
    c.fill();
    c.strokeStyle = "rgba(20,60,90,0.5)";
    c.lineWidth = 0.5;
    c.stroke();
  }
  // The tip-up: a stick and a small orange flag.
  const fx = x + 13,
    fy = y - 4;
  blob(c, fx + 4, fy + 1, 5, 1.5, [30, 50, 90], 0.3);
  c.strokeStyle = "#5a4130";
  c.lineWidth = 1.1;
  c.beginPath();
  c.moveTo(fx, fy);
  c.lineTo(fx + 1, fy - 13);
  c.stroke();
  poly(c, [
    [fx + 1, fy - 13],
    [fx + 7, fy - 11],
    [fx + 1, fy - 9],
  ]);
  c.fillStyle = "#ef6a3a";
  c.fill();
}

/** Reeds frozen at the lake's edge (on the bank, a few stalks in the ice). */
function frozenReeds(c: Ctx, L: Lake, a: number, seed: number) {
  const r = rng(seed);
  const x = L.x + Math.cos(a) * (L.r + 5),
    y = L.y + Math.sin(a) * (L.r + 5);
  c.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const bx = x + (r() - 0.5) * 16,
      by = y + (r() - 0.5) * 6;
    const h = 10 + r() * 14,
      lean = (r() - 0.5) * 6;
    c.strokeStyle = STRAW[Math.floor(r() * STRAW.length)];
    c.lineWidth = 0.9 + r() * 0.5;
    c.beginPath();
    c.moveTo(bx, by);
    c.quadraticCurveTo(bx + lean * 0.3, by - h * 0.6, bx + lean, by - h);
    c.stroke();
    // Rime on the stalk's lit side.
    c.strokeStyle = "rgba(250,252,255,0.7)";
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(bx - 0.5, by - h * 0.3);
    c.lineTo(bx + lean - 0.5, by - h);
    c.stroke();
    if (i < 3) {
      ellipse(c, bx + lean, by - h - 2, 1.3, 3, lean * 0.05);
      c.fillStyle = "#6b4630";
      c.fill();
      ellipse(c, bx + lean - 0.4, by - h - 3.5, 0.9, 1.2);
      c.fillStyle = "rgba(255,255,255,0.9)";
      c.fill();
    }
  }
  ellipse(c, x, y + 1, 11, 3);
  c.fillStyle = "rgba(236,242,248,0.9)";
  c.fill();
}

function lake(c: Ctx, L: Lake) {
  lakeBank(c, L);
  lakeIce(c, L);
  fishingHole(c, L);
  // Lumps of snow along the bank's crest, and snowy stones.
  const r = rng(581);
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 2;
    const d = L.r + bankW(a) * (0.25 + r() * 0.2);
    drift(
      c,
      L.x + Math.cos(a) * d,
      L.y + Math.sin(a) * d,
      7 + r() * 8,
      2.5 + r() * 2,
      0.8,
    );
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.4;
    const s = 3 + r() * 4;
    const d = L.r + bankW(a) * 0.55 + s * 0.3;
    snowRock(
      c,
      L.x + Math.cos(a) * d,
      L.y + Math.sin(a) * d + s * 0.4,
      s,
      r,
      0.7,
    );
  }
  frozenReeds(c, L, Math.PI * 1.08, 591);
  frozenReeds(c, L, Math.PI * 1.72, 593);
  frozenReeds(c, L, Math.PI * 0.62, 595);
}

// ── the edges ──

/**
 * The snow berm round the court's sides and front, from a point's signed
 * distance to the court (negative inside): its colour and cover. One
 * function for the floor, the apron and the surround, so they meet exactly.
 */
function bermAt(x: number, y: number): [RGB, number] | null {
  let e: number, nx: number, ny: number;
  const dx = x < 0 ? x : x > W ? x - W : 0;
  const dy = y > H ? y - H : 0;
  if (dx || dy) {
    e = Math.hypot(dx, dy);
    nx = dx / e;
    ny = dy / e;
  } else {
    const dl = x,
      dr = W - x,
      db = H - y;
    if (dl <= dr && dl <= db) [e, nx, ny] = [-dl, -1, 0];
    else if (dr <= db) [e, nx, ny] = [-dr, 1, 0];
    else [e, nx, ny] = [-db, 0, 1];
  }
  if (y < WALL_FOOT - 4 && !dy) return null;
  e += (valueNoise(x / 40, y / 40, 701) - 0.5) * 10;
  if (e < -16 || e > 56) return null;
  const crest = 6;
  const inner = e < crest;
  const steep = inner ? smooth(-16, crest, e) : smooth(56, crest, e);
  const slope = inner
    ? 1 - Math.abs(e - (crest - 11)) / 11
    : 1 - Math.abs(e - (crest + 25)) / 25;
  const toward = nx * LX + ny * LY;
  const lit = (inner ? -toward : toward) * clamp01(slope) * (inner ? 1 : 0.7);
  const lump = valueNoise(x / 9, y / 7, 703) - 0.5;
  const crestLine = smooth(5, 0, Math.abs(e - crest - 2));
  const t = 0.6 + lit * 0.4 + steep * 0.06 + lump * 0.08 + crestLine * 0.07;
  const a = inner ? smooth(-16, -6, e) : smooth(56, 40, e);
  return [ramp(SNOW, t), a];
}

/** The snowfield outside the court (world px). */

function bermTexture(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  cell: number,
) {
  texture(c, x0, y0, w, h, cell, (x, y) => {
    const b = bermAt(x, y);
    if (!b) return [0, 0, 0, 0];
    return [b[0][0], b[0][1], b[0][2], Math.round(b[1] * 255)];
  });
}

/** Stones, tufts and drifts along the berms (from a seeded list over the whole edge). */
function bermDetails(c: Ctx, x0: number, x1: number, y0: number, y1: number) {
  const r = rng(711);
  const items: [number, number, number, number][] = [];
  for (let y = 60; y < H + 40; y += 14 + r() * 40)
    items.push([-6 - r() * 26, y, r(), r()]);
  for (let y = 60; y < H + 40; y += 14 + r() * 40)
    items.push([W + 6 + r() * 26, y, r(), r()]);
  for (let x = 20; x < W - 20; x += 14 + r() * 40)
    items.push([x, H + 6 + r() * 26, r(), r()]);
  items.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k, s] of items) {
    if (x < x0 - 20 || x > x1 + 20 || y < y0 - 20 || y > y1 + 20) continue;
    const rr = rng(Math.floor(x * 7 + y * 13));
    if (k < 0.3) snowRock(c, x, y, 3 + s * 5, rr, 0.6);
    else if (k < 0.65) tuft(c, rr, x, y, 5 + s * 5);
    else if (k < 0.8) twig(c, rr, x, y, 8 + s * 6);
    else drift(c, x, y, 14 + s * 10, 4 + s * 2, 0.8);
  }
}

function floor(c: Ctx, layout: CourtLayout) {
  const blocks = layout.obstacles;
  const L = lakeOf(layout);
  snowField(c, 0, 0, W, H, 7, L);
  grain(c, 0, 0, W, H);
  sledTracks(c);
  grassPatches(c);
  footprints(c, L, blocks);
  floorDetails(c, L, blocks);
  if (L) lake(c, L);
  shadowLayer(
    c,
    (s) => {
      blocks.forEach((f, i) => blockShadow(s, f, i));
      // The wall behind.
      s.fillRect(-20, 0, W + 40, WALL_FOOT + SUN.y * 60 + 6);
    },
    0.36,
    undefined,
    "34,56,104",
  );
  // Contact shade right where each block meets the snow.
  for (const f of blocks) {
    blob(c, f.x + f.w / 2, f.y + f.h - 1, f.w * 0.6, 4, [24, 40, 80], 0.45);
    blob(c, f.x + f.w / 2 + 4, f.y + f.h + 1, f.w * 0.7, 8, [24, 40, 80], 0.2);
  }
  // Morning light: warm from the upper left, cool toward the lower right.
  grade(c, 0, 0, W, H, [255, 214, 170], [70, 110, 180], 0.26);
  c.save();
  c.globalCompositeOperation = "soft-light";
  const g = c.createRadialGradient(360, 120, 60, 520, 260, 1100);
  g.addColorStop(0, "rgba(255,236,206,0.55)");
  g.addColorStop(1, "rgba(255,236,206,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
  vignette(c, 0, 0, W, H, W / 2, H / 2, 520, 1050, [40, 60, 110], 0.22);
  // The edges' berms (their inner slopes), after the grade: the surround and
  // the apron paint the same berm, so the court meets them exactly.
  bermTexture(c, 0, 0, 20, H, 2);
  bermTexture(c, W - 20, 0, 20, H, 2);
  bermTexture(c, 0, H - 20, W, 20, 2);
  bermDetails(c, 0, W, 0, H);
  // The wall at the back, after the grade so it meets the stands exactly.
  wall(c, 0, W, 0, WALL_FOOT + 10, true);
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
/** Far out in the surround: only the big shapes. */
let sparse = false;

// The wall: a dry-stone face from its lip down to its foot, under a snow cap.
const lipY = (x: number) =>
  -30 + 2.5 * Math.sin(x / 113 + 0.4) + (valueNoise(x / 31, 2, 901) - 0.5) * 3;
const footY = (x: number) =>
  WALL_FOOT - 2 + (valueNoise(x / 26, 3, 903) - 0.5) * 3;
/** The snow cap's top, where it meets the bank behind. */
const capY = (x: number) =>
  lipY(x) - 13 - (valueNoise(x / 22, 4, 905) - 0.5) * 4;
/** The bank's back edge, where the forest starts. */
const bankBack = (x: number) =>
  -104 + 4 * Math.sin(x / 140 + 2) + (valueNoise(x / 33, 5, 907) - 0.5) * 6;
const HORIZON = -150;

function wall(
  c: Ctx,
  x0: number,
  x1: number,
  ya: number,
  yb: number,
  onFloor = false,
) {
  const top = Math.max(ya, -48),
    bot = Math.min(yb, WALL_FOOT + 10);
  if (bot <= top) return;
  c.save();
  c.beginPath();
  c.rect(x0, ya, x1 - x0, yb - ya);
  c.clip();
  // The face: mortar and shade.
  const face = new Path2D();
  for (let x = x0 - 6; x <= x1 + 6; x += 3)
    x === x0 - 6 ? face.moveTo(x, lipY(x) - 1) : face.lineTo(x, lipY(x) - 1);
  for (let x = x1 + 6; x >= x0 - 6; x -= 3) face.lineTo(x, footY(x) + 0.5);
  face.closePath();
  const mg = c.createLinearGradient(0, -32, 0, WALL_FOOT);
  mg.addColorStop(0, "#3a4150");
  mg.addColorStop(1, "#262b36");
  c.fillStyle = mg;
  c.fill(face);
  c.save();
  c.clip(face);
  // Fieldstones in rough courses.
  const r = rng(911);
  const rows = 4;
  for (let row = 0; row < rows; row++) {
    let x = -820 - r() * 20;
    while (x < 2440) {
      const sw = 14 + r() * 18,
        tone = r(),
        seed = Math.floor(r() * 1e9);
      const xa = x;
      x += sw + 1.5 + r();
      if (xa > x1 + 30 || x < x0 - 30) continue;
      const lip = lipY(xa + sw / 2),
        foot = footY(xa + sw / 2);
      const rh = (foot - lip) / rows;
      const ya2 = lip + row * rh + 1,
        yb2 = ya2 + rh - 1.5;
      const rr = rng(seed);
      const pts: P[] = [];
      const cx = xa + sw / 2,
        cy = (ya2 + yb2) / 2,
        hw = sw / 2,
        hh = (yb2 - ya2) / 2;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const k = 0.86 + rr() * 0.18;
        const sx = Math.cos(a),
          sy = Math.sin(a);
        pts.push([
          cx + Math.sign(sx) * Math.pow(Math.abs(sx), 0.6) * hw * k,
          cy + Math.sign(sy) * Math.pow(Math.abs(sy), 0.7) * hh * k,
        ]);
      }
      poly(c, pts);
      const base = ramp(ROCK, 0.42 + tone * 0.3);
      const warm = mix(base, [150, 130, 110], rr() * 0.25);
      const g = c.createLinearGradient(
        cx - hw,
        cy - hh,
        cx + hw * 0.6,
        cy + hh,
      );
      g.addColorStop(0, css(mix(warm, [220, 228, 240], 0.3)));
      g.addColorStop(0.5, css(warm));
      g.addColorStop(1, css(mix(warm, [10, 14, 24], 0.5)));
      c.fillStyle = g;
      c.fill();
      // Snow lodged on its top, lichen on some.
      c.strokeStyle = "rgba(240,246,252,0.85)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(cx - hw * 0.7, cy - hh * 0.92);
      c.quadraticCurveTo(cx, cy - hh * 1.1, cx + hw * 0.6, cy - hh * 0.9);
      c.stroke();
      if (rr() < 0.25) {
        ellipse(c, cx + (rr() - 0.5) * hw, cy + hh * 0.2, 2 + rr() * 2, 1.2);
        c.fillStyle = "rgba(190,190,120,0.4)";
        c.fill();
      }
    }
  }
  // Shade under the cap; the face darker toward its foot.
  const sg = c.createLinearGradient(0, -34, 0, -18);
  sg.addColorStop(0, "rgba(14,24,48,0.55)");
  sg.addColorStop(1, "rgba(14,24,48,0)");
  c.fillStyle = sg;
  c.fillRect(x0 - 6, -40, x1 - x0 + 12, 24);
  const fg = c.createLinearGradient(0, 4, 0, WALL_FOOT + 2);
  fg.addColorStop(0, "rgba(14,24,48,0)");
  fg.addColorStop(1, "rgba(14,24,48,0.35)");
  c.fillStyle = fg;
  c.fillRect(x0 - 6, 4, x1 - x0 + 12, WALL_FOOT);
  c.restore();
  // The snow cap: lumpy, overhanging the face.
  if (!onFloor || top < -10) {
    const cap = new Path2D();
    const rc = rng(921);
    cap.moveTo(x0 - 6, capY(x0 - 6) - 2);
    for (let x = x0 - 6; x <= x1 + 6; x += 4) cap.lineTo(x, capY(x));
    let px = x1 + 6;
    cap.lineTo(px, lipY(px) + 2);
    const lobes: P[] = [];
    for (let x = 2440; x >= -830; x -= 9 + rc() * 14) {
      const y = lipY(x) + 2 + rc() * 3;
      if (x > x1 + 30 || x < x0 - 30) continue;
      lobes.push([x, y]);
    }
    for (const [lx, ly] of lobes) {
      cap.quadraticCurveTo(
        (px + lx) / 2,
        Math.max(ly, lipY(lx) + 2) + 3,
        lx,
        ly,
      );
      px = lx;
    }
    cap.lineTo(x0 - 6, lipY(x0 - 6) + 2);
    cap.closePath();
    const cg = c.createLinearGradient(0, -46, 0, -26);
    cg.addColorStop(0, "#f2f6fa");
    cg.addColorStop(0.6, "#dbe4ee");
    cg.addColorStop(1, "#b2c2d6");
    c.fillStyle = cg;
    c.fill(cap);
    c.save();
    c.clip(cap);
    // Sun on the cap, varying along it.
    for (let x = Math.floor(x0 / 60) * 60; x < x1 + 60; x += 60) {
      const k = valueNoise(x / 60, 7, 923);
      blob(c, x, capY(x) + 4, 40, 6, [255, 250, 240], 0.25 + k * 0.25);
    }
    c.restore();
    c.strokeStyle = "rgba(255,255,255,0.8)";
    c.lineWidth = 1;
    c.beginPath();
    for (let x = x0 - 6; x <= x1 + 6; x += 4)
      x === x0 - 6 ? c.moveTo(x, capY(x) + 1) : c.lineTo(x, capY(x) + 1);
    c.stroke();
    // Icicles hanging from the cap's lip.
    const ri = rng(931);
    for (let x = -820 + ri() * 10; x < 2440; x += 5 + ri() * 16) {
      const len = 3 + ri() * ri() * 16,
        w = 0.9 + ri() * 1.3,
        keep = ri();
      if (x < x0 - 10 || x > x1 + 10 || keep < 0.3) continue;
      icicle(c, x, lipY(x) + 3.5, len, w);
    }
  }
  c.restore();
}

/** Snow drifted against the wall's foot, on the floor (and beside it). */
function footDrifts(c: Ctx, x0: number, x1: number) {
  const r = rng(941);
  for (let x = -820 + r() * 30; x < 2440; x += 26 + r() * 50) {
    const w = 18 + r() * 34,
      h = 4 + r() * 6,
      keep = r();
    if (x < x0 - 60 || x > x1 + 60 || keep < 0.2) continue;
    const y = footY(x) + 1;
    c.beginPath();
    c.moveTo(x - w, y + 4);
    c.quadraticCurveTo(x - w * 0.4, y - h * 1.1, x, y - h);
    c.quadraticCurveTo(x + w * 0.5, y - h * 0.8, x + w, y + 4);
    c.closePath();
    const g = c.createLinearGradient(0, y - h, 0, y + 4);
    g.addColorStop(0, "#e8eef5");
    g.addColorStop(1, "rgba(200,212,228,0)");
    c.fillStyle = g;
    c.fill();
  }
}

// ── the far valley ──

const ridged = (x: number, s: number, seed: number) =>
  1 - Math.abs(2 * valueNoise(x / s, 0.5, seed) - 1);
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
const farRidge = skyline(
  (x) =>
    -178 -
    (Math.pow(ridged(x, 240, 601), 1.6) * 78 +
      ridged(x, 86, 603) * 14 +
      valueNoise(x / 17, 1, 605) * 4),
);
const midRidge = skyline(
  (x) =>
    -150 -
    (Math.pow(ridged(x, 170, 611), 1.7) * 48 +
      ridged(x, 60, 613) * 9 +
      valueNoise(x / 13, 1, 615) * 3),
);
const hillTop = skyline((x) => -128 - fbm(x / 130, 2, 621, 2) * 18);

const SKY: RGB[] = [
  hex("#6a92c0"),
  hex("#93b4d6"),
  hex("#c3d6e7"),
  hex("#f1e0d0"),
];
function skyColor(x: number, y: number): RGB {
  const v = clamp01((y - TOP) / (HORIZON - 10 - TOP));
  let col = ramp(SKY, Math.pow(v, 1.25));
  const g = Math.hypot((x + 120) / 520, (y - TOP + 40) / 220);
  col = mix(col, hex("#fff0da"), Math.pow(clamp01(1 - g), 2) * 0.55);
  return col;
}
const PEAK_LIT = hex("#f8eadf"),
  PEAK_SHADE = hex("#8e9fc8"),
  CRAG_LIT = hex("#7d8199"),
  CRAG_SHADE = hex("#424c69");
function mountain(
  x: number,
  y: number,
  ridge: (x: number) => number,
  far: boolean,
): RGB {
  const d = y - ridge(x);
  // Each face runs down and out from its peak: sample the skyline's slope
  // a little to the side, further the lower we are, so faces meet in
  // ridgelines that slant down from the peaks.
  const wob = valueNoise(x / 26, d / 16, far ? 627 : 629) - 0.5;
  const sx = x + wob * (6 + d * 0.9);
  const s = (ridge(sx + 4) - ridge(sx - 4)) / 8;
  const face = smooth(0.15, -0.25, s);
  const gully = valueNoise(x / 5 + d * 0.06 + wob * 3, d / 14, far ? 631 : 633);
  const rock = clamp01((gully - 0.6) * 3.2) * smooth(3, 22, d);
  let col = mix(PEAK_SHADE, PEAK_LIT, face);
  col = mix(col, mix(CRAG_SHADE, CRAG_LIT, face), rock * 0.8);
  // Ridges catch a line of light.
  col = mix(col, hex("#fff7ee"), smooth(2.2, 0, d) * 0.55);
  const haze = far ? 0.4 : 0.16;
  const low = smooth(12, far ? 74 : 54, d) * 0.5;
  return mix(col, skyColor(x, HORIZON), haze + low * (1 - haze));
}
function hillColor(x: number, y: number, ht: number): RGB {
  // The forested hills: blue-green under a veil of mist, snow between the trees.
  const n = valueNoise(x / 5, y / 4, 651);
  const v = clamp01((y - ht) / 30);
  let col = mix(hex("#4c6a74"), hex("#33505a"), v);
  col = mix(col, hex("#dfe7ef"), clamp01((n - 0.66) * 3) * 0.6);
  return mix(col, MIST, 0.35 + (1 - v) * 0.2);
}
function farColor(x: number, y: number): RGB {
  // Each layer covers the ones behind it, its edge smoothed over a texel.
  const e = 1.4 * cell;
  const cov = (top: number) => clamp01((y - top) / (2 * e) + 0.5);
  const ht = hillTop(x),
    mr = midRidge(x),
    fr = farRidge(x);
  const ch = cov(ht);
  if (ch >= 1) return hillColor(x, y, ht);
  const cm = cov(mr),
    cf = cov(fr);
  let col: RGB;
  if (cm >= 1) col = mountain(x, y, midRidge, false);
  else {
    if (cf >= 1) col = mountain(x, y, farRidge, true);
    else {
      col = skyColor(x, y);
      // Thin morning clouds.
      const cl = fbm(x / 160, y / 26, 641, 3);
      col = mix(
        col,
        [255, 250, 246],
        clamp01((cl - 0.6) * 3) * 0.45 * smooth(TOP, HORIZON, y),
      );
      if (cf > 0) col = mix(col, mountain(x, y, farRidge, true), cf);
    }
    if (cm > 0) col = mix(col, mountain(x, y, midRidge, false), cm);
  }
  if (ch > 0) col = mix(col, hillColor(x, y, ht), ch);
  return col;
}

/** A cabin on the far hills, its chimney smoking. */
function cabin(c: Ctx, x: number, y: number, s: number) {
  c.fillStyle = "#5b4232";
  c.fillRect(x - 8 * s, y - 7 * s, 16 * s, 7 * s);
  c.fillStyle = "#ffcf7a";
  c.fillRect(x - 4 * s, y - 5 * s, 2.5 * s, 2.5 * s);
  glow(c, x - 2.8 * s, y - 3.8 * s, 5 * s, 4 * s, WARM, 0.5);
  c.fillStyle = "#4a3428";
  c.fillRect(x + 3 * s, y - 13 * s, 2.4 * s, 5 * s);
  poly(c, [
    [x - 10 * s, y - 6.5 * s],
    [x, y - 13 * s],
    [x + 10 * s, y - 6.5 * s],
  ]);
  c.fillStyle = "#eef2f6";
  c.fill();
  c.fillStyle = "rgba(120,140,170,0.6)";
  c.fillRect(x - 10 * s, y - 6.8 * s, 20 * s, 0.8 * s);
  // Smoke curling up and drifting right.
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const px = x + 4 * s + t * 34 * s + Math.sin(t * 5) * 3 * s,
      py = y - 14 * s - t * 60 * s;
    blob(
      c,
      px,
      py,
      (3 + t * 9) * s,
      (2.5 + t * 7) * s,
      [236, 238, 244],
      0.5 * (1 - t * 0.8),
    );
  }
}

function far(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  const top = Math.max(ya, TOP - 4),
    bot = Math.min(yb, -94);
  if (bot <= top) return;
  c.save();
  c.beginPath();
  c.rect(x0, top, x1 - x0, bot - top);
  c.clip();
  texture(c, x0, top, x1 - x0, bot - top, 2 * cell, farColor);
  // Snowy pines topping the far hills.
  const r = rng(971);
  for (let x = -830; x < 2440; x += 3 + r() * 6) {
    const h = 6 + r() * 9,
      dy = r(),
      seed = Math.floor(r() * 1e9);
    if (sparse || x < x0 - 10 || x > x1 + 10) continue;
    pine(
      c,
      { x, y: hillTop(x) + 3 + dy * 6, h, w: h * 0.5, seed },
      0.5,
      MIST,
      0,
    );
  }
  if (!sparse) {
    for (const [cx, s] of [
      [1120, 0.9],
      [-460, 0.8],
      [2140, 0.8],
    ] as const)
      if (cx > x0 - 60 && cx < x1 + 60) cabin(c, cx, hillTop(cx) + 14, s);
  }
  // Mist in the valley over the forest.
  c.save();
  c.globalCompositeOperation = "screen";
  const mg = c.createLinearGradient(0, -140, 0, -96);
  mg.addColorStop(0, "rgba(200,214,232,0)");
  mg.addColorStop(0.6, "rgba(200,214,232,0.35)");
  mg.addColorStop(1, "rgba(200,214,232,0.1)");
  c.fillStyle = mg;
  c.fillRect(x0, -140, x1 - x0, 46);
  c.restore();
  c.restore();
}

/** The forest behind the bank: two rows of pines, the nearer in less haze. */
function forest(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  if (yb < -240 || ya > -90) return;
  const r = rng(981);
  for (const [step, y0, hMin, hMax, haze] of [
    [7, -116, 26, 44, 0.45],
    [10, -104, 40, 70, 0.22],
  ] as const) {
    const list: Pine[] = [];
    for (let x = -840; x < 2450; x += step * (0.6 + r() * 0.8)) {
      const h = hMin + r() * (hMax - hMin),
        dy = r() * 8,
        seed = Math.floor(r() * 1e9);
      if (x < x0 - 30 || x > x1 + 30) continue;
      if (sparse && step < 9) continue;
      list.push({
        x,
        y: Math.max(y0 + dy, bankBack(x) - 8 + dy * 0.5),
        h,
        w: h * 0.52,
        seed,
      });
    }
    list.sort((a, b) => a.y - b.y);
    for (const p of list) pine(c, p, haze, MIST, 0);
  }
  // Mist at the forest's foot.
  c.save();
  c.globalCompositeOperation = "screen";
  const g = c.createLinearGradient(0, -122, 0, -96);
  g.addColorStop(0, "rgba(210,222,238,0)");
  g.addColorStop(1, "rgba(210,222,238,0.32)");
  c.fillStyle = g;
  c.fillRect(x0, -122, x1 - x0, 30);
  c.restore();
}

/** The snow bank on top of the wall, from the forest's edge to the cap. */
function bankTop(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  const top = Math.max(ya, -116),
    bot = Math.min(yb, -26);
  if (bot <= top) return;
  c.save();
  c.beginPath();
  c.moveTo(x0 - 6, -116);
  for (let x = x0 - 6; x <= x1 + 6; x += 3) c.lineTo(x, bankBack(x));
  c.lineTo(x1 + 6, -20);
  c.lineTo(x0 - 6, -20);
  c.closePath();
  c.clip();
  texture(c, x0, top, x1 - x0, bot - top, 1.5 * cell, (x, y) => {
    const back = bankBack(x);
    const v = clamp01((y - back) / 70);
    const n = fbm(x / 60, y / 22, 991, 2);
    const lump = valueNoise(x / 12, y / 6, 993);
    let t = 0.66 + (n - 0.5) * 0.18 + (lump - 0.5) * 0.08 + v * 0.05;
    t -= smooth(back + 8, back, y) * 0.12;
    return ramp(SNOW, t);
  });
  c.restore();
}

/** Big snowy pines on the bank (in clusters, gaps between for the peaks). */
const BANK_PINES: Pine[] = (() => {
  const list: Pine[] = [];
  const r = rng(1001);
  const groups = [
    -720, -500, -260, -40, 210, 470, 690, 1010, 1260, 1520, 1720, 1980, 2240,
  ];
  for (const gx of groups) {
    const n = 1 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const h = 80 + r() * 70;
      list.push({
        x: gx + (i - (n - 1) / 2) * (30 + r() * 16) + (r() - 0.5) * 10,
        y: -60 - r() * 30,
        h: i === Math.floor(n / 2) ? h * 1.1 : h * 0.85,
        w: h * (0.46 + r() * 0.1),
        seed: Math.floor(r() * 1e9),
      });
    }
  }
  return list;
})();
const LAMPS = [120, 610, 1100, 1490];
const SNOWMAN = { x: 1190, y: -58 };

/** A lamp post with a lantern, still lit in the morning. */
function lamp(c: Ctx, x: number, y: number) {
  blob(c, x + 7, y + 1, 10, 2.5, [30, 46, 80], 0.45);
  c.fillStyle = "#3d2c20";
  c.fillRect(x - 1.6, y - 40, 3.2, 40);
  c.fillStyle = "rgba(210,170,120,0.4)";
  c.fillRect(x - 1.6, y - 40, 1, 40);
  c.strokeStyle = "#2e2118";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x, y - 38);
  c.lineTo(x + 11, y - 38);
  c.stroke();
  c.fillStyle = "#f2f6fa";
  c.fillRect(x - 2.4, y - 41.5, 14.5, 2);
  const lx = x + 10,
    ly = y - 30;
  glow(c, lx, ly, 40, 34, WARM, 0.3);
  c.strokeStyle = "#2a1e16";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(lx, y - 38);
  c.lineTo(lx, ly - 6);
  c.stroke();
  c.fillStyle = "#4a3422";
  c.fillRect(lx - 4, ly - 6.5, 8, 2);
  c.fillRect(lx - 4, ly + 4.5, 8, 2);
  c.fillStyle = "#f4f7fb";
  c.fillRect(lx - 4.2, ly - 8, 8.4, 1.8);
  const g = c.createRadialGradient(lx, ly, 0.5, lx, ly, 5);
  g.addColorStop(0, "#fff6d8");
  g.addColorStop(0.5, "#ffc66a");
  g.addColorStop(1, "#d07a2a");
  c.fillStyle = g;
  c.fillRect(lx - 3.5, ly - 4.5, 7, 9);
  c.fillStyle = "#3a2a1c";
  c.fillRect(lx - 3.8, ly - 4.5, 1, 9);
  c.fillRect(lx + 2.8, ly - 4.5, 1, 9);
  glow(c, lx, ly, 13, 11, [255, 210, 140], 0.55);
}

/** A cheerful snowman with a red scarf. */
function snowman(c: Ctx, x: number, y: number) {
  blob(c, x + 8, y + 1, 16, 3.5, [30, 46, 80], 0.45);
  const ball = (cy: number, rr: number) => {
    const g = c.createRadialGradient(
      x - rr * 0.4,
      cy - rr * 0.4,
      rr * 0.1,
      x,
      cy,
      rr,
    );
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.65, "#e2eaf3");
    g.addColorStop(1, "#a9b9cf");
    ellipse(c, x, cy, rr, rr * 0.95);
    c.fillStyle = g;
    c.fill();
  };
  ball(y - 9, 10);
  ball(y - 24, 7.5);
  ball(y - 36, 5.5);
  // Stick arms.
  c.strokeStyle = "#4b3424";
  c.lineWidth = 1.2;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x - 6, y - 26);
  c.lineTo(x - 16, y - 33);
  c.lineTo(x - 19, y - 32);
  c.moveTo(x - 14, y - 32);
  c.lineTo(x - 15, y - 36);
  c.moveTo(x + 6, y - 26);
  c.lineTo(x + 15, y - 30);
  c.stroke();
  // Scarf.
  c.fillStyle = "#d8463c";
  ellipse(c, x, y - 30.5, 6.4, 2);
  c.fill();
  c.fillRect(x + 1.5, y - 30.5, 3, 8);
  c.fillStyle = "rgba(255,255,255,0.35)";
  c.fillRect(x + 1.5, y - 26, 3, 1);
  // Face, buttons, hat.
  c.fillStyle = "#1e2028";
  for (const [ox, oy] of [
    [-2, -37.5],
    [2, -37.5],
    [0, -24],
    [0, -20],
    [0, -12],
  ])
    c.fillRect(x + ox - 0.7, y + oy - 0.7, 1.4, 1.4);
  poly(c, [
    [x, y - 36],
    [x + 6, y - 35],
    [x, y - 34.6],
  ]);
  c.fillStyle = "#ee8a2e";
  c.fill();
  c.fillStyle = "#2a2a34";
  c.fillRect(x - 5.5, y - 41.5, 11, 1.8);
  c.fillRect(x - 3.6, y - 48, 7.2, 6.8);
  c.fillStyle = "#d8463c";
  c.fillRect(x - 3.6, y - 43.4, 7.2, 1.2);
  c.fillStyle = "#f4f7fb";
  c.fillRect(x - 3.6, y - 48.6, 7.2, 1.2);
}

/** What stands on the bank: pines, lamps, the snowman, stones and shrubs. */
function bankItems(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  if (yb < -260 || ya > -20) return;
  const items: { y: number; draw: () => void }[] = [];
  for (const p of BANK_PINES)
    if (p.x + p.w > x0 && p.x - p.w < x1)
      items.push({
        y: p.y,
        draw: () => {
          blob(c, p.x + p.w * 0.3, p.y + 1, p.w * 0.7, 4, [30, 46, 80], 0.4);
          pine(c, p, sparse ? 0.1 : 0, MIST, sparse ? 0 : 1);
        },
      });
  for (const x of LAMPS)
    if (x + 40 > x0 && x - 40 < x1)
      items.push({ y: -48, draw: () => lamp(c, x, -48) });
  if (SNOWMAN.x + 30 > x0 && SNOWMAN.x - 30 < x1)
    items.push({ y: SNOWMAN.y, draw: () => snowman(c, SNOWMAN.x, SNOWMAN.y) });
  const r = rng(1011);
  for (let x = -830 + r() * 30; x < 2440; x += 22 + r() * 50) {
    const kind = r(),
      dy = r(),
      s = r(),
      seed = Math.floor(r() * 1e9);
    if (sparse || x < x0 - 30 || x > x1 + 30) continue;
    const y = bankBack(x) + 14 + dy * (capY(x) - bankBack(x) - 18);
    if (LAMPS.some((l) => Math.abs(l - x) < 22) || Math.abs(x - SNOWMAN.x) < 26)
      continue;
    const rr = rng(seed);
    if (kind < 0.35)
      items.push({ y, draw: () => snowRock(c, x, y, 4 + s * 6, rr, 0.75) });
    else if (kind < 0.6)
      items.push({ y, draw: () => tuft(c, rr, x, y, 6 + s * 5) });
    else if (kind < 0.75)
      items.push({ y, draw: () => twig(c, rr, x, y, 10 + s * 8) });
    else if (kind < 0.9)
      items.push({
        y,
        draw: () =>
          pine(c, { x, y, h: 16 + s * 14, w: 12 + s * 8, seed }, 0, MIST, 1),
      });
    else items.push({ y, draw: () => drift(c, x, y, 16 + s * 12, 4 + s * 2) });
  }
  items.sort((a, b) => a.y - b.y).forEach((it) => it.draw());
}

function backdrop(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  far(c, x0, x1, ya, yb);
  forest(c, x0, x1, ya, yb);
  bankTop(c, x0, x1, ya, yb);
  bankItems(c, x0, x1, ya, yb);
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
  backdrop(c, 0, W, TOP, -STANDS_H);
  c.restore();
}

// ── round the court: snowfield and forest ──

/** Pines round the court (world px): sparse near it, a forest further out. */
const AROUND_PINES: Pine[] = (() => {
  const list: Pine[] = [];
  const G = 46;
  const A = H + APRON_H;
  for (let j = 0; j * G < A + 800 + 60; j++)
    for (let i = 0; i * G < 3200; i++) {
      const x = -800 + (i + 0.15 + hash(i, j, 1101) * 0.7) * G,
        y = 40 + (j + 0.15 + hash(i, j, 1103) * 0.7) * G;
      const out = x < 0 ? -x : x > W ? x - W : 0;
      const below = Math.max(0, y - H);
      const d = Math.hypot(out, below);
      if (out === 0 && below === 0) continue;
      // Clear of the berm; beside the court and the apron, clear of their edges.
      if (d < 70) continue;
      const h = 50 + hash(i, j, 1107) * 60 + smooth(100, 500, d) * 40;
      const w = h * (0.48 + hash(i, j, 1109) * 0.1);
      if (out > 0 && out < w / 2 + 50 && y < A + 30) continue;
      if (out === 0 && y - h < H + 8) continue;
      // In groves, thicker away from the court.
      const grove = valueNoise(x / 210, y / 170, 1113);
      const p =
        (smooth(70, 480, d) * 0.75 + 0.1) * smooth(0.3, 0.62, grove) * 1.5;
      if (hash(i, j, 1105) > p) continue;
      list.push({ x, y, h, w, seed: Math.floor(hash(i, j, 1111) * 1e9) });
    }
  return list.sort((a, b) => a.y - b.y);
})();

/** Things lying in the snowfield round the court. */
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
  for (let i = 0; i < 520; i++) {
    const x = -800 + r() * 3200,
      y = 30 + r() * (A + 800),
      k = r(),
      s = r(),
      seed = Math.floor(r() * 1e9);
    if (x < x0 - 20 || x > x1 + 20 || y < y0 - 10 || y > y1 + 20) continue;
    const out = x < 0 ? -x : x > W ? x - W : 0;
    const below = Math.max(0, y - H);
    if (Math.hypot(out, below) < 58) continue;
    if (!inApron && x > -10 && x < W + 10 && y < A + 4) continue;
    const rr = rng(seed);
    if (k < 0.3) drift(c, x, y, 20 + s * 30, 5 + s * 5, 0.9);
    else if (k < 0.5) snowRock(c, x, y, 3 + s * 7, rr, 0.7);
    else if (k < 0.75) tuft(c, rr, x, y, 5 + s * 6);
    else if (k < 0.85) twig(c, rr, x, y, 10 + s * 10);
    else ripples(c, rr, x, y, 40 + s * 40);
  }
}

/** A wooden sled resting in the snow. */
function sled(c: Ctx, x: number, y: number) {
  blob(c, x + 6, y + 2, 26, 4, [30, 46, 80], 0.4);
  c.strokeStyle = "#7a3a2a";
  c.lineWidth = 1.6;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x - 20, y);
  c.lineTo(x + 16, y);
  c.quadraticCurveTo(x + 24, y, x + 22, y - 7);
  c.stroke();
  for (let i = 0; i < 5; i++) {
    const bx = x - 18 + i * 8;
    c.fillStyle = i % 2 ? "#a8683e" : "#b8774a";
    c.fillRect(bx, y - 7, 7, 4);
    c.fillStyle = "rgba(255,255,255,0.9)";
    c.fillRect(bx, y - 7.6, 7, 1.2);
  }
  c.strokeStyle = "#5a2a20";
  c.lineWidth = 1;
  c.beginPath();
  for (const bx of [-14, 0, 12]) {
    c.moveTo(x + bx, y - 3);
    c.lineTo(x + bx, y);
  }
  c.stroke();
}

/** A few posts of an old fence, with a slack rope between. */
function fence(c: Ctx, xs: readonly number[], y: number) {
  c.strokeStyle = "rgba(90,70,50,0.8)";
  c.lineWidth = 0.8;
  c.beginPath();
  for (let i = 1; i < xs.length; i++) {
    c.moveTo(xs[i - 1], y - 10);
    c.quadraticCurveTo((xs[i - 1] + xs[i]) / 2, y - 6, xs[i], y - 10);
  }
  c.stroke();
  for (const x of xs) {
    blob(c, x + 4, y + 1, 6, 1.6, [30, 46, 80], 0.4);
    c.fillStyle = "#5a4130";
    c.fillRect(x - 1.5, y - 13, 3, 13);
    c.fillStyle = "rgba(200,160,120,0.4)";
    c.fillRect(x - 1.5, y - 13, 1, 13);
    ellipse(c, x, y - 13.4, 2.4, 1.3);
    c.fillStyle = "#f2f6fa";
    c.fill();
    ellipse(c, x, y, 3.4, 1.2);
    c.fill();
  }
}

function apron(c: Ctx) {
  c.save();
  c.translate(0, -H);
  const y0 = H;
  snowField(c, -8, y0 - 6, W + 16, APRON_H + 12, 6);
  bermTexture(c, -8, y0 - 2, W + 16, 70, 2);
  grain(c, 0, y0, W, APRON_H, 0.7);
  bermDetails(c, 0, W, y0, y0 + APRON_H);
  fieldDetails(c, 0, W, y0, y0 + APRON_H + 140, true);
  sled(c, 1250, y0 + 66);
  fence(c, [300, 344, 390], y0 + 74);
  fence(c, [860, 905], y0 + 80);
  for (const p of AROUND_PINES)
    if (
      p.x + p.w > -10 &&
      p.x - p.w < W + 10 &&
      p.y - p.h < y0 + APRON_H &&
      p.y > y0 + APRON_H - 30
    )
      pine(c, p);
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
  // The snowfield everywhere below the wall (not under the floor and the apron).
  snowField(
    c,
    SR.x,
    -6,
    SR.w,
    bottom + 6,
    10,
    undefined,
    (x, y) => x > 12 && x < W - 12 && y < A - 12,
  );
  grain(c, SR.x, 0, SR.w, bottom, 0.6);
  // The valley behind, beside the court.
  const FAR = 540;
  for (const [a, b, sp] of [
    [SR.x, -FAR, true],
    [-FAR, 8, false],
    [W - 8, W + FAR, false],
    [W + FAR, SR.x + SR.w, true],
  ] as const) {
    c.save();
    c.beginPath();
    c.rect(a, SR.y, b - a, -SR.y + WALL_FOOT + 12);
    c.clip();
    cell = 3;
    sparse = sp;
    backdrop(c, a, b, SR.y, WALL_FOOT + 12);
    cell = 1;
    sparse = false;
    c.restore();
  }
  footDrifts(c, SR.x, -4);
  footDrifts(c, W + 4, SR.x + SR.w);
  // The berms beside and below the court.
  bermTexture(c, -70, WALL_FOOT - 8, 74, A + 70, 3);
  bermTexture(c, W - 4, WALL_FOOT - 8, 74, A + 70, 3);
  bermTexture(c, -8, A - 6, W + 16, 10, 3);
  bermDetails(c, SR.x, SR.x + SR.w, 0, bottom);
  fieldDetails(c, SR.x, SR.x + SR.w, 0, bottom, false);
  // The forest.
  for (const p of AROUND_PINES) {
    const d = dist(p.x, p.y);
    blob(c, p.x + p.w * 0.35, p.y + 1, p.w * 0.6, 4, [30, 46, 80], 0.35);
    pine(c, p, 0, MIST, d > 150 ? 0 : 1);
  }
  // The world darkens a little and cools away from the court.
  texture(c, SR.x, SR.y, SR.w, SR.h, 16, (x, y) => {
    const d = dist(x, y);
    return [36, 50, 82, Math.round(clamp01((d - 160) / 640) * 0.5 * 255)];
  });
  c.restore();
}

export const FROSTBITE_LAKE: CourtArt = {
  floor,
  block: (c, f, i) => block(c, f, i),
  stands,
  apron,
  beyond,
  surround,
};
