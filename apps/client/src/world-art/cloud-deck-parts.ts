/**
 * The Cloud Deck's painted pieces past the court: cumulus banks, the crescent
 * moon, floating islets with faceted undersides, the moored airship, sleeping
 * sheep clouds, lanterns, stars and sparkles. Each is drawn in world units,
 * lit from the upper left like the rest of the raid worlds.
 */
import { type Ctx, type RGB, rng, hex, mix, css, ellipse, glow } from "./brush";

export const TAU = Math.PI * 2;

/** A deterministic hash of up to three integers, 0..1. */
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

// ───────────────────────────── shapes ─────────────────────────────

/** A star of n points round (x, y), squashed to sy vertically. */
export function starPath(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  inner = 0.45,
  n = 5,
  rot = -Math.PI / 2,
  sy = 1,
) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n,
      d = i % 2 ? r * inner : r;
    const px = x + Math.cos(a) * d,
      py = y + Math.sin(a) * d * sy;
    if (i) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  c.closePath();
}
/** A four-point twinkle. */
export const sparkPath = (
  c: Ctx,
  x: number,
  y: number,
  r: number,
  thin = 0.22,
  sy = 1,
) => starPath(c, x, y, r, thin, 4, -Math.PI / 2, sy);

/**
 * A crescent: the disc of radius r at (x, y) less a disc of radius ri offset
 * by (dx, dy). `fill` is any fill style.
 */
export function crescent(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  dx: number,
  dy: number,
  ri: number,
  fill: string | CanvasGradient,
  sy = 1,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, sy);
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.clip();
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.moveTo(dx + ri, dy);
  c.arc(dx, dy, ri, 0, TAU);
  c.fillStyle = fill;
  c.fill("evenodd");
  c.restore();
}

/** A ring of jittered points round (x, y): an irregular blob outline. */
export function lumpy(
  r: () => number,
  x: number,
  y: number,
  rx: number,
  ry: number,
  n: number,
  jit: number,
): [number, number][] {
  const pts: [number, number][] = [];
  const a0 = r() * TAU;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * TAU,
      k = 1 + (r() - 0.5) * jit;
    pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]);
  }
  return pts;
}
/** A smooth closed curve through points (midpoint quadratics). */
export function smoothPath(c: Ctx, pts: [number, number][]) {
  const n = pts.length;
  c.beginPath();
  const m = (i: number) => {
    const a = pts[i % n],
      b = pts[(i + 1) % n];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  const s = m(n - 1);
  c.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) {
    const e = m(i);
    c.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]);
  }
  c.closePath();
}

// ───────────────────────────── clouds ─────────────────────────────

export type Tone = { shade: RGB; base: RGB; lit: RGB };
/** Cloud tones from the far, dim banks to the bright near ones. */
export const CLOUD_FAR: Tone = {
  shade: hex("#2c2361"),
  base: hex("#4a3d86"),
  lit: hex("#7666ad"),
};
export const CLOUD_MID: Tone = {
  shade: hex("#5a4a96"),
  base: hex("#8f7cc4"),
  lit: hex("#cbbbea"),
};
export const CLOUD_NEAR: Tone = {
  shade: hex("#7c69b3"),
  base: hex("#b9a8e0"),
  lit: hex("#f6eeff"),
};
export const toneMix = (a: Tone, b: Tone, t: number): Tone => ({
  shade: mix(a.shade, b.shade, t),
  base: mix(a.base, b.base, t),
  lit: mix(a.lit, b.lit, t),
});

type Puff = [number, number, number];
/** The puffs of one cumulus about w wide and h tall, its flat foot at cy. */
function puffsOf(
  r: () => number,
  cx: number,
  cy: number,
  w: number,
  h: number,
) {
  const P: Puff[] = [];
  const n = Math.max(3, Math.round(w / (h * 0.42)));
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const dome = Math.sin(Math.PI * (0.08 + t * 0.84));
    const rr = h * (0.24 + 0.36 * dome * (0.65 + r() * 0.5));
    P.push([
      cx - w / 2 + t * w + (r() - 0.5) * h * 0.3,
      cy - rr * 0.7 - dome * h * 0.18 + (r() - 0.5) * h * 0.1,
      rr,
    ]);
  }
  // A second, smaller row of puffs along the foot.
  const m = Math.max(2, Math.round(n * 0.7));
  for (let i = 0; i < m; i++) {
    const t = (i + 0.5) / m;
    const rr = h * (0.17 + r() * 0.12);
    P.push([cx - w * 0.48 + t * w * 0.96, cy - rr * 0.55, rr]);
  }
  // A crown puff or two on the bigger clouds.
  if (w > h * 1.6)
    for (let i = 0; i < 1 + ((r() * 2) | 0); i++) {
      const rr = h * (0.3 + r() * 0.16);
      P.push([cx + (r() - 0.5) * w * 0.45, cy - h * 0.55 - rr * 0.3, rr]);
    }
  return P;
}
/**
 * A cumulus: shade, body, lit tops and a thin rim of light on the upper left.
 * Each pass draws all its puffs, so puffs read as one soft mass with a shaded
 * crease between them.
 */
