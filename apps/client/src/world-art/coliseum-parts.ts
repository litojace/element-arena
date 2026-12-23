/**
 * Cragmuff's Coliseum: the pieces round the court (coliseum.ts lays them
 * out). Every piece stands on a ground spot (x, y) under the shared camera
 * and sun: a point z px up is drawn z px higher, ground circles squash by K,
 * light comes from the upper left and shadows fall toward the lower right.
 * Each solid piece has a `…Shadow(s, …)` drawer for one blurred shadowLayer.
 */
import {
  type Ctx,
  type RGB,
  K,
  SUN,
  hex,
  mix,
  css,
  ramp,
  clamp01,
  ellipse,
  poly,
  hull,
  boxShadow,
  drum,
} from "./brush";

export type Rand = () => number;
type Pt = [number, number];

// ───────────────────────────── palette ─────────────────────────────

export const P = {
  edge: hex("#3a2a1c"),
  stone: hex("#b49d7e"),
  stoneLight: hex("#dccaa8"),
  stoneDark: hex("#7a6650"),
  mortar: hex("#3a2a1a"),
  blue: hex("#2f4380"),
  blueLight: hex("#4d68b0"),
  blueDark: hex("#1c2850"),
  gold: hex("#e9c065"),
  goldDark: hex("#9a7330"),
  cream: hex("#eadcbf"),
  canvas: hex("#e2d2b0"),
  wood: hex("#9a6c42"),
  woodLight: hex("#c08e5a"),
  woodDark: hex("#4e3320"),
  iron: hex("#3a3634"),
  amber: hex("#ffb63d"),
  grassDry: [hex("#c9b46a"), hex("#a99a52"), hex("#8a8a46"), hex("#6c7a3c")],
  moss: ["#6f7f3a", "#86944a", "#5a6a30", "#9aa456"],
};
/** Muted cloth for the crowd, tents and cushions (no warning reds). */
export const CLOTH: RGB[] = [
  hex("#5a6f9a"),
  hex("#c9a05a"),
  hex("#7d8a52"),
  hex("#a8705a"),
  hex("#d9cba8"),
  hex("#6a5a7a"),
  hex("#4d68b0"),
  hex("#8c7a5a"),
];
export const FUR: RGB[] = [
  hex("#e8d8b8"),
  hex("#c9a27a"),
  hex("#8f6e52"),
  hex("#b8b0a0"),
  hex("#f0e6d0"),
  hex("#6e5a48"),
];

/** Shade a colour by a light factor (0 dark, 0.5 as is, 1 lit). */
export const lit = (c: RGB, t: number): RGB =>
  t < 0.5
    ? mix([24, 16, 10], c, 0.35 + t * 1.3)
    : mix(c, [255, 246, 226], (t - 0.5) * 0.9);

const LX = -0.78,
  LY = -0.62;

// ───────────────────────────── rocks ─────────────────────────────

export interface Rock {
  base: Pt[];
  mid: Pt[];
  peak: Pt;
  z: number;
  x: number;
  y: number;
  s: number;
  col: RGB;
  seed: number;
}
/** An irregular faceted rock: a jagged foot, a broken shoulder and an off-centre crown. */
export function makeRock(
  r: Rand,
  x: number,
  y: number,
  s: number,
  col: RGB,
  tall = 0.6,
): Rock {
  const n = 6 + ((r() * 4) | 0);
  const base: Pt[] = [],
    mid: Pt[] = [];
  const z = s * tall * (0.6 + r() * 0.7);
  const px = x + (r() - 0.6) * s * 0.5,
    py = y + (r() - 0.6) * s * 0.3 * K;
  const peak: Pt = [px, py - z];
  const a0 = r() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((i + (r() - 0.5) * 0.6) / n) * Math.PI * 2;
    const rad = s * (0.65 + r() * 0.5);
    const bx = x + Math.cos(a) * rad,
      by = y + Math.sin(a) * rad * K;
    base.push([bx, by]);
    const t = 0.35 + r() * 0.3,
      hz = z * (0.45 + r() * 0.35);
    mid.push([
      bx + (px - bx) * t + (r() - 0.5) * s * 0.3,
      by + (py - by) * t - hz,
    ]);
  }
  return { base, mid, peak, z, x, y, s, col, seed: (r() * 1e6) | 0 };
}
export function rockShadow(s: Ctx, k: Rock) {
  const pts: Pt[] = [...k.base];
  for (const [bx, by] of k.base)
    pts.push([bx + SUN.x * k.z * 1.2, by + SUN.y * k.z * 1.2]);
  pts.push([k.peak[0] + SUN.x * k.z * 2.4, k.peak[1] + k.z + SUN.y * k.z]);
  poly(s, hull(pts));
  s.fill();
}
function facetShade(pts: Pt[], up: number) {
  // Outward direction of the facet from its foot's mid normal, steepness by `up`.
  const [a, b] = pts;
  const nx = b[1] - a[1],
    ny = -(b[0] - a[0]);
  const l = Math.hypot(nx, ny) || 1;
  const d = ((nx / l) * LX + (ny / l) * LY) * (1 - up) + up * 0.55;
  return clamp01(0.44 + d * 0.62);
}
export function rock(c: Ctx, k: Rock) {
  const n = k.base.length;
  type F = { pts: Pt[]; t: number; y: number };
  const faces: F[] = [];
  // A broken crown: the shoulder ring pulled most of the way to the peak.
  let cs = k.seed + 7;
  const cr = () => (cs = (cs * 48271) % 2147483647) / 2147483647;
  const crown: Pt[] = k.mid.map(([mx, my]) => [
    mx + (k.peak[0] - mx) * (0.55 + cr() * 0.25),
    my + (k.peak[1] - my) * (0.55 + cr() * 0.25),
  ]);
  // Order the foot clockwise on screen so outward normals point out.
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const lower: Pt[] = [k.base[i], k.base[j], k.mid[j], k.mid[i]];
    const upper: Pt[] = [k.mid[i], k.mid[j], crown[j], crown[i]];
    faces.push({
      pts: lower,
      t: facetShade([k.base[i], k.base[j]], 0.15),
      y: (k.base[i][1] + k.base[j][1]) / 2,
    });
    faces.push({
      pts: upper,
      t: facetShade([k.mid[i], k.mid[j]], 0.55),
      y: (k.mid[i][1] + k.mid[j][1]) / 2 - 1000,
    });
  }
  // Silhouette first (fills gaps), then facets back to front.
  const sil = hull([...k.base, ...k.mid, ...crown]);
  poly(c, sil);
  c.fillStyle = css(lit(k.col, 0.3));
  c.fill();
  faces.sort((a, b) => a.y - b.y);
  // Lower facets go first, crown facets on top.
  for (const f of faces) {
    poly(c, f.pts);
    c.fillStyle = css(lit(k.col, f.t));
    c.fill();
    c.strokeStyle = css(lit(k.col, f.t * 0.9), 0.9);
    c.lineWidth = 0.6;
    c.stroke();
  }
  // The crown's rough top face, catching the most light.
  poly(c, crown);
  c.fillStyle = css(lit(k.col, 0.74));
  c.fill();
  c.strokeStyle = "rgba(255,244,220,0.35)";
  c.lineWidth = 0.8;
  c.stroke();
  // Lit ridges on the crown and a dark rim at the foot.
  c.lineWidth = 1.1;
  c.strokeStyle = "rgba(255,244,220,0.45)";
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const m = k.mid[i];
    if ((m[0] - k.peak[0]) * LX + (m[1] - k.peak[1]) * LY > 0) {
      c.moveTo(crown[i][0], crown[i][1]);
      c.lineTo(m[0], m[1]);
    }
  }
  c.stroke();
  poly(c, sil);
  c.strokeStyle = "rgba(40,26,14,0.55)";
  c.lineWidth = 1.2;
  c.stroke();
  // A crack and some lichen.
  let s = k.seed;
  const rr = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.strokeStyle = "rgba(40,26,14,0.4)";
  c.lineWidth = 0.8;
  c.beginPath();
  const m0 = k.mid[(rr() * n) | 0];
  c.moveTo(m0[0], m0[1]);
  c.lineTo(
    m0[0] + (k.base[0][0] - m0[0]) * 0.3 + (rr() - 0.5) * 6,
    m0[1] + k.s * 0.3,
  );
  c.stroke();
  for (let i = 0; i < 3 + k.s / 10; i++) {
    const f = k.mid[(rr() * n) | 0];
    ellipse(
      c,
      f[0] + (rr() - 0.5) * k.s * 0.4,
      f[1] + rr() * k.s * 0.3,
      1 + rr() * 2.4,
      0.8 + rr() * 1.5,
    );
    c.fillStyle =
      rr() < 0.5 ? "rgba(150,160,90,0.6)" : "rgba(214,196,120,0.55)";
    c.fill();
  }
}