export function cumulus(
  c: Ctx,
  r: () => number,
  cx: number,
  cy: number,
  w: number,
  h: number,
  tone: Tone,
  alpha = 1,
) {
  const P = puffsOf(r, cx, cy, w, h);
  c.save();
  c.globalAlpha = alpha;
  // Underside shade and the creases on the lower right of each puff.
  c.fillStyle = css(tone.shade);
  c.beginPath();
  for (const [x, y, rr] of P) {
    c.moveTo(x + rr * 0.1 + rr, y + rr * 0.16);
    c.arc(x + rr * 0.1, y + rr * 0.16, rr, 0, TAU);
  }
  c.fill();
  // Body.
  c.fillStyle = css(tone.base);
  c.beginPath();
  for (const [x, y, rr] of P) {
    c.moveTo(x - rr * 0.03 + rr * 0.93, y - rr * 0.04);
    c.arc(x - rr * 0.03, y - rr * 0.04, rr * 0.93, 0, TAU);
  }
  c.fill();
  // Volume: the body darkens toward its foot.
  c.save();
  c.clip();
  const top = Math.min(...P.map(([, y, rr]) => y - rr));
  const vg = c.createLinearGradient(0, top, 0, cy + h * 0.1);
  vg.addColorStop(0, css(tone.base, 0));
  vg.addColorStop(0.55, css(tone.base, 0));
  vg.addColorStop(1, css(tone.shade, 0.55));
  c.fillStyle = vg;
  c.fillRect(cx - w, top, w * 2, cy - top + h * 0.2);
  c.restore();
  // Lit tops, soft and broad.
  for (const [x, y, rr] of P) {
    const lx = x - rr * 0.18,
      ly = y - rr * 0.24;
    const g = c.createRadialGradient(lx, ly, 0, lx, ly, rr * 0.95);
    g.addColorStop(0, css(tone.lit, 0.7));
    g.addColorStop(0.5, css(tone.lit, 0.32));
    g.addColorStop(1, css(tone.lit, 0));
    c.fillStyle = g;
    c.beginPath();
    c.arc(lx, ly, rr * 0.95, 0, TAU);
    c.fill();
  }
  // Rim light on the biggest, highest puffs only.
  const big = [...P]
    .sort((a, b) => b[2] - a[2])
    .slice(0, Math.max(1, Math.round(P.length / 4)));
  c.strokeStyle = css(mix(tone.lit, [255, 255, 255], 0.3), 0.3);
  c.lineWidth = Math.max(1, h * 0.02);
  c.lineCap = "round";
  for (const [x, y, rr] of big) {
    c.beginPath();
    c.arc(
      x - rr * 0.03,
      y - rr * 0.04,
      rr * 0.88,
      Math.PI * 1.12,
      Math.PI * 1.4,
    );
    c.stroke();
  }
  c.restore();
}

// ───────────────────────────── sky ─────────────────────────────

/** The crescent moon with its halo, craters and a soft glow. */
export function moon(c: Ctx, x: number, y: number, r: number) {
  glow(c, x, y, r * 4.2, r * 4.2, [150, 130, 230], 0.22);
  glow(c, x, y, r * 2.2, r * 2.2, [230, 210, 255], 0.22);
  glow(c, x, y, r * 1.35, r * 1.35, [255, 240, 220], 0.25);
  // The dark side, faintly seen.
  ellipse(c, x, y, r, r);
  c.fillStyle = "rgba(60,46,120,0.28)";
  c.fill();
  const g = c.createRadialGradient(x - r * 0.5, y - r * 0.5, r * 0.1, x, y, r);
  g.addColorStop(0, "#fffaf0");
  g.addColorStop(0.6, "#f7e7c6");
  g.addColorStop(1, "#d8c09a");
  crescent(c, x, y, r, r * 0.42, r * 0.34, r * 0.9, g);
  // Craters on the lit limb.
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.moveTo(x + r * 0.42 + r * 0.9, y + r * 0.34);
  c.arc(x + r * 0.42, y + r * 0.34, r * 0.9, 0, TAU);
  c.clip("evenodd");
  const rr = rng(611);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.75 + rr() * 0.9),
      d = r * (0.62 + rr() * 0.3),
      s = r * (0.05 + rr() * 0.08);
    ellipse(c, x + Math.cos(a) * d, y + Math.sin(a) * d, s, s * 0.85);
    c.fillStyle = "rgba(170,140,110,0.32)";
    c.fill();
    ellipse(
      c,
      x + Math.cos(a) * d + s * 0.25,
      y + Math.sin(a) * d + s * 0.25,
      s * 0.7,
      s * 0.6,
    );
    c.fillStyle = "rgba(255,250,235,0.35)";
    c.fill();
  }
  c.restore();
  // A thin bright limb.
  c.strokeStyle = "rgba(255,252,240,0.8)";
  c.lineWidth = r * 0.025;
  c.beginPath();
  c.arc(x, y, r * 0.985, Math.PI * 0.62, Math.PI * 1.85);
  c.stroke();
}

/** A field of stars: dots, a few with twinkles, avoiding nothing. */
export function stars(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  n: number,
  seed: number,
) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * w,
      y = y0 + r() * h;
    const b = r();
    const s = b < 0.85 ? 1.2 + r() * 1.4 : 2.4 + r() * 1.6;
    const warm = r() < 0.3;
    c.fillStyle = warm
      ? `rgba(255,236,200,${0.35 + r() * 0.55})`
      : `rgba(225,220,255,${0.35 + r() * 0.55})`;
    c.fillRect(x - s / 2, y - s / 2, s, s);
    if (b > 0.965) {
      glow(c, x, y, 14, 14, warm ? [255, 220, 170] : [200, 190, 255], 0.35);
      sparkPath(c, x, y, 9 + r() * 7, 0.12);
      c.fillStyle = "rgba(255,250,240,0.85)";
      c.fill();
    }
  }
}

/** A gold or lilac sparkle with its glow. */
export function sparkle(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  gold: boolean,
) {
  glow(
    c,
    x,
    y,
    s * 2.4,
    s * 2.4,
    gold ? [255, 214, 140] : [210, 190, 255],
    0.3,
  );
  sparkPath(c, x, y, s, 0.16);
  c.fillStyle = gold ? "rgba(255,236,180,0.95)" : "rgba(240,232,255,0.95)";
  c.fill();
  sparkPath(c, x, y, s * 0.45, 0.3);
  c.fillStyle = "rgba(255,255,250,0.95)";
  c.fill();
}

// ───────────────────────────── islets ─────────────────────────────

const STONE: RGB[] = [
  hex("#2b2050"),
  hex("#463673"),
  hex("#66539a"),
  hex("#8e7cc0"),
  hex("#b7a6dd"),
];
const stoneTone = (t: number): RGB => {
  const x = Math.max(0, Math.min(1, t)) * (STONE.length - 1);
  const i = Math.min(STONE.length - 2, Math.floor(x));
  return mix(STONE[i], STONE[i + 1], x - i);
};

export type IsletKind = "trees" | "shrine" | "lamp" | "arch" | "bare";
/**
 * A floating islet about s wide: an irregular top of lilac turf over a
 * faceted rock that tapers to a point, with crystal veins, hanging roots and
 * a wisp of cloud, carrying a few small trees, a shrine, a lamp or an arch.
 */