// ───────────────────────────── small ground things ─────────────────────────────

export function tuft(c: Ctx, r: Rand, x: number, y: number, s: number) {
  c.lineCap = "round";
  const n = 4 + ((r() * 5) | 0);
  ellipse(c, x + 1.5, y + 1, s * 0.45, s * 0.2);
  c.fillStyle = "rgba(60,40,20,0.12)";
  c.fill();
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.8,
      l = s * (0.6 + r() * 0.7);
    const bx = x + (r() - 0.5) * s * 0.4;
    c.strokeStyle = css(ramp(P.grassDry, r()), 0.95);
    c.lineWidth = 0.9 + r() * 0.6;
    c.beginPath();
    c.moveTo(bx, y);
    c.quadraticCurveTo(
      bx + Math.cos(a) * l * 0.4,
      y + Math.sin(a) * l * 0.6,
      bx + Math.cos(a) * l,
      y + Math.sin(a) * l,
    );
    c.stroke();
  }
}
export function pebble(c: Ctx, r: Rand, x: number, y: number, s: number) {
  const col = mix(hex("#8a7660"), hex("#cdb898"), r());
  ellipse(c, x + s * 0.3, y + s * 0.3, s, s * 0.6);
  c.fillStyle = "rgba(40,26,14,0.3)";
  c.fill();
  ellipse(c, x, y, s, s * 0.68, r() * 0.6 - 0.3);
  c.fillStyle = css(col);
  c.fill();
  ellipse(c, x - s * 0.3, y - s * 0.25, s * 0.45, s * 0.28);
  c.fillStyle = "rgba(255,244,220,0.35)";
  c.fill();
}

// ───────────────────────────── columns ─────────────────────────────

/** A fluted column drum standing at (x, y): radius rad, h tall, broken top or capital. */
export function column(
  c: Ctx,
  r: Rand,
  x: number,
  y: number,
  rad: number,
  h: number,
  capital: boolean,
) {
  const ry = rad * K;
  // Plinth.
  const pw = rad * 2.6,
    ph = 10;
  c.fillStyle = css(lit(P.stone, 0.62));
  c.fillRect(x - pw / 2, y - ph - pw * K * 0.5, pw, pw * K * 0.5);
  c.fillStyle = css(lit(P.stone, 0.38));
  c.fillRect(x - pw / 2, y - ph, pw, ph);
  c.fillStyle = "rgba(40,26,14,0.5)";
  c.fillRect(x - pw / 2, y - 1.5, pw, 1.5);
  const y0 = y - ph - pw * K * 0.2;
  // Torus at the foot.
  drum(
    c,
    x,
    y0 - 5,
    y0,
    rad * 1.18,
    ry * 1.18,
    [css(lit(P.stone, 0.62)), css(lit(P.stone, 0.25))],
    css(lit(P.stone, 0.7)),
  );
  // The shaft, lit from the left, with flutes.
  const top = y0 - 5 - h;
  drum(
    c,
    x,
    top,
    y0 - 5,
    rad,
    ry,
    [css(lit(P.stone, 0.72)), css(lit(P.stone, 0.22))],
    css(lit(P.stone, 0.78)),
  );
  for (let i = 1; i < 8; i++) {
    const a = Math.PI - (i / 8) * Math.PI;
    const fx = x + Math.cos(a) * rad;
    c.strokeStyle = `rgba(50,34,20,${0.12 + 0.2 * (i / 8)})`;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(fx, top + 3);
    c.lineTo(fx, y0 - 5 + Math.sin(a) * ry - 1);
    c.stroke();
    if (i < 4) {
      c.strokeStyle = "rgba(255,244,222,0.25)";
      c.beginPath();
      c.moveTo(fx + 1.2, top + 3);
      c.lineTo(fx + 1.2, y0 - 6);
      c.stroke();
    }
  }
  // Weathering stains.
  for (let i = 0; i < 4; i++) {
    c.fillStyle = "rgba(70,50,30,0.12)";
    c.fillRect(
      x - rad + r() * rad * 1.6,
      top + r() * h,
      2 + r() * 3,
      6 + r() * 14,
    );
  }
  if (capital) {
    drum(
      c,
      x,
      top - 6,
      top,
      rad * 1.15,
      ry * 1.15,
      [css(lit(P.stone, 0.68)), css(lit(P.stone, 0.3))],
      css(lit(P.stone, 0.75)),
    );
    const aw = rad * 2.9,
      ad = aw * K * 0.6;
    c.fillStyle = css(lit(P.stone, 0.4));
    c.fillRect(x - aw / 2, top - 16, aw, 10);
    c.fillStyle = css(lit(P.stone, 0.74));
    c.fillRect(x - aw / 2, top - 16 - ad, aw, ad);
    c.strokeStyle = "rgba(40,26,14,0.45)";
    c.lineWidth = 1;
    c.strokeRect(x - aw / 2, top - 16 - ad, aw, ad + 10);
  } else {
    // A broken, jagged top: its rough face and the bite out of it.
    const pts: Pt[] = [];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const bite = Math.sin(a) < 0 ? r() * 9 : r() * 3;
      pts.push([x + Math.cos(a) * rad, top + Math.sin(a) * ry - bite]);
    }
    poly(c, pts);
    c.fillStyle = css(lit(P.stone, 0.66));
    c.fill();
    c.strokeStyle = "rgba(60,40,24,0.5)";
    c.lineWidth = 0.9;
    c.stroke();
    for (let i = 0; i < 5; i++) {
      ellipse(
        c,
        x + (r() - 0.5) * rad,
        top + (r() - 0.6) * ry,
        1.5 + r() * 2,
        1 + r(),
      );
      c.fillStyle = "rgba(90,66,40,0.35)";
      c.fill();
    }
  }
  // Moss at the foot.
  for (let i = 0; i < 6; i++) {
    ellipse(
      c,
      x - pw / 2 + r() * pw,
      y - 1 - r() * 3,
      2 + r() * 3,
      1.2 + r() * 1.5,
    );
    c.fillStyle = P.moss[i % 4];
    c.fill();
  }
}
export function columnShadow(
  s: Ctx,
  x: number,
  y: number,
  rad: number,
  h: number,
) {
  const z = h + 20;
  s.lineCap = "round";
  s.lineWidth = rad * 2;
  s.beginPath();
  s.moveTo(x, y - 4);
  s.lineTo(x + SUN.x * z, y - 4 + SUN.y * z);
  s.stroke();
  ellipse(s, x + 4, y, rad * 1.5, rad * K * 1.2);
  s.fill();
}

/** A column toppled on its side: drums along angle ang, with the fluted end showing. */
export function fallenColumn(
  c: Ctx,
  r: Rand,
  x: number,
  y: number,
  len: number,
  rad: number,
  ang: number,
) {
  const dx = Math.cos(ang),
    dy = Math.sin(ang) * K;
  const nDrums = Math.max(2, Math.round(len / (rad * 2.2)));
  const step = len / nDrums;
  const nx = -dy,
    ny = dx;
  const nl = Math.hypot(nx, ny);
  for (let d = 0; d < nDrums; d++) {
    const gap = r() * 4 + 2;
    const a0 = d * step + gap / 2,
      a1 = (d + 1) * step - gap / 2;
    const off = (r() - 0.5) * 4;
    const sx = x + dx * a0 + (nx / nl) * off,
      sy = y + dy * a0 + (ny / nl) * off - rad;
    const ex = x + dx * a1 + (nx / nl) * off,
      ey = y + dy * a1 + (ny / nl) * off - rad;
    // Body: a thick lit stroke with flute streaks.
    c.lineCap = "butt";
    for (let k = 0; k < 6; k++) {
      const t = k / 5;
      c.strokeStyle = css(lit(P.stone, 0.75 - t * 0.5));
      c.lineWidth = rad * 2 * (1 - t * 0.82);
      c.beginPath();
      c.moveTo(sx, sy + rad * t * 0.55);
      c.lineTo(ex, ey + rad * t * 0.55);
      c.stroke();
    }
    c.strokeStyle = "rgba(60,40,24,0.25)";
    c.lineWidth = 0.8;
    for (let k = -2; k <= 2; k++) {
      c.beginPath();
      c.moveTo(sx, sy + k * rad * 0.35);
      c.lineTo(ex, ey + k * rad * 0.35);
      c.stroke();
    }
    // The end face of the last drum.
    if (d === nDrums - 1) {
      ellipse(c, ex, ey, rad * 0.45, rad, 0);
      c.fillStyle = css(lit(P.stone, 0.6));
      c.fill();
      c.strokeStyle = "rgba(60,40,24,0.4)";
      c.stroke();
    }
  }
  for (let i = 0; i < 5; i++) {
    const t = r();
    ellipse(
      c,
      x + dx * len * t,
      y + dy * len * t - rad * 0.2,
      2 + r() * 3,
      1.2 + r(),
    );
    c.fillStyle = P.moss[i % 4];
    c.fill();
  }
}
export function fallenShadow(
  s: Ctx,
  x: number,
  y: number,
  len: number,
  rad: number,
  ang: number,
) {
  const dx = Math.cos(ang),
    dy = Math.sin(ang) * K;
  s.lineCap = "round";
  s.lineWidth = rad * 2.1;
  s.beginPath();
  s.moveTo(x + rad * 0.5, y + 1);
  s.lineTo(x + dx * len + rad * 0.5, y + dy * len + 1);
  s.stroke();
}

// ───────────────────────────── tents ─────────────────────────────

export interface Tent {
  x: number;
  y: number;
  L: number;
  D: number;
  Z: number;
  stripe: RGB;
  round: boolean;
}
export function tentShadow(s: Ctx, t: Tent) {
  if (t.round) {
    const R = t.L / 2;
    ellipse(s, t.x + 3, t.y + 2, R, R * K);
    s.fill();
    poly(
      s,
      hull([
        [t.x - R * 0.8, t.y],
        [t.x + R * 0.8, t.y + 2],
        [t.x + SUN.x * t.Z * 1.4, t.y + SUN.y * t.Z * 1.4],
      ]),
    );
    s.fill();
    return;
  }
  const foot: Pt[] = [
    [t.x - t.L / 2, t.y - t.D / 2],
    [t.x + t.L / 2, t.y - t.D / 2],
    [t.x + t.L / 2, t.y + t.D / 2],
    [t.x - t.L / 2, t.y + t.D / 2],
  ];
  const ridge: Pt[] = [
    [t.x - t.L / 2 + SUN.x * t.Z * 1.4, t.y + SUN.y * t.Z],
    [t.x + t.L / 2 + SUN.x * t.Z * 1.4, t.y + SUN.y * t.Z],
  ];
  poly(s, hull([...foot, ...ridge]));
  s.fill();
}
/** A striped canvas tent: a ridge tent or a round pavilion with a pennant on its pole. */
export function tent(c: Ctx, r: Rand, t: Tent) {
  const base = P.canvas;
  if (t.round) {
    const R = t.L / 2,
      ap: Pt = [t.x, t.y - t.Z];
    // Cone from the apex to the front half of the foot ellipse.
    const N = 16;
    for (let i = 0; i < N; i++) {
      const a0 = Math.PI * (i / N),
        a1 = Math.PI * ((i + 1) / N);
      const p0: Pt = [t.x + Math.cos(a0) * R, t.y + Math.sin(a0) * R * K];
      const p1: Pt = [t.x + Math.cos(a1) * R, t.y + Math.sin(a1) * R * K];
      // a=0 is the right side (shade), a=PI the left (lit).
      const shade = 0.25 + 0.5 * ((a0 + a1) / 2 / Math.PI);
      const col = i % 2 ? t.stripe : base;
      poly(c, [ap, p0, p1]);
      c.fillStyle = css(lit(col, shade));
      c.fill();
    }
    // Scalloped valance.
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * ((i + 0.5) / 12);
      const vx = t.x + Math.cos(a) * R * 0.98,
        vy = t.y + Math.sin(a) * R * K - 7;
      ellipse(c, vx, vy + 3, R * 0.14, 4);
      c.fillStyle = css(
        lit(i % 2 ? P.gold : t.stripe, 0.3 + 0.4 * (a / Math.PI)),
      );
      c.fill();
    }
    // Door: a dark parted flap at the front.
    poly(c, [
      [t.x - 6, t.y + R * K - 2],
      [t.x, t.y + R * K - t.Z * 0.45],
      [t.x + 7, t.y + R * K - 2],
    ]);
    c.fillStyle = "rgba(40,26,16,0.85)";
    c.fill();
    // Pole and pennant.
    c.strokeStyle = css(P.woodDark);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(ap[0], ap[1]);
    c.lineTo(ap[0], ap[1] - 16);
    c.stroke();
    poly(c, [
      [ap[0], ap[1] - 16],
      [ap[0] + 14, ap[1] - 12],
      [ap[0], ap[1] - 9],
    ]);
    c.fillStyle = css(r() < 0.5 ? P.blueLight : P.gold);
    c.fill();
    return;
  }
  const x0 = t.x - t.L / 2,
    x1 = t.x + t.L / 2,
    yb = t.y - t.D / 2,
    yf = t.y + t.D / 2,
    yr = t.y - t.Z;
  // Back plane (toward the sun) if the ridge stands below the back edge on screen.
  if (yr > yb) {
    poly(c, [
      [x0, yb],
      [x1, yb],
      [x1, yr],
      [x0, yr],
    ]);
    c.fillStyle = css(lit(base, 0.78));
    c.fill();
  }
  // Front plane: stripes across, shaded away from the sun.
  const n = Math.max(3, Math.round(t.L / 14));
  for (let i = 0; i < n; i++) {
    const a = x0 + (t.L * i) / n,
      b = x0 + (t.L * (i + 1)) / n;
    poly(c, [
      [a, yr],
      [b, yr],
      [b, yf],
      [a, yf],
    ]);
    const g = c.createLinearGradient(0, yr, 0, yf);
    const col = i % 2 ? t.stripe : base;
    g.addColorStop(0, css(lit(col, 0.6)));
    g.addColorStop(1, css(lit(col, 0.3)));
    c.fillStyle = g;
    c.fill();
  }
  // Sag between the ridge and the hem.
  c.strokeStyle = "rgba(40,26,16,0.18)";
  c.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const yy = yr + ((yf - yr) * i) / 4;
    c.beginPath();
    c.moveTo(x0, yy);
    c.quadraticCurveTo(t.x, yy + 3, x1, yy);
    c.stroke();
  }
  // Hem and ridge.
  c.fillStyle = css(lit(P.gold, 0.4));
  c.fillRect(x0, yf - 3, t.L, 3);
  c.strokeStyle = css(lit(base, 0.95));
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(x0, yr);
  c.lineTo(x1, yr);
  c.stroke();
  // The door at the left end, tied back.
  poly(c, [
    [x0 + 4, yf - 1],
    [x0 + 4, yr + 4],
    [x0 + t.L * 0.22, yf - 1],
  ]);
  c.fillStyle = "rgba(40,26,16,0.85)";
  c.fill();
  // Poles and guy ropes to pegs.
  for (const px of [x0, x1]) {
    c.strokeStyle = css(P.woodDark);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(px, yr);
    c.lineTo(px, yr - 10);
    c.stroke();
    c.strokeStyle = "rgba(80,60,40,0.55)";
    c.lineWidth = 0.8;
    const dir = px === x0 ? -1 : 1;
    c.beginPath();
    c.moveTo(px, yr - 6);
    c.lineTo(px + dir * 26, yf + 4);
    c.moveTo(px, yr - 6);
    c.lineTo(px + dir * 22, yb - 4);
    c.stroke();
    c.fillStyle = css(P.woodDark);
    c.fillRect(px + dir * 26 - 1, yf + 3, 2, 3);
    c.fillRect(px + dir * 22 - 1, yb - 5, 2, 3);
  }
  poly(c, [
    [x1, yr - 10],
    [x1 + 13, yr - 7],
    [x1, yr - 4],
  ]);
  c.fillStyle = css(P.blueLight);
  c.fill();
}