export function islet(
  c: Ctx,
  seed: number,
  x: number,
  y: number,
  s: number,
  kind: IsletKind,
) {
  const r = rng(seed);
  const rx = s / 2,
    ry = s * 0.2;
  // The top rim: an irregular loop.
  const n = 11;
  const rim: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.15;
    const k = 0.82 + r() * 0.3;
    rim.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]);
  }
  // Front rim (lower half), left to right, for the facets.
  const front = rim
    .filter(([, py]) => py >= y - ry * 0.15)
    .sort((a, b) => a[0] - b[0]);
  const left = rim.reduce((m, p) => (p[0] < m[0] ? p : m));
  const right = rim.reduce((m, p) => (p[0] > m[0] ? p : m));
  if (front[0] !== left) front.unshift(left);
  if (front[front.length - 1] !== right) front.push(right);
  const tip: [number, number] = [
    x + (r() - 0.4) * s * 0.18,
    y + s * (0.75 + r() * 0.35),
  ];
  // A middle ridge between rim and tip, jittered for facets.
  const mid = front.map(([px, py], i) => {
    const t = 0.42 + r() * 0.16;
    return [
      px + (tip[0] - px) * t + (r() - 0.5) * s * 0.12,
      py + (tip[1] - py) * t * (0.7 + r() * 0.45),
    ] as [number, number];
  });
  const shadeOf = (ax: number, bx: number, lower: boolean) => {
    const m = ((ax + bx) / 2 - x) / rx; // -1 left .. 1 right
    return 0.7 - m * 0.42 - (lower ? 0.2 : 0) + (r() - 0.5) * 0.16;
  };
  // Upper band of facets.
  for (let i = 0; i < front.length - 1; i++) {
    const a = front[i],
      b = front[i + 1],
      d = mid[i + 1],
      e = mid[i];
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.lineTo(d[0], d[1]);
    c.lineTo(e[0], e[1]);
    c.closePath();
    c.fillStyle = css(stoneTone(shadeOf(a[0], b[0], false)));
    c.fill();
    c.strokeStyle = css(stoneTone(shadeOf(a[0], b[0], false) + 0.12), 0.6);
    c.lineWidth = Math.max(0.8, s * 0.006);
    c.stroke();
  }
  // Lower facets to the tip (two per gap: a split adds a crease).
  for (let i = 0; i < mid.length - 1; i++) {
    const a = mid[i],
      b = mid[i + 1];
    const split: [number, number] = [
      (a[0] + b[0]) / 2 +
        (tip[0] - (a[0] + b[0]) / 2) * 0.45 +
        (r() - 0.5) * s * 0.05,
      (a[1] + b[1]) / 2 + (tip[1] - (a[1] + b[1]) / 2) * 0.45,
    ];
    for (const [p, q] of [
      [a, split],
      [split, b],
    ] as [number, number][][]) {
      c.beginPath();
      c.moveTo(p[0], p[1]);
      c.lineTo(q[0], q[1]);
      c.lineTo(tip[0], tip[1]);
      c.closePath();
      c.fillStyle = css(stoneTone(shadeOf(p[0], q[0], true)));
      c.fill();
    }
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.lineTo(tip[0], tip[1]);
    c.closePath();
    c.fillStyle = css(stoneTone(shadeOf(a[0], b[0], true)), 0.35);
    c.fill();
  }
  // Glinting crystal veins.
  c.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const p = mid[1 + ((r() * (mid.length - 2)) | 0)] ?? mid[0];
    c.beginPath();
    c.moveTo(p[0], p[1]);
    c.lineTo(
      p[0] + (tip[0] - p[0]) * 0.35 + (r() - 0.5) * s * 0.04,
      p[1] + (tip[1] - p[1]) * 0.35,
    );
    c.strokeStyle = "rgba(210,190,255,0.55)";
    c.lineWidth = Math.max(1, s * 0.012);
    c.stroke();
  }
  // A crystal cluster on one facet.
  const cp = mid[Math.floor(mid.length / 2)];
  for (let k = 0; k < 3; k++) {
    const bx = cp[0] + (k - 1) * s * 0.03,
      by = cp[1] + s * 0.02,
      hh = s * (0.07 + r() * 0.06);
    c.beginPath();
    c.moveTo(bx - s * 0.014, by);
    c.lineTo(bx + (k - 1) * s * 0.012, by + hh);
    c.lineTo(bx + s * 0.014, by);
    c.closePath();
    c.fillStyle = k === 1 ? "#d9c8ff" : "#a58ae0";
    c.fill();
  }
  glow(c, cp[0], cp[1] + s * 0.06, s * 0.12, s * 0.12, [190, 160, 255], 0.35);
  // Hanging roots.
  c.strokeStyle = "rgba(40,28,70,0.7)";
  for (let i = 0; i < 4; i++) {
    const p = mid[(r() * mid.length) | 0];
    const l = s * (0.12 + r() * 0.2);
    c.lineWidth = Math.max(0.8, s * 0.008);
    c.beginPath();
    c.moveTo(p[0], p[1]);
    c.quadraticCurveTo(
      p[0] + (r() - 0.5) * s * 0.1,
      p[1] + l * 0.6,
      p[0] + (r() - 0.5) * s * 0.06,
      p[1] + l,
    );
    c.stroke();
  }
  // Turf: a dark lip, then the lilac-green top, lit on the upper left.
  smoothPath(
    c,
    rim.map(([px, py]) => [px, py + ry * 0.18] as [number, number]),
  );
  c.fillStyle = "#3d3a6e";
  c.fill();
  smoothPath(c, rim);
  const tg = c.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  tg.addColorStop(0, "#b6d2c4");
  tg.addColorStop(0.5, "#89a9a6");
  tg.addColorStop(1, "#5d7488");
  c.fillStyle = tg;
  c.fill();
  // Tufts and flowers on the turf.
  for (let i = 0; i < Math.round(s / 8); i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()) * 0.85;
    const px = x + Math.cos(a) * rx * d,
      py = y + Math.sin(a) * ry * d;
    c.fillStyle = r() < 0.5 ? "rgba(225,240,225,0.5)" : "rgba(60,80,100,0.35)";
    c.fillRect(px, py, s * 0.012 + 1, s * 0.008 + 1);
    if (r() < 0.2) {
      c.fillStyle = r() < 0.5 ? "#f3e6ff" : "#ffe9b0";
      c.beginPath();
      c.arc(px, py, Math.max(1, s * 0.01), 0, TAU);
      c.fill();
    }
  }
  // What stands on it.
  const items: [number, number][] = [];
  if (kind === "trees" || kind === "lamp" || kind === "arch")
    for (let i = 0; i < (kind === "trees" ? 3 : 1); i++)
      items.push([x + (r() - 0.5) * rx * 1.1, y + (r() - 0.6) * ry * 0.9]);
  items.sort((a, b) => a[1] - b[1]);
  if (kind === "trees")
    for (const [px, py] of items) tree(c, r, px, py, s * (0.14 + r() * 0.06));
  if (kind === "shrine") shrine(c, x + rx * 0.05, y, s * 0.3);
  if (kind === "lamp") {
    tree(c, r, x - rx * 0.4, y - ry * 0.2, s * 0.13);
    lampPost(c, x + rx * 0.25, y + ry * 0.1, s * 0.32);
  }
  if (kind === "arch") moonGate(c, x, y, s * 0.42);
}