// ───────────────────────────── crates, barrels, gear ─────────────────────────────

/** A box on the ground: footprint (x, y, w, d), h tall; top and front faces. */
export function box(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  col: RGB,
) {
  c.fillStyle = css(lit(col, 0.68));
  c.fillRect(x, y - h, w, d);
  c.fillStyle = css(lit(col, 0.36));
  c.fillRect(x, y + d - h, w, h);
  c.strokeStyle = "rgba(30,18,10,0.55)";
  c.lineWidth = 1;
  c.strokeRect(x + 0.5, y - h + 0.5, w - 1, d + h - 1);
  c.beginPath();
  c.moveTo(x, y + d - h);
  c.lineTo(x + w, y + d - h);
  c.stroke();
}
export function crate(c: Ctx, r: Rand, x: number, y: number, s: number) {
  const h = s * 0.8;
  box(c, x, y, s, s * K, h, mix(P.wood, P.woodLight, r()));
  c.strokeStyle = "rgba(40,24,12,0.45)";
  c.lineWidth = 0.8;
  c.beginPath();
  for (let i = 1; i < 3; i++) {
    const yy = y + s * K - h + (h * i) / 3;
    c.moveTo(x + 1, yy);
    c.lineTo(x + s - 1, yy);
    const xx = x + (s * i) / 3;
    c.moveTo(xx, y - h + 1);
    c.lineTo(xx, y + s * K - h - 1);
  }
  // A cross brace on the front.
  c.moveTo(x + 2, y + s * K - 2);
  c.lineTo(x + s - 2, y + s * K - h + 2);
  c.stroke();
}
export function barrel(c: Ctx, r: Rand, x: number, y: number, rad: number) {
  const h = rad * 2.2;
  drum(
    c,
    x,
    y - h,
    y,
    rad,
    rad * K,
    [css(lit(P.wood, 0.66)), css(lit(P.wood, 0.25))],
    css(lit(P.woodLight, 0.55)),
  );
  c.strokeStyle = css(P.iron, 0.85);
  c.lineWidth = 1.6;
  for (const f of [0.2, 0.8]) {
    c.beginPath();
    c.ellipse(x, y - h * f, rad, rad * K, 0, 0, Math.PI);
    c.stroke();
  }
  ellipse(c, x, y - h, rad * 0.8, rad * K * 0.8);
  c.strokeStyle = "rgba(40,24,12,0.4)";
  c.lineWidth = 0.8;
  c.stroke();
  if (r() < 0.4) {
    // Full of water: a dull sheen on top.
    ellipse(c, x, y - h, rad * 0.72, rad * K * 0.7);
    c.fillStyle = "rgba(90,110,120,0.65)";
    c.fill();
  }
}
export function sack(c: Ctx, r: Rand, x: number, y: number, s: number) {
  ellipse(c, x, y - s * 0.4, s * 0.6, s * 0.55);
  const g = c.createLinearGradient(x - s, y - s, x + s, y);
  g.addColorStop(0, css(lit(hex("#cbb48a"), 0.7)));
  g.addColorStop(1, css(lit(hex("#cbb48a"), 0.3)));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(60,40,20,0.5)";
  c.lineWidth = 0.8;
  c.stroke();
  c.beginPath();
  c.moveTo(x - s * 0.15, y - s * 0.9);
  c.lineTo(x + s * 0.15, y - s * 0.85);
  c.stroke();
  void r;
}
/** A round shield: blue with a gold boss and rim, a ram's-horn mark. */
export function shield(c: Ctx, x: number, y: number, rad: number, tilt = 0.85) {
  ellipse(c, x, y, rad, rad * tilt);
  const g = c.createLinearGradient(x - rad, y - rad, x + rad, y + rad);
  g.addColorStop(0, css(P.blueLight));
  g.addColorStop(1, css(P.blueDark));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = css(P.gold);
  c.lineWidth = 1.6;
  c.stroke();
  ellipse(c, x, y, rad * 0.28, rad * 0.28 * tilt);
  c.fillStyle = css(P.gold);
  c.fill();
}
/** A weapon rack: two posts, a rail, spears and shields leaning on it. */
export function weaponRack(c: Ctx, r: Rand, x: number, y: number, w: number) {
  const h = 34;
  for (const px of [x, x + w]) {
    c.fillStyle = css(lit(P.wood, 0.35));
    c.fillRect(px - 2, y - h, 4, h);
    c.fillStyle = css(lit(P.wood, 0.7));
    c.fillRect(px - 2, y - h, 1.5, h);
  }
  c.fillStyle = css(lit(P.wood, 0.55));
  c.fillRect(x - 3, y - h + 4, w + 6, 4);
  c.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const sx = x + 6 + (i * (w - 12)) / 4;
    c.strokeStyle = css(lit(P.wood, 0.45));
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(sx - 4, y);
    c.lineTo(sx + 3, y - h - 14);
    c.stroke();
    poly(c, [
      [sx + 3, y - h - 22],
      [sx + 5, y - h - 13],
      [sx + 1, y - h - 14],
    ]);
    c.fillStyle = "#b8b4aa";
    c.fill();
  }
  const ns = 1 + ((r() * 2) | 0);
  for (let i = 0; i < ns; i++)
    shield(c, x + w * (0.3 + i * 0.4), y - 12, 9, 0.95);
}
export function rackShadow(s: Ctx, x: number, y: number, w: number) {
  poly(s, [
    [x, y - 2],
    [x + w, y - 2],
    [x + w + SUN.x * 40, y + SUN.y * 40 + 2],
    [x + SUN.x * 40, y + SUN.y * 40 + 2],
  ]);
  s.fill();
}
/** A training dummy: a post, a straw-stuffed sack body, a crossbar. */
export function dummy(c: Ctx, r: Rand, x: number, y: number) {
  c.fillStyle = css(lit(P.wood, 0.4));
  c.fillRect(x - 2, y - 46, 4, 46);
  c.fillStyle = css(lit(P.wood, 0.55));
  c.fillRect(x - 16, y - 38, 32, 4);
  ellipse(c, x, y - 30, 9, 12);
  const g = c.createLinearGradient(x - 9, y - 40, x + 9, y - 20);
  g.addColorStop(0, "#e6cf8e");
  g.addColorStop(1, "#9c8048");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(90,64,30,0.6)";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x - 9, y - 30);
  c.lineTo(x + 9, y - 30);
  c.moveTo(x - 8, y - 24);
  c.lineTo(x + 8, y - 24);
  c.stroke();
  ellipse(c, x, y - 48, 6, 6);
  c.fillStyle = "#cdb47a";
  c.fill();
  c.lineCap = "round";
  c.strokeStyle = "rgba(210,190,120,0.9)";
  c.lineWidth = 0.8;
  for (let i = 0; i < 6; i++) {
    const a = r() * 6.28;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * 8, y - 30 + Math.sin(a) * 10);
    c.lineTo(x + Math.cos(a) * 12, y - 30 + Math.sin(a) * 13);
    c.stroke();
  }
}
/** A hand cart: a plank bed on two spoked wheels, shafts on the ground. */
export function cart(c: Ctx, r: Rand, x: number, y: number) {
  const w = 56,
    d = 28,
    h = 16;
  // Far wheel peeks out behind.
  ellipse(c, x + w * 0.5, y - 2 - 10, 11, 11);
  c.fillStyle = css(lit(P.woodDark, 0.35));
  c.fill();
  box(c, x, y - d, w, d, h + 8, P.wood);
  c.strokeStyle = "rgba(40,24,12,0.4)";
  c.lineWidth = 0.8;
  for (let i = 1; i < 4; i++) {
    c.beginPath();
    c.moveTo(x + (w * i) / 4, y - d - h - 8);
    c.lineTo(x + (w * i) / 4, y - h - 8);
    c.stroke();
  }
  // Load: sacks and a barrel.
  sack(c, r, x + 14, y - d - h + 2, 12);
  sack(c, r, x + 28, y - d - h + 6, 11);
  // Near wheel.
  const wx = x + w * 0.5,
    wy = y - 11;
  ellipse(c, wx, wy, 12, 12);
  c.strokeStyle = css(lit(P.woodDark, 0.5));
  c.lineWidth = 3;
  c.stroke();
  c.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    c.beginPath();
    c.moveTo(wx, wy);
    c.lineTo(wx + Math.cos(a) * 11, wy + Math.sin(a) * 11);
    c.stroke();
  }
  // Shafts.
  c.strokeStyle = css(lit(P.wood, 0.45));
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(x + w, y - h);
  c.lineTo(x + w + 34, y - 1);
  c.moveTo(x + w, y - d * 0.4 - h);
  c.lineTo(x + w + 34, y - d * 0.4 - 1);
  c.stroke();
}
export function cartShadow(s: Ctx, x: number, y: number) {
  s.fillRect(x + 6, y - 26, 64, 28);
}
/** A clay amphora or urn, lit from the left. */
export function urn(c: Ctx, x: number, y: number, s: number, col: RGB) {
  const g = c.createLinearGradient(x - s, 0, x + s, 0);
  g.addColorStop(0, css(lit(col, 0.72)));
  g.addColorStop(0.4, css(lit(col, 0.55)));
  g.addColorStop(1, css(lit(col, 0.2)));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - s * 0.35, y - s * 2.1);
  c.quadraticCurveTo(x - s * 1.25, y - s * 1.5, x - s * 0.5, y - s * 0.15);
  c.lineTo(x + s * 0.5, y - s * 0.15);
  c.quadraticCurveTo(x + s * 1.25, y - s * 1.5, x + s * 0.35, y - s * 2.1);
  c.closePath();
  c.fill();
  ellipse(c, x, y - s * 2.15, s * 0.42, s * 0.18);
  c.fillStyle = css(lit(col, 0.2));
  c.fill();
  c.strokeStyle = css(P.goldDark, 0.6);
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x - s * 0.82, y - s * 1.3);
  c.lineTo(x + s * 0.82, y - s * 1.3);
  c.stroke();
}
/** A brazier: a bronze bowl on a stone drum, coals and a low flame. */
export function brazier(c: Ctx, x: number, y: number, s = 1) {
  drum(
    c,
    x,
    y - 12 * s,
    y,
    9 * s,
    9 * s * K,
    [css(lit(P.stone, 0.62)), css(lit(P.stone, 0.25))],
    css(lit(P.stone, 0.7)),
  );
  // Bowl.
  c.beginPath();
  c.ellipse(x, y - 14 * s, 15 * s, 15 * s * K, 0, 0, Math.PI);
  c.lineTo(x - 15 * s, y - 14 * s);
  c.fillStyle = css(lit(hex("#8a6338"), 0.35));
  c.fill();
  ellipse(c, x, y - 16 * s, 15 * s, 15 * s * K);
  c.fillStyle = css(lit(hex("#a07c55"), 0.62));
  c.fill();
  ellipse(c, x, y - 16 * s, 12 * s, 12 * s * K);
  c.fillStyle = "#3a1e10";
  c.fill();
  // Coals and flame.
  ellipse(c, x, y - 16 * s, 9 * s, 9 * s * K);
  const coal = c.createRadialGradient(x, y - 16 * s, 0, x, y - 16 * s, 9 * s);
  coal.addColorStop(0, "#ffd77a");
  coal.addColorStop(0.6, "#e07a2a");
  coal.addColorStop(1, "#6a2a10");
  c.fillStyle = coal;
  c.fill();
  flame(c, x, y - 16 * s, 8 * s, 18 * s);
}
export function flame(c: Ctx, x: number, y: number, w: number, h: number) {
  const g = c.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, "rgba(255,210,110,0)");
  g.addColorStop(0.3, "rgba(255,196,90,0.85)");
  g.addColorStop(1, "rgba(255,246,200,0.95)");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - w, y);
  c.quadraticCurveTo(x - w * 0.9, y - h * 0.5, x - w * 0.1, y - h);
  c.quadraticCurveTo(x + w * 0.2, y - h * 0.6, x + w * 0.35, y - h * 0.75);
  c.quadraticCurveTo(x + w, y - h * 0.4, x + w, y);
  c.closePath();
  c.fill();
}
/** A torch on a post. */
export function torch(c: Ctx, x: number, y: number, h = 30) {
  c.fillStyle = css(lit(P.wood, 0.35));
  c.fillRect(x - 1.8, y - h, 3.6, h);
  c.fillStyle = css(lit(P.wood, 0.7));
  c.fillRect(x - 1.8, y - h, 1.2, h);
  c.fillStyle = css(P.iron);
  c.fillRect(x - 3.5, y - h - 4, 7, 5);
  flame(c, x, y - h - 3, 4.5, 14);
}

/** Amber crystals breaking out of a rubble mound. */
export function crystals(c: Ctx, r: Rand, x: number, y: number, s: number) {
  const n = 7 + ((r() * 5) | 0);
  type Sh = { a: number; len: number; wid: number; bx: number; by: number };
  const shards: Sh[] = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.3;
    shards.push({
      a,
      len: s * (0.4 + r() * 1.0) * (1 - Math.abs(a + Math.PI / 2) * 0.35),
      wid: s * (0.08 + r() * 0.07),
      bx: x + (r() - 0.5) * s * 1.1,
      by: y + (r() - 0.5) * s * 0.4,
    });
  }
  shards.sort((p, q) => p.by - q.by);
  // The mound they break out of.
  ellipse(c, x, y + s * 0.05, s * 0.7, s * 0.3);
  c.fillStyle = css(lit(hex("#9a8670"), 0.42));
  c.fill();
  ellipse(c, x - s * 0.15, y - s * 0.04, s * 0.45, s * 0.18);
  c.fillStyle = css(lit(hex("#9a8670"), 0.6));
  c.fill();
  for (const sh of shards) {
    const tx = sh.bx + Math.cos(sh.a) * sh.len,
      ty = sh.by + Math.sin(sh.a) * sh.len;
    const px = -Math.sin(sh.a) * sh.wid,
      py = Math.cos(sh.a) * sh.wid;
    const mx = sh.bx + Math.cos(sh.a) * sh.len * 0.72,
      my = sh.by + Math.sin(sh.a) * sh.len * 0.72;
    // Lit half and shaded half of the prism, split along its spine.
    poly(c, [
      [sh.bx - px, sh.by - py],
      [mx - px, my - py],
      [tx, ty],
      [mx, my],
      [sh.bx, sh.by],
    ]);
    c.fillStyle = "#ffd88a";
    c.fill();
    poly(c, [
      [sh.bx, sh.by],
      [mx, my],
      [tx, ty],
      [mx + px, my + py],
      [sh.bx + px, sh.by + py],
    ]);
    c.fillStyle = "#d07a1c";
    c.fill();
    c.strokeStyle = "rgba(255,248,220,0.85)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(sh.bx, sh.by);
    c.lineTo(mx, my);
    c.lineTo(tx, ty);
    c.stroke();
    poly(c, [
      [sh.bx - px, sh.by - py],
      [mx - px, my - py],
      [tx, ty],
      [mx + px, my + py],
      [sh.bx + px, sh.by + py],
    ]);
    c.strokeStyle = "rgba(110,52,8,0.7)";
    c.lineWidth = 0.8;
    c.stroke();
  }
}