/** A small round-crowned tree, its canopy lit on the upper left. */
export function tree(c: Ctx, r: () => number, x: number, y: number, s: number) {
  ellipse(c, x + s * 0.3, y + s * 0.06, s * 0.55, s * 0.2);
  c.fillStyle = "rgba(20,14,50,0.3)";
  c.fill();
  c.fillStyle = "#4a3552";
  c.fillRect(x - s * 0.06, y - s * 0.7, s * 0.12, s * 0.7);
  const hue = r();
  const dark = hue < 0.5 ? "#6a5aa8" : "#4f8a8c";
  const mid = hue < 0.5 ? "#9b86d6" : "#78b2ae";
  const lit = hue < 0.5 ? "#d6c6f6" : "#bfe6d8";
  const cy = y - s * 1.05;
  for (const [dx, dy, rr, col] of [
    [0.12, 0.1, 0.62, dark],
    [-0.28, 0.05, 0.42, dark],
    [0.32, 0.02, 0.4, dark],
    [0, 0, 0.56, mid],
    [-0.24, -0.02, 0.36, mid],
    [0.26, -0.04, 0.34, mid],
    [-0.14, -0.22, 0.3, lit],
  ] as [number, number, number, string][]) {
    c.beginPath();
    c.arc(x + dx * s, cy + dy * s, rr * s, 0, TAU);
    c.fillStyle = col;
    c.fill();
  }
  // Tiny blossoms.
  for (let i = 0; i < 5; i++) {
    c.fillStyle = r() < 0.5 ? "#fff1fb" : "#ffe7a8";
    c.beginPath();
    c.arc(
      x + (r() - 0.5) * s,
      cy + (r() - 0.6) * s * 0.8,
      Math.max(0.8, s * 0.045),
      0,
      TAU,
    );
    c.fill();
  }
}

/** A tiny shrine: plinth, lavender walls, a gilded curved roof, a warm door. */
function shrine(c: Ctx, x: number, y: number, s: number) {
  const w = s * 0.7,
    h = s * 0.55;
  ellipse(c, x + s * 0.25, y + s * 0.05, s * 0.6, s * 0.18);
  c.fillStyle = "rgba(20,14,50,0.35)";
  c.fill();
  c.fillStyle = "#cbbce6";
  c.fillRect(x - w / 2, y - h, w, h);
  c.fillStyle = "#9d8cc8";
  c.fillRect(x + w * 0.1, y - h, w * 0.4, h);
  c.fillStyle = "#ffe2a0";
  c.beginPath();
  c.roundRect(x - w * 0.14, y - h * 0.7, w * 0.28, h * 0.7, [
    w * 0.14,
    w * 0.14,
    0,
    0,
  ]);
  c.fill();
  glow(c, x, y - h * 0.3, s * 0.6, s * 0.4, [255, 220, 150], 0.35);
  // Roof.
  c.beginPath();
  c.moveTo(x - w * 0.8, y - h + s * 0.04);
  c.quadraticCurveTo(x - w * 0.3, y - h - s * 0.06, x, y - h - s * 0.42);
  c.quadraticCurveTo(
    x + w * 0.3,
    y - h - s * 0.06,
    x + w * 0.8,
    y - h + s * 0.04,
  );
  c.closePath();
  const g = c.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, "#f7dc98");
  g.addColorStop(0.5, "#c99a4e");
  g.addColorStop(1, "#7d5a30");
  c.fillStyle = g;
  c.fill();
  c.beginPath();
  c.arc(x, y - h - s * 0.46, s * 0.05, 0, TAU);
  c.fillStyle = "#fff0c4";
  c.fill();
}