// ───────────────────────────── banners & cloth ─────────────────────────────

/** A ram's-horn mark (Cragmuff's crest) in gold, centred at (x, y). */
export function ramMark(c: Ctx, x: number, y: number, s: number, col: string) {
  c.strokeStyle = col;
  c.lineWidth = s * 0.22;
  c.lineCap = "round";
  for (const d of [-1, 1]) {
    c.beginPath();
    c.arc(
      x + d * s * 0.42,
      y,
      s * 0.38,
      d < 0 ? -0.2 : Math.PI + 0.2,
      d < 0 ? Math.PI * 1.25 : -Math.PI * 0.25,
      d > 0,
    );
    c.stroke();
  }
  poly(c, [
    [x, y - s * 0.3],
    [x + s * 0.2, y + s * 0.1],
    [x, y + s * 0.5],
    [x - s * 0.2, y + s * 0.1],
  ]);
  c.fillStyle = col;
  c.fill();
}
/** A tall hanging banner seen face on: top at (x, y), w wide, h long, swallow-tailed. */
export function hangingBanner(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const pts: Pt[] = [
    [x - w / 2, y],
    [x + w / 2, y],
    [x + w / 2, y + h],
    [x, y + h - w * 0.4],
    [x - w / 2, y + h],
  ];
  poly(c, pts);
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, css(P.blueLight));
  g.addColorStop(0.3, css(P.blue));
  g.addColorStop(0.55, css(P.blueLight));
  g.addColorStop(1, css(P.blueDark));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = css(P.gold, 0.95);
  c.lineWidth = 1.6;
  c.stroke();
  c.fillStyle = css(P.gold, 0.9);
  c.fillRect(x - w / 2 + 2, y + 4, w - 4, 2);
  ramMark(c, x, y + h * 0.42, w * 0.42, css(P.gold));
  // The rod.
  c.fillStyle = css(P.woodDark);
  c.fillRect(x - w / 2 - 3, y - 2.5, w + 6, 3.5);
  c.fillStyle = css(P.gold);
  ellipse(c, x - w / 2 - 3, y - 1, 2.2, 2.2);
  c.fill();
  ellipse(c, x + w / 2 + 3, y - 1, 2.2, 2.2);
  c.fill();
}
/** A string of pennants hung between two points, sagging. */
export function pennants(
  c: Ctx,
  r: Rand,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  sag: number,
) {
  const n = Math.max(3, Math.round(Math.hypot(bx - ax, by - ay) / 16));
  const at = (t: number): Pt => [
    ax + (bx - ax) * t,
    ay + (by - ay) * t + Math.sin(t * Math.PI) * sag,
  ];
  c.strokeStyle = "rgba(60,40,24,0.7)";
  c.lineWidth = 0.8;
  c.beginPath();
  for (let i = 0; i <= 20; i++) {
    const [x, y] = at(i / 20);
    i ? c.lineTo(x, y) : c.moveTo(x, y);
  }
  c.stroke();
  const cols = [P.blueLight, P.gold, P.cream, P.blue];
  for (let i = 0; i < n; i++) {
    const t0 = (i + 0.15) / n,
      t1 = (i + 0.85) / n;
    const p0 = at(t0),
      p1 = at(t1);
    const tip: Pt = [
      (p0[0] + p1[0]) / 2 + (r() - 0.5) * 2,
      (p0[1] + p1[1]) / 2 + 9,
    ];
    poly(c, [p0, p1, tip]);
    c.fillStyle = css(lit(cols[i % cols.length], 0.55));
    c.fill();
  }
}

/** One seated spectator: a cloak and a round furry head, maybe ears. */
export function fan(c: Ctx, r: Rand, x: number, y: number, back: boolean) {
  const cloth = CLOTH[(r() * CLOTH.length) | 0],
    fur = FUR[(r() * FUR.length) | 0];
  ellipse(c, x, y - 4, 6, 5);
  c.fillStyle = css(lit(cloth, back ? 0.4 : 0.55));
  c.fill();
  ellipse(c, x - 1.5, y - 5.5, 3, 2.4);
  c.fillStyle = css(lit(cloth, 0.75), 0.6);
  c.fill();
  const hy = y - 11;
  const ears = r();
  if (ears < 0.5) {
    c.fillStyle = css(lit(fur, 0.4));
    for (const d of [-1, 1]) {
      poly(c, [
        [x + d * 2, hy - 2],
        [x + d * 4.5, hy - 7],
        [x + d * 4.6, hy - 1],
      ]);
      c.fill();
    }
  } else if (ears < 0.7) {
    // Round ears.
    c.fillStyle = css(lit(fur, 0.45));
    ellipse(c, x - 3.4, hy - 3.2, 1.9, 1.9);
    c.fill();
    ellipse(c, x + 3.4, hy - 3.2, 1.9, 1.9);
    c.fill();
  }
  ellipse(c, x, hy, 4.2, 3.8);
  c.fillStyle = css(lit(fur, back ? 0.42 : 0.6));
  c.fill();
  if (!back) {
    ellipse(c, x - 1.2, hy - 1.2, 1.6, 1.2);
    c.fillStyle = "rgba(255,248,232,0.35)";
    c.fill();
  }
  // Now and then a waved little flag.
  if (r() < 0.08) {
    c.strokeStyle = css(P.woodDark);
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(x + 4, y - 6);
    c.lineTo(x + 6, y - 18);
    c.stroke();
    poly(c, [
      [x + 6, y - 18],
      [x + 13, y - 16],
      [x + 6, y - 13],
    ]);
    c.fillStyle = css(r() < 0.6 ? P.blueLight : P.gold);
    c.fill();
  }
}