/** A slim lamp post with a glowing globe. */
function lampPost(c: Ctx, x: number, y: number, h: number) {
  c.strokeStyle = "#7a5a34";
  c.lineWidth = Math.max(1.2, h * 0.04);
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - h);
  c.quadraticCurveTo(x, y - h * 1.12, x + h * 0.14, y - h * 1.08);
  c.stroke();
  glow(c, x + h * 0.14, y - h * 0.98, h * 0.5, h * 0.5, [255, 215, 150], 0.45);
  c.beginPath();
  c.arc(x + h * 0.14, y - h * 0.98, h * 0.08, 0, TAU);
  c.fillStyle = "#fff0c8";
  c.fill();
}

/** A round moon-gate arch of pale marble with a gold keystone. */
export function moonGate(c: Ctx, x: number, y: number, s: number) {
  const R = s * 0.5,
    t = s * 0.12;
  ellipse(c, x + s * 0.3, y + s * 0.04, s * 0.6, s * 0.12);
  c.fillStyle = "rgba(20,14,50,0.3)";
  c.fill();
  c.beginPath();
  c.arc(x, y - R, R + t, Math.PI * 0.82, Math.PI * 2.18);
  c.lineTo(x + R * 0.82, y);
  c.arc(x, y - R, R, Math.PI * 2.18 - 0.02, Math.PI * 0.82 + 0.02, true);
  c.lineTo(x - (R + t) * 0.82, y);
  c.closePath();
  const g = c.createLinearGradient(x - R, y - 2 * R, x + R, y);
  g.addColorStop(0, "#f4eeff");
  g.addColorStop(1, "#9887c4");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(240,205,120,0.9)";
  c.lineWidth = Math.max(1, s * 0.02);
  c.beginPath();
  c.arc(x, y - R, R + t * 0.5, Math.PI * 0.9, Math.PI * 2.1);
  c.stroke();
  starPath(c, x, y - 2 * R - t * 0.5, t * 0.8, 0.45);
  c.fillStyle = "#ffe7a6";
  c.fill();
  // Through the gate, a faint light.
  glow(c, x, y - R, R * 0.8, R * 0.8, [230, 210, 255], 0.25);
}

// ───────────────────────────── airship ─────────────────────────────

/**
 * A small dream airship: a lavender-and-cream striped envelope in a nightcap
 * (with its pom), gold bands and fins, a plum gondola with warm windows, a
 * lantern and a propeller. s is the envelope's length.
 */
export function airship(c: Ctx, x: number, y: number, s: number, flip = false) {
  c.save();
  c.translate(x, y);
  if (flip) c.scale(-1, 1);
  const L = s / 2,
    R = s * 0.22;
  // Ropes to the gondola.
  c.strokeStyle = "rgba(60,40,70,0.8)";
  c.lineWidth = Math.max(0.8, s * 0.006);
  for (const k of [-0.45, -0.15, 0.15, 0.45]) {
    c.beginPath();
    c.moveTo(k * L, R * 0.8);
    c.lineTo(k * L * 0.55, R * 1.55);
    c.stroke();
  }
  // Gondola: a little boat.
  const gy = R * 1.55;
  c.beginPath();
  c.moveTo(-L * 0.42, gy);
  c.lineTo(L * 0.42, gy);
  c.quadraticCurveTo(L * 0.38, gy + R * 0.55, L * 0.18, gy + R * 0.55);
  c.lineTo(-L * 0.2, gy + R * 0.55);
  c.quadraticCurveTo(-L * 0.4, gy + R * 0.5, -L * 0.42, gy);
  c.closePath();
  const hg = c.createLinearGradient(0, gy, 0, gy + R * 0.55);
  hg.addColorStop(0, "#7a4f86");
  hg.addColorStop(1, "#3c2550");
  c.fillStyle = hg;
  c.fill();
  c.fillStyle = "#e7c27a";
  c.fillRect(-L * 0.42, gy - R * 0.06, L * 0.84, R * 0.09);
  for (let i = 0; i < 4; i++) {
    const wx = -L * 0.28 + i * L * 0.17;
    c.fillStyle = "#ffe6a8";
    c.beginPath();
    c.arc(wx, gy + R * 0.22, R * 0.07, 0, TAU);
    c.fill();
  }
  glow(c, 0, gy + R * 0.2, L * 0.5, R * 0.5, [255, 214, 150], 0.3);
  // A lantern hanging at the bow.
  c.strokeStyle = "rgba(60,40,70,0.8)";
  c.beginPath();
  c.moveTo(L * 0.42, gy);
  c.lineTo(L * 0.5, gy + R * 0.3);
  c.stroke();
  glow(c, L * 0.5, gy + R * 0.42, R * 0.6, R * 0.6, [255, 214, 150], 0.5);
  c.fillStyle = "#fff0c8";
  c.beginPath();
  c.arc(L * 0.5, gy + R * 0.42, R * 0.1, 0, TAU);
  c.fill();
  // Tail fins.
  for (const sgn of [-1, 1]) {
    c.beginPath();
    c.moveTo(-L * 0.72, sgn * R * 0.2);
    c.lineTo(-L * 1.08, sgn * R * 0.95);
    c.lineTo(-L * 1.02, sgn * R * 0.12);
    c.closePath();
    c.fillStyle = sgn < 0 ? "#f0d18e" : "#b58a48";
    c.fill();
  }
  // Envelope: striped, shaded as a cylinder.
  c.save();
  ellipse(c, 0, 0, L, R);
  c.clip();
  const stripes = 9;
  for (let i = 0; i < stripes; i++) {
    const x0 = -L + (i * 2 * L) / stripes;
    c.fillStyle = i % 2 ? "#efe6ff" : "#b7a3e6";
    c.fillRect(x0, -R, (2 * L) / stripes + 1, 2 * R);
  }
  const sh = c.createLinearGradient(0, -R, 0, R);
  sh.addColorStop(0, "rgba(255,255,255,0.45)");
  sh.addColorStop(0.35, "rgba(255,255,255,0)");
  sh.addColorStop(0.7, "rgba(40,20,80,0.25)");
  sh.addColorStop(1, "rgba(30,15,60,0.6)");
  c.fillStyle = sh;
  c.fillRect(-L, -R, 2 * L, 2 * R);
  // Gold bands.
  c.strokeStyle = "rgba(230,190,110,0.95)";
  c.lineWidth = Math.max(1, R * 0.08);
  for (const k of [-0.55, 0.55]) {
    c.beginPath();
    c.ellipse(k * L, 0, R * 0.16, R, 0, 0, TAU);
    c.stroke();
  }
  c.restore();
  // Nightcap over the nose, and its pom.
  c.beginPath();
  c.moveTo(L * 0.62, -R * 0.82);
  c.quadraticCurveTo(L * 1.2, -R * 1.4, L * 1.35, -R * 0.2);
  c.quadraticCurveTo(L * 1.05, -R * 0.4, L * 0.98, R * 0.25);
  c.quadraticCurveTo(L * 0.92, -R * 0.2, L * 0.62, -R * 0.82);
  c.closePath();
  c.fillStyle = "#6f5bb4";
  c.fill();
  c.beginPath();
  c.arc(L * 1.35, -R * 0.15, R * 0.17, 0, TAU);
  c.fillStyle = "#fff6e6";
  c.fill();
  // Propeller.
  c.fillStyle = "#c9a35a";
  ellipse(c, -L * 1.1, 0, R * 0.08, R * 0.5);
  c.fill();
  c.restore();
}

// ───────────────────────────── sheep ─────────────────────────────