// ───────────────────────────── yard pieces ─────────────────────────────

/** A bronze ram on a stone plinth (Cragmuff, cast for the gate). */
export function ramStatue(c: Ctx, x: number, y: number, face: number) {
  const pw = 40,
    pd = 24,
    ph = 26;
  box(c, x - pw / 2, y - pd, pw, pd, ph, P.stone);
  c.fillStyle = "rgba(255,240,215,0.4)";
  c.fillRect(x - pw / 2, y - ph - pd, pw, 1.5);
  ramMark(c, x, y - ph / 2, 7, "rgba(90,66,40,0.55)");
  const by = y - pd / 2 - ph; // standing on the plinth's top
  const bronze = hex("#7d7a5c");
  // Legs.
  c.fillStyle = css(lit(bronze, 0.3));
  for (const dx of [-11, -5, 6, 11])
    c.fillRect(x + dx * face - 1.5, by - 10, 3, 10);
  // Body: a woolly mass, lit from the upper left.
  ellipse(c, x, by - 15, 16, 10);
  const g = c.createRadialGradient(x - 6, by - 21, 2, x, by - 15, 18);
  g.addColorStop(0, css(lit(bronze, 0.85)));
  g.addColorStop(0.6, css(lit(bronze, 0.5)));
  g.addColorStop(1, css(lit(bronze, 0.22)));
  c.fillStyle = g;
  c.fill();
  for (let i = 0; i < 6; i++) {
    ellipse(c, x - 10 + i * 4, by - 19 + (i % 2) * 4, 3.5, 3);
    c.fillStyle = css(lit(bronze, 0.62), 0.6);
    c.fill();
  }
  // Head and horns.
  const hx = x + face * 15,
    hy = by - 20;
  ellipse(c, hx, hy, 6, 5);
  c.fillStyle = css(lit(bronze, 0.55));
  c.fill();
  c.strokeStyle = css(P.gold);
  c.lineWidth = 2.6;
  c.lineCap = "round";
  c.beginPath();
  c.arc(hx - face * 1, hy - 3, 5, Math.PI * 1.1, Math.PI * 2.4);
  c.stroke();
  c.strokeStyle = "rgba(255,240,200,0.6)";
  c.lineWidth = 1;
  c.beginPath();
  c.arc(hx - face * 1, hy - 3, 5, Math.PI * 1.2, Math.PI * 1.7);
  c.stroke();
}
export function statueShadow(s: Ctx, x: number, y: number) {
  boxShadow(s, { x: x - 20, y: y - 24, w: 40, h: 24 }, 60);
}

/** A straw bale, bound twice. */
export function hayBale(c: Ctx, r: Rand, x: number, y: number) {
  const w = 30,
    d = 16,
    h = 14;
  box(c, x, y - d, w, d, h, hex("#cdb06a"));
  c.strokeStyle = "rgba(120,90,40,0.5)";
  c.lineWidth = 0.7;
  for (let i = 0; i < 14; i++) {
    const sx = x + r() * w,
      sy = y - d - h + r() * (d + h);
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(sx + 3 + r() * 4, sy + (r() - 0.5) * 2);
    c.stroke();
  }
  c.strokeStyle = "rgba(90,60,30,0.7)";
  c.lineWidth = 1.2;
  for (const f of [0.3, 0.7]) {
    c.beginPath();
    c.moveTo(x + w * f, y - d - h);
    c.lineTo(x + w * f, y);
    c.stroke();
  }
}
/** A stone water trough. */
export function trough(c: Ctx, x: number, y: number) {
  const w = 46,
    d = 18,
    h = 12;
  box(c, x, y - d, w, d, h, P.stone);
  c.fillStyle = "rgba(70,96,104,0.85)";
  c.fillRect(x + 3, y - d - h + 3, w - 6, d - 6);
  c.fillStyle = "rgba(220,236,230,0.35)";
  c.fillRect(x + 5, y - d - h + 4, w * 0.4, 1.5);
}
/** A round stone well with a wooden frame and bucket. */
export function well(c: Ctx, x: number, y: number) {
  drum(
    c,
    x,
    y - 16,
    y,
    18,
    18 * K,
    [css(lit(P.stone, 0.66)), css(lit(P.stone, 0.26))],
    css(lit(P.stone, 0.72)),
  );
  ellipse(c, x, y - 16, 13, 13 * K);
  c.fillStyle = "#1e2422";
  c.fill();
  c.fillStyle = css(lit(P.wood, 0.4));
  c.fillRect(x - 17, y - 48, 3, 34);
  c.fillRect(x + 14, y - 48, 3, 34);
  c.fillStyle = css(lit(P.wood, 0.6));
  c.fillRect(x - 19, y - 50, 38, 4);
  c.strokeStyle = "rgba(60,40,24,0.8)";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(x, y - 46);
  c.lineTo(x, y - 30);
  c.stroke();
  barrelTop(c, x, y - 30);
}
function barrelTop(c: Ctx, x: number, y: number) {
  c.fillStyle = css(lit(P.wood, 0.5));
  c.fillRect(x - 4, y, 8, 7);
  c.fillStyle = css(P.iron);
  c.fillRect(x - 4, y + 1, 8, 1);
}
/** A market stall: a counter under a striped awning on four poles. */
export function stall(c: Ctx, r: Rand, x: number, y: number, stripe: RGB) {
  const w = 64,
    d = 30,
    z = 40;
  // Counter.
  box(c, x, y - 12, w, 12, 18, P.wood);
  // Goods on the counter.
  for (let i = 0; i < 6; i++) {
    const gx = x + 6 + i * 9;
    ellipse(c, gx, y - 30, 3.5, 2.6);
    c.fillStyle = css(lit(i % 2 ? hex("#c99a50") : hex("#8a9a52"), 0.6));
    c.fill();
  }
  for (const px of [x + 1, x + w - 2]) {
    c.fillStyle = css(lit(P.wood, 0.35));
    c.fillRect(px, y - z - d * 0.5, 2.4, z + d * 0.5);
  }
  // The awning, tipped toward us.
  const n = 6,
    sw = w / n;
  for (let i = 0; i < n; i++) {
    poly(c, [
      [x - 4 + i * (sw + 8 / n), y - z - d],
      [x - 4 + (i + 1) * (sw + 8 / n), y - z - d],
      [x - 6 + (i + 1) * (sw + 12 / n), y - z],
      [x - 6 + i * (sw + 12 / n), y - z],
    ]);
    c.fillStyle = css(
      lit(i % 2 ? stripe : P.canvas, 0.55 + (r() - 0.5) * 0.05),
    );
    c.fill();
  }
  for (let i = 0; i < 7; i++) {
    ellipse(c, x - 6 + (i + 0.5) * ((w + 12) / 7), y - z + 2, (w + 12) / 14, 3);
    c.fillStyle = css(lit(stripe, 0.4));
    c.fill();
  }
}
export function stallShadow(s: Ctx, x: number, y: number) {
  poly(s, [
    [x - 4, y - 30],
    [x + 70, y - 30],
    [x + 70 + SUN.x * 40, y + SUN.y * 40],
    [x - 4 + SUN.x * 40, y + SUN.y * 40],
  ]);
  s.fill();
}
/** A post-and-rail fence along a polyline. */
export function fence(c: Ctx, pts: Pt[], r: Rand) {
  const posts: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i],
      [bx, by] = pts[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 34));
    for (let k = 0; k < n; k++)
      posts.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  posts.push(pts[pts.length - 1]);
  c.strokeStyle = css(lit(P.wood, 0.5));
  c.lineWidth = 2;
  for (const h of [9, 17]) {
    c.beginPath();
    posts.forEach(([x, y], i) => (i ? c.lineTo(x, y - h) : c.moveTo(x, y - h)));
    c.stroke();
  }
  for (const [x, y] of posts) {
    c.fillStyle = css(lit(P.wood, 0.35));
    c.fillRect(x - 1.8, y - 21 - r() * 2, 3.6, 21);
    c.fillStyle = css(lit(P.wood, 0.7));
    c.fillRect(x - 1.8, y - 21, 1.2, 21);
  }
}

// ───────────────────────────── plain: trees, old walls, relics ─────────────────────────────

const OLIVE = [
  hex("#4f5a34"),
  hex("#66733f"),
  hex("#7f8b52"),
  hex("#9ca66a"),
  hex("#b7bd86"),
];
/** A gnarled olive tree: a twisted trunk and a silvery-green crown of clumps. */
export function tree(c: Ctx, r: Rand, x: number, y: number, s: number) {
  const z = s * 1.25;
  // Trunk: two or three twisted stems.
  c.lineCap = "round";
  for (let k = 0; k < 3; k++) {
    const ox = (k - 1) * s * 0.08;
    const mx = x + ox + (r() - 0.5) * s * 0.3;
    c.strokeStyle = css(lit(hex("#6a5440"), 0.35 + k * 0.12));
    c.lineWidth = s * (0.14 - k * 0.03);
    c.beginPath();
    c.moveTo(x + ox, y);
    c.quadraticCurveTo(
      mx,
      y - z * 0.5,
      x + (r() - 0.5) * s * 0.4,
      y - z * 0.85,
    );
    c.stroke();
  }
  // Crown: dark underside clumps, then mid, then sunlit tops on the upper left.
  const clumps: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r()) * s * 0.62;
    clumps.push([
      x + Math.cos(a) * d,
      y - z + Math.sin(a) * d * 0.7,
      s * (0.28 + r() * 0.16),
    ]);
  }
  for (const [cx, cy, cr] of clumps) {
    ellipse(c, cx + cr * 0.15, cy + cr * 0.2, cr, cr * 0.85);
    c.fillStyle = css(OLIVE[0]);
    c.fill();
  }
  for (const [cx, cy, cr] of clumps) {
    ellipse(c, cx, cy, cr * 0.85, cr * 0.72);
    c.fillStyle = css(OLIVE[1 + ((r() * 2) | 0)]);
    c.fill();
  }
  for (const [cx, cy, cr] of clumps) {
    ellipse(c, cx - cr * 0.28, cy - cr * 0.3, cr * 0.45, cr * 0.36);
    c.fillStyle = css(OLIVE[3 + ((r() * 2) | 0)], 0.85);
    c.fill();
  }
  // Leaf flecks.
  for (let i = 0; i < 30; i++) {
    const [cx, cy, cr] = clumps[(r() * clumps.length) | 0];
    c.fillStyle = r() < 0.5 ? css(OLIVE[4], 0.8) : css(OLIVE[0], 0.7);
    c.fillRect(cx + (r() - 0.5) * cr * 1.4, cy + (r() - 0.5) * cr, 2, 1.2);
  }
}
export function treeShadow(s: Ctx, x: number, y: number, size: number) {
  const z = size * 1.25;
  ellipse(
    s,
    x + SUN.x * z + 4,
    y + SUN.y * z + 2,
    size * 0.85,
    size * 0.85 * K,
  );
  s.fill();
  s.lineWidth = size * 0.12;
  s.beginPath();
  s.moveTo(x, y);
  s.lineTo(x + SUN.x * z, y + SUN.y * z);
  s.stroke();
}

export interface OldWall {
  blocks: {
    x: number;
    y: number;
    w: number;
    d: number;
    h: number;
    t: number;
  }[];
}
/** A run of an old dry-stone wall along x, half fallen: blocks of uneven height, some tumbled. */
export function makeOldWall(
  r: Rand,
  x: number,
  y: number,
  len: number,
): OldWall {
  const blocks: OldWall["blocks"] = [];
  let px = x;
  while (px < x + len) {
    const w = 16 + r() * 14;
    const f = (px - x) / len;
    const h = Math.max(
      6,
      34 * Math.sin(Math.PI * (0.15 + f * 0.7)) * (0.5 + r() * 0.6),
    );
    blocks.push({ x: px, y: y - 14, w: w - 1.5, d: 14, h, t: r() });
    if (r() < 0.3)
      blocks.push({
        x: px + (r() - 0.3) * 20,
        y: y + 10 + r() * 16,
        w: 12 + r() * 8,
        d: 9,
        h: 8,
        t: r(),
      });
    px += w;
  }
  blocks.sort((a, b) => a.y + a.d - (b.y + b.d));
  return { blocks };
}
export function oldWall(c: Ctx, r: Rand, k: OldWall) {
  for (const b of k.blocks) {
    box(c, b.x, b.y, b.w, b.d, b.h, mix(P.stone, P.stoneDark, b.t * 0.5));
    if (r() < 0.4) {
      ellipse(c, b.x + r() * b.w, b.y - b.h + r() * 4, 2 + r() * 3, 1.3 + r());
      c.fillStyle = P.moss[(r() * 4) | 0];
      c.fill();
    }
  }
}
export function oldWallShadow(s: Ctx, k: OldWall) {
  for (const b of k.blocks)
    boxShadow(s, { x: b.x, y: b.y, w: b.w, h: b.d }, b.h);
}

/** A broken spear or a sword stuck in the ground, and a dented helmet by it. */
export function relic(c: Ctx, r: Rand, x: number, y: number) {
  const lean = (r() - 0.5) * 0.6;
  const h = 26 + r() * 14;
  c.lineCap = "round";
  if (r() < 0.5) {
    // Spear shaft with a bronze head.
    c.strokeStyle = css(lit(P.wood, 0.45));
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + lean * h, y - h);
    c.stroke();
    poly(c, [
      [x + lean * h - 2, y - h + 2],
      [x + lean * (h + 9), y - h - 9],
      [x + lean * h + 2, y - h + 2],
    ]);
    c.fillStyle = "#a88a52";
    c.fill();
  } else {
    // A sword: blade, crossguard, grip.
    c.strokeStyle = "#a8a8a0";
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + lean * h * 0.6, y - h * 0.6);
    c.stroke();
    c.strokeStyle = css(P.goldDark);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + lean * h * 0.6 - 5, y - h * 0.6);
    c.lineTo(x + lean * h * 0.6 + 5, y - h * 0.6);
    c.stroke();
    c.strokeStyle = css(P.woodDark);
    c.beginPath();
    c.moveTo(x + lean * h * 0.6, y - h * 0.6);
    c.lineTo(x + lean * h * 0.75, y - h * 0.75);
    c.stroke();
  }
  if (r() < 0.6) {
    // Helmet.
    const hx = x + 9,
      hy = y + 2;
    c.beginPath();
    c.ellipse(hx, hy - 4, 6, 5.5, 0, Math.PI, 0);
    c.lineTo(hx + 6, hy);
    c.lineTo(hx - 6, hy);
    c.closePath();
    const g = c.createLinearGradient(hx - 6, hy - 9, hx + 6, hy);
    g.addColorStop(0, "#d6b46a");
    g.addColorStop(1, "#6a5228");
    c.fillStyle = g;
    c.fill();
    c.fillStyle = css(P.blueLight);
    c.fillRect(hx - 1, hy - 13, 2, 5);
  }
}