/** A sheep-shaped cloud asleep: fleece puffs, a dusky face, closed eyes, Zs. */
export function sleepingSheep(
  c: Ctx,
  seed: number,
  x: number,
  y: number,
  s: number,
  tone: Tone,
  flip = false,
) {
  const r = rng(seed);
  c.save();
  c.translate(x, y);
  if (flip) c.scale(-1, 1);
  cumulus(c, r, 0, s * 0.3, s * 1.25, s * 0.75, tone);
  // Head.
  const hx = s * 0.62,
    hy = -s * 0.02;
  c.translate(hx, hy);
  c.scale(1.45, 1.45);
  c.translate(-hx, -hy);
  c.fillStyle = "#4a3c78";
  ellipse(c, hx - s * 0.12, hy - s * 0.08, s * 0.08, s * 0.05, -0.5);
  c.fill();
  ellipse(c, hx + s * 0.13, hy - s * 0.07, s * 0.08, s * 0.05, 0.5);
  c.fill();
  ellipse(c, hx, hy, s * 0.16, s * 0.13);
  const g = c.createRadialGradient(
    hx - s * 0.05,
    hy - s * 0.05,
    0,
    hx,
    hy,
    s * 0.17,
  );
  g.addColorStop(0, "#7562a6");
  g.addColorStop(1, "#3e3168");
  c.fillStyle = g;
  c.fill();
  // A tuft of fleece on the crown.
  for (const [dx, rr] of [
    [-0.07, 0.06],
    [0, 0.07],
    [0.07, 0.06],
  ]) {
    c.beginPath();
    c.arc(hx + dx * s, hy - s * 0.12, rr * s, 0, TAU);
    c.fillStyle = css(tone.lit);
    c.fill();
  }
  // Closed eyes and a blush.
  c.strokeStyle = "#f2e8ff";
  c.lineWidth = Math.max(1, s * 0.018);
  c.lineCap = "round";
  for (const dx of [-0.06, 0.06]) {
    c.beginPath();
    c.arc(
      hx + dx * s,
      hy - s * 0.005,
      s * 0.03,
      Math.PI * 0.15,
      Math.PI * 0.85,
    );
    c.stroke();
  }
  c.fillStyle = "rgba(255,190,230,0.45)";
  for (const dx of [-0.09, 0.09]) {
    ellipse(c, hx + dx * s, hy + s * 0.05, s * 0.03, s * 0.018);
    c.fill();
  }
  c.restore();
  // Zs drift up and away (never mirrored).
  c.strokeStyle = "rgba(240,232,255,0.8)";
  c.lineJoin = "round";
  const dir = flip ? -1 : 1;
  for (let i = 0; i < 3; i++) {
    const z = s * (0.07 + i * 0.035);
    const zx = x + dir * (s * 0.75 + i * s * 0.16),
      zy = y - s * (0.25 + i * 0.2);
    c.lineWidth = Math.max(1, z * 0.22);
    c.beginPath();
    c.moveTo(zx - z, zy - z);
    c.lineTo(zx + z, zy - z);
    c.lineTo(zx - z, zy + z);
    c.lineTo(zx + z, zy + z);
    c.stroke();
  }
}

// ───────────────────────────── lanterns ─────────────────────────────

/**
 * A little standing lantern whose foot is at (x, y): a gold cap and base and a
 * glowing glass of pale honey light. h is its height.
 */
export function lantern(c: Ctx, x: number, y: number, h: number) {
  const w = h * 0.5;
  glow(c, x, y - h * 0.5, h * 2.2, h * 1.8, [255, 214, 150], 0.28);
  glow(c, x, y - h * 0.5, h * 0.9, h * 0.9, [255, 230, 180], 0.4);
  c.fillStyle = "#8e6a38";
  c.fillRect(x - w * 0.55, y - h * 0.16, w * 1.1, h * 0.16);
  const gg = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gg.addColorStop(0, "#fff6d8");
  gg.addColorStop(0.6, "#ffdf98");
  gg.addColorStop(1, "#d9a85c");
  c.fillStyle = gg;
  c.beginPath();
  c.roundRect(x - w / 2, y - h * 0.78, w, h * 0.62, w * 0.2);
  c.fill();
  c.strokeStyle = "rgba(120,80,40,0.8)";
  c.lineWidth = Math.max(0.8, h * 0.04);
  c.beginPath();
  c.moveTo(x, y - h * 0.78);
  c.lineTo(x, y - h * 0.16);
  c.stroke();
  c.beginPath();
  c.moveTo(x - w * 0.7, y - h * 0.78);
  c.lineTo(x, y - h * 1.02);
  c.lineTo(x + w * 0.7, y - h * 0.78);
  c.closePath();
  const cg = c.createLinearGradient(x - w, 0, x + w, 0);
  cg.addColorStop(0, "#f8dc9a");
  cg.addColorStop(1, "#8a6332");
  c.fillStyle = cg;
  c.fill();
  c.beginPath();
  c.arc(x, y - h * 1.06, h * 0.06, 0, TAU);
  c.fillStyle = "#fff0c4";
  c.fill();
}
