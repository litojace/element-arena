/**
 * Tidelotl's Lagoon, the pieces past the rim: faceted rocks, corals, kelp,
 * the sunken ruins, fish, caustic light and the reef's layout. Painted in
 * world coordinates with the courts' camera (K) and sun (SUN): a point z px
 * up is drawn z px higher, and shadows fall toward the lower right.
 */
import {
  type Ctx,
  type RGB,
  W,
  H,
  K,
  SUN,
  rng,
  valueNoise,
  fbm,
  hex,
  mix,
  css,
  ramp,
  clamp01,
  ellipse,
  poly,
  hull,
  blob,
  drum,
  leaf,
  moss,
} from "./brush";

export const TAU = Math.PI * 2;
export type Pt = [number, number];
export const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
/** Distance from the court rectangle (0 inside it). */
export function dOut(x: number, y: number) {
  const dx = x < 0 ? -x : x > W ? x - W : 0,
    dy = y < 0 ? -y : y > H ? y - H : 0;
  return Math.hypot(dx, dy);
}
export function hsh(a: number, b = 0, s = 0) {
  let h = (a * 374761393 + b * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// ───────────────────────────── palettes ─────────────────────────────

/** Water by depth: bright shallows by the rim to deep blue at the edges. */
export const WATERS: RGB[] = [
  hex("#62cfc3"),
  hex("#3cbfbd"),
  hex("#1f9db1"),
  hex("#16799a"),
  hex("#105a7c"),
  hex("#0c3d5c"),
  hex("#0b2f4a"),
];
export const SAND_LT = hex("#dccf9e"),
  SAND_DK = hex("#b3a172");
const ROCK: RGB[] = [
  hex("#1f3a42"),
  hex("#35565b"),
  hex("#527470"),
  hex("#76968a"),
  hex("#a3bba9"),
  hex("#c9d8c4"),
];
export const RUIN: RGB[] = [
  hex("#22414e"),
  hex("#3b5f6c"),
  hex("#5a7f84"),
  hex("#7e9c98"),
  hex("#a2bab2"),
  hex("#c2d3c8"),
];
/** Natural reef tones (most of a reef) before the bright accents. */
export const REEF: RGB[] = [
  hex("#a7a45a"),
  hex("#c9a456"),
  hex("#c8a27e"),
  hex("#8fb08a"),
  hex("#b07a62"),
  hex("#9c8fb0"),
];
const CORALS: RGB[] = [
  hex("#f07a9c"),
  hex("#f5966a"),
  hex("#a978dc"),
  hex("#e0b448"),
  hex("#62d2a8"),
  hex("#58a8e6"),
  hex("#d058a4"),
  hex("#eebc8a"),
];
const MOSS = ["#4f7d3a", "#6a9a45", "#3c6a36", "#86b05a"];
const KELP: RGB[] = [
  hex("#4d5a22"),
  hex("#6f7a2c"),
  hex("#949a3c"),
  hex("#b8b456"),
];
const GRASS = ["#2f7a5c", "#3f8e62", "#5aa36c", "#2a6a55"];

/** Light from the upper left and above (ground x, ground depth, up). */
const L3 = (() => {
  const v = [-0.55, -0.5, 0.67];
  const n = Math.hypot(v[0], v[1], v[2]);
  return v.map((x) => x / n) as [number, number, number];
})();

// ───────────────────────────── solids ─────────────────────────────

type P3 = [number, number, number];
/**
 * A faceted solid standing on the ground: `foot` (ground points) and `top`
 * (the same number of points with a height each). Each visible side face and
 * the top are shaded by how they face the light, from a dark-to-light ramp.
 */
export function solid(
  c: Ctx,
  foot: Pt[],
  top: P3[],
  pal: RGB[],
  lift = 0,
  edge = "rgba(10,30,40,0.35)",
) {
  const n = foot.length;
  let cx = 0,
    cy = 0;
  for (const [x, y] of foot) {
    cx += x / n;
    cy += y / n;
  }
  const faces: { y: number; pts: Pt[]; t: number }[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const A: P3 = [foot[i][0], foot[i][1] / K, 0],
      B: P3 = [foot[j][0], foot[j][1] / K, 0],
      T: P3 = [top[i][0], top[i][1] / K, top[i][2]];
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
      v = [T[0] - A[0], T[1] - A[1], T[2] - A[2]];
    let nx = u[1] * v[2] - u[2] * v[1],
      ny = u[2] * v[0] - u[0] * v[2],
      nz = u[0] * v[1] - u[1] * v[0];
    const mx = (foot[i][0] + foot[j][0]) / 2 - cx,
      my = (foot[i][1] + foot[j][1]) / 2 - cy;
    if (nx * mx + ny * my < 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    // Faces turned away from the camera are hidden behind the rest.
    if (ny * 0.75 + nz * 0.66 < -0.05) continue;
    const t = clamp01(0.42 + (nx * L3[0] + ny * L3[1] + nz * L3[2]) * 0.55);
    faces.push({
      y: (foot[i][1] + foot[j][1]) / 2,
      t,
      pts: [
        [foot[i][0], foot[i][1] - lift],
        [foot[j][0], foot[j][1] - lift],
        [top[j][0], top[j][1] - top[j][2] - lift],
        [top[i][0], top[i][1] - top[i][2] - lift],
      ],
    });
  }
  faces.sort((a, b) => a.y - b.y);
  c.lineJoin = "round";
  for (const f of faces) {
    poly(c, f.pts);
    c.fillStyle = css(ramp(pal, 0.1 + f.t * 0.75));
    c.fill();
    c.strokeStyle = css(ramp(pal, 0.1 + f.t * 0.75));
    c.lineWidth = 0.8;
    c.stroke();
  }
  // The top: Newell's normal.
  let nx = 0,
    ny = 0,
    nz = 0;
  for (let i = 0; i < n; i++) {
    const a = top[i],
      b = top[(i + 1) % n];
    const ay = a[1] / K,
      by = b[1] / K;
    nx += (ay - by) * (a[2] + b[2]);
    ny += (a[2] - b[2]) * (a[0] + b[0]);
    nz += (a[0] - b[0]) * (ay + by);
  }
  if (nz < 0) {
    nx = -nx;
    ny = -ny;
    nz = -nz;
  }
  const l = Math.hypot(nx, ny, nz) || 1;
  const t = clamp01(0.55 + ((nx * L3[0] + ny * L3[1] + nz * L3[2]) / l) * 0.45);
  const tp = top.map(([x, y, z]) => [x, y - z - lift] as Pt);
  poly(c, tp);
  c.fillStyle = css(ramp(pal, 0.1 + t * 0.72));
  c.fill();
  c.strokeStyle = edge;
  c.lineWidth = 1;
  c.stroke();
  return tp;
}

/** An irregular faceted boulder, lit from the upper left. */
export function rock(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  z: number,
  pal: RGB[] = ROCK,
  dress = 1,
) {
  const n = 6 + Math.floor(r() * 4);
  const raw: Pt[] = [];
  const stretch = 0.75 + r() * 0.6,
    rot = r() * TAU;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (r() - 0.5) * 0.7;
    const k = 0.65 + r() * 0.5;
    const ex = Math.cos(a) * s * k * stretch,
      ey = Math.sin(a) * s * k;
    raw.push([
      x + ex * Math.cos(rot) - ey * Math.sin(rot),
      y + (ex * Math.sin(rot) + ey * Math.cos(rot)) * K,
    ]);
  }
  const foot = hull(raw);
  // The top: pulled in unevenly toward a crown up and to the left.
  const kx = x - s * 0.12,
    ky = y - s * K * 0.1;
  const top: P3[] = foot.map(([fx, fy]) => {
    const k = 0.35 + r() * 0.3;
    return [kx + (fx - kx) * k, ky + (fy - ky) * k, z * (0.7 + r() * 0.35)];
  });
  const tp = solid(c, foot, top, pal);
  if (dress <= 0) return tp;
  // Cracks across the faces.
  c.strokeStyle = "rgba(10,28,36,0.45)";
  c.lineWidth = 1.1;
  for (let i = 0; i < 2; i++) {
    const a = foot[Math.floor(r() * foot.length)];
    const b = tp[Math.floor(r() * tp.length)];
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(
      (a[0] + b[0]) / 2 + (r() - 0.5) * s * 0.2,
      (a[1] + b[1]) / 2 + (r() - 0.5) * s * 0.1,
    );
    c.lineTo(b[0], b[1]);
    c.stroke();
  }
  // Moss and pink coralline crust on the crown, barnacles on the flanks.
  let mx = 0,
    my = 0;
  for (const [px, py] of tp) {
    mx += px / tp.length;
    my += py / tp.length;
  }
  if (r() < 0.75 * dress) moss(c, r, mx - s * 0.05, my, s * 0.55, MOSS);
  if (r() < 0.5 * dress) {
    ellipse(c, mx + s * 0.25, my + s * 0.15, s * 0.22, s * 0.12);
    c.fillStyle = "rgba(214,140,170,0.55)";
    c.fill();
  }
  const nb = Math.floor(r() * 6 * dress);
  for (let i = 0; i < nb; i++) {
    const a = foot[Math.floor(r() * foot.length)];
    const bx = a[0] + (mx - a[0]) * (0.15 + r() * 0.3),
      by = a[1] + (my - a[1]) * (0.15 + r() * 0.3);
    barnacle(c, bx, by, 1.6 + r() * 1.6);
  }
  return tp;
}

export function barnacle(c: Ctx, x: number, y: number, s: number) {
  ellipse(c, x + 0.5, y + 0.6, s, s * 0.8);
  c.fillStyle = "rgba(20,40,40,0.45)";
  c.fill();
  ellipse(c, x, y, s, s * 0.8);
  c.fillStyle = "#c9cfbd";
  c.fill();
  ellipse(c, x + s * 0.1, y + s * 0.05, s * 0.45, s * 0.32);
  c.fillStyle = "#4b5a58";
  c.fill();
}

// ───────────────────────────── corals ─────────────────────────────

export function brainCoral(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  col: RGB,
) {
  const h = s * 0.42;
  ellipse(c, x, y, s, s * K);
  c.fillStyle = css(mix(col, [10, 40, 50], 0.55));
  c.fill();
  c.save();
  ellipse(c, x, y - h * 0.5, s, s * K + h * 0.5);
  const g = c.createRadialGradient(
    x - s * 0.4,
    y - h * 0.9,
    s * 0.1,
    x,
    y - h * 0.4,
    s * 1.15,
  );
  g.addColorStop(0, css(mix(col, [255, 250, 230], 0.35)));
  g.addColorStop(0.55, css(col));
  g.addColorStop(1, css(mix(col, [10, 40, 50], 0.5)));
  c.fillStyle = g;
  c.fill();
  c.clip();
  // Meandering grooves.
  c.lineCap = "round";
  const n = 4 + Math.floor(s / 7);
  for (let i = 0; i < n; i++) {
    const yy = y - h * 1.0 + ((i + 0.5) / n) * (s * K + h);
    const ph = r() * TAU,
      fq = 0.12 + r() * 0.1;
    c.beginPath();
    for (let xx = x - s; xx <= x + s; xx += 3) {
      const yo = Math.sin(xx * fq + ph) * 2.6 + Math.sin(xx * fq * 2.3) * 1.2;
      if (xx === x - s) c.moveTo(xx, yy + yo);
      else c.lineTo(xx, yy + yo);
    }
    c.strokeStyle = css(mix(col, [20, 40, 50], 0.45), 0.7);
    c.lineWidth = 1.6;
    c.stroke();
    c.translate(0.8, 1.2);
    c.strokeStyle = css(mix(col, [255, 250, 230], 0.3), 0.45);
    c.lineWidth = 1;
    c.stroke();
    c.translate(-0.8, -1.2);
  }
  c.restore();
}

export function staghorn(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  col: RGB,
) {
  const levels = [new Path2D(), new Path2D(), new Path2D()];
  const tips = new Path2D();
  const branch = (
    x0: number,
    y0: number,
    a: number,
    len: number,
    d: number,
  ) => {
    const x1 = x0 + Math.cos(a) * len,
      y1 = y0 + Math.sin(a) * len;
    const p = levels[d];
    p.moveTo(x0, y0);
    p.quadraticCurveTo(
      x0 + Math.cos(a + 0.3) * len * 0.5,
      y0 + Math.sin(a + 0.3) * len * 0.5,
      x1,
      y1,
    );
    if (d < 2) {
      const k = 2 + (r() < 0.5 ? 1 : 0);
      for (let i = 0; i < k; i++)
        branch(
          x1,
          y1,
          a + (i / (k - 1) - 0.5) * 1.1 + (r() - 0.5) * 0.3,
          len * (0.6 + r() * 0.2),
          d + 1,
        );
    } else {
      tips.moveTo(x1 + 1.6, y1);
      tips.arc(x1, y1, 1.6, 0, TAU);
    }
  };
  const nb = 3 + Math.floor(r() * 3);
  for (let i = 0; i < nb; i++)
    branch(
      x + (r() - 0.5) * s * 0.4,
      y,
      -Math.PI / 2 + (i / (nb - 1) - 0.5) * 1.8 + (r() - 0.5) * 0.3,
      s * (0.42 + r() * 0.2),
      0,
    );
  c.lineCap = "round";
  const widths = [s * 0.13, s * 0.09, s * 0.06];
  for (let d = 0; d < 3; d++) {
    c.strokeStyle = css(mix(col, [20, 50, 60], 0.45 - d * 0.18));
    c.lineWidth = widths[d] + 1;
    c.stroke(levels[d]);
  }
  c.translate(-0.7, -0.7);
  for (let d = 0; d < 3; d++) {
    c.strokeStyle = css(mix(col, [255, 245, 230], 0.08 + d * 0.12));
    c.lineWidth = widths[d] * 0.55;
    c.stroke(levels[d]);
  }
  c.translate(0.7, 0.7);
  c.fillStyle = css(mix(col, [255, 250, 240], 0.5));
  c.fill(tips);
}

export function tableCoral(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  col: RGB,
) {
  const h = s * 0.45;
  drum(
    c,
    x,
    y - h,
    y,
    s * 0.14,
    s * 0.07,
    [css(mix(col, [40, 60, 60], 0.3)), css(mix(col, [10, 30, 40], 0.6))],
    css(col),
  );
  // The plate: a scalloped disc with a dark underside.
  const pts: Pt[] = [];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const k = 0.86 + Math.sin(a * 7 + s) * 0.05 + r() * 0.1;
    pts.push([x + Math.cos(a) * s * k, y - h + Math.sin(a) * s * K * k]);
  }
  c.save();
  c.translate(0, 4);
  poly(c, pts);
  c.fillStyle = css(mix(col, [10, 30, 45], 0.6));
  c.fill();
  c.restore();
  poly(c, pts);
  const g = c.createLinearGradient(x - s, y - h - s * K, x + s, y - h + s * K);
  g.addColorStop(0, css(mix(col, [255, 250, 235], 0.3)));
  g.addColorStop(1, css(mix(col, [20, 50, 60], 0.3)));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = css(mix(col, [255, 250, 235], 0.4), 0.7);
  c.lineWidth = 1.2;
  c.stroke();
  // Growth rings.
  c.strokeStyle = css(mix(col, [20, 50, 60], 0.35), 0.5);
  c.lineWidth = 1;
  for (const k of [0.35, 0.62]) {
    ellipse(c, x - s * 0.05, y - h - 1, s * k, s * K * k);
    c.stroke();
  }
}

export function fanCoral(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  col: RGB,
) {
  const tilt = (r() - 0.5) * 0.5;
  const pts: Pt[] = [[x, y]];
  const n = 12;
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + tilt + (i / n - 0.5) * 1.9;
    const k = 0.85 + r() * 0.2;
    pts.push([x + Math.cos(a) * s * 1.2 * k, y + Math.sin(a) * s * 1.25 * k]);
  }
  poly(c, pts);
  c.fillStyle = css(col, 0.5);
  c.fill();
  c.lineCap = "round";
  // Veins from the foot, and a cross mesh.
  const veins = new Path2D();
  for (let i = 1; i < pts.length; i += 1) {
    veins.moveTo(x, y);
    veins.quadraticCurveTo(
      (x + pts[i][0]) / 2 + (r() - 0.5) * 4,
      (y + pts[i][1]) / 2,
      pts[i][0],
      pts[i][1],
    );
  }
  for (const k of [0.45, 0.7, 0.92]) {
    for (let i = 1; i < pts.length - 1; i++) {
      veins.moveTo(x + (pts[i][0] - x) * k, y + (pts[i][1] - y) * k);
      veins.lineTo(x + (pts[i + 1][0] - x) * k, y + (pts[i + 1][1] - y) * k);
    }
  }
  c.strokeStyle = css(mix(col, [30, 20, 50], 0.35));
  c.lineWidth = 1.3;
  c.stroke(veins);
  c.translate(-0.6, -0.6);
  c.strokeStyle = css(mix(col, [255, 240, 250], 0.4), 0.6);
  c.lineWidth = 0.7;
  c.stroke(veins);
  c.translate(0.6, 0.6);
}

export function tubeSponge(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  col: RGB,
) {
  const tubes: [number, number, number, number][] = [];
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++)
    tubes.push([
      x + (r() - 0.5) * s * 1.1,
      y + (r() - 0.5) * s * 0.5,
      s * (0.16 + r() * 0.1),
      s * (0.6 + r() * 0.9),
    ]);
  tubes.sort((a, b) => a[1] - b[1]);
  for (const [tx, ty, rr, h] of tubes) {
    drum(
      c,
      tx,
      ty - h,
      ty,
      rr,
      rr * K,
      [css(mix(col, [255, 245, 220], 0.2)), css(mix(col, [20, 30, 40], 0.5))],
      css(mix(col, [255, 245, 220], 0.3)),
    );
    ellipse(c, tx + rr * 0.08, ty - h + 0.6, rr * 0.62, rr * K * 0.6);
    c.fillStyle = css(mix(col, [20, 10, 20], 0.7));
    c.fill();
  }
}

export function anemone(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  col: RGB,
) {
  ellipse(c, x, y - s * 0.15, s * 0.55, s * 0.55 * K);
  c.fillStyle = css(mix(col, [40, 20, 30], 0.5));
  c.fill();
  const p = new Path2D(),
    q = new Path2D();
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + r() * 0.2;
    const l = s * (0.7 + r() * 0.4);
    const bx = x + Math.cos(a) * s * 0.3,
      by = y - s * 0.35 + Math.sin(a) * s * 0.3 * K;
    const ex = x + Math.cos(a) * l,
      ey = y - s * 0.5 + Math.sin(a) * l * K - s * 0.2;
    (i % 2 ? p : q).moveTo(bx, by);
    (i % 2 ? p : q).quadraticCurveTo(
      (bx + ex) / 2 + Math.cos(a + 1.4) * 3,
      (by + ey) / 2 - 3,
      ex,
      ey,
    );
  }
  c.lineCap = "round";
  c.lineWidth = Math.max(1.4, s * 0.12);
  c.strokeStyle = css(col);
  c.stroke(q);
  c.strokeStyle = css(mix(col, [255, 250, 240], 0.3));
  c.stroke(p);
  ellipse(c, x, y - s * 0.42, s * 0.2, s * 0.13);
  c.fillStyle = css(mix(col, [60, 20, 40], 0.5));
  c.fill();
}

export function kelp(c: Ctx, r: () => number, x: number, y: number, h: number) {
  const drift = h * (0.25 + r() * 0.25);
  const top: Pt = [x + drift, y - h];
  const ctl: Pt = [x - h * 0.08 + (r() - 0.5) * 10, y - h * 0.55];
  // Holdfast.
  ellipse(c, x, y, 7, 4);
  c.fillStyle = css(KELP[0]);
  c.fill();
  c.strokeStyle = css(KELP[1]);
  c.lineWidth = 2.4;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(ctl[0], ctl[1], top[0], top[1]);
  c.stroke();
  // Blades along the stipe, then a canopy streaming with the current.
  const n = Math.floor(h / 14);
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const px =
        (1 - t) * (1 - t) * x + 2 * (1 - t) * t * ctl[0] + t * t * top[0],
      py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * ctl[1] + t * t * top[1];
    const side = i % 2 ? 1 : -1;
    const col = ramp(KELP, 0.25 + r() * 0.6);
    leaf(
      c,
      px,
      py,
      side > 0 ? -0.3 + r() * 0.4 : Math.PI + 0.3 - r() * 0.4,
      10 + r() * 10,
      3 + r() * 1.5,
      css(col),
      css(mix(col, [255, 240, 180], 0.3), 0.5),
      0.1,
    );
    ellipse(c, px, py, 1.8, 1.6);
    c.fillStyle = css(KELP[3]);
    c.fill();
  }
  for (let i = 0; i < 6; i++) {
    const col = ramp(KELP, 0.35 + r() * 0.65);
    leaf(
      c,
      top[0],
      top[1],
      -0.5 + (i / 5) * 1.0 + (r() - 0.5) * 0.3,
      18 + r() * 16,
      4 + r() * 2,
      css(col, 0.95),
      css(mix(col, [255, 240, 180], 0.35), 0.5),
      0.08,
    );
  }
}
export function kelpShadow(s: Ctx, x: number, y: number, h: number) {
  s.lineCap = "round";
  s.lineWidth = 7;
  s.beginPath();
  s.moveTo(x, y);
  s.lineTo(x + SUN.x * h + h * 0.3, y + SUN.y * h);
  s.stroke();
  ellipse(s, x + SUN.x * h + h * 0.35, y + SUN.y * h, 20, 8);
  s.fill();
}

export function grassClump(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
) {
  c.lineCap = "round";
  const n = 6 + Math.floor(r() * 6);
  for (let i = 0; i < n; i++) {
    const bx = x + (r() - 0.5) * s * 0.6;
    const h = s * (0.6 + r() * 0.6);
    const lean = 0.3 + (r() - 0.3) * 0.6;
    c.strokeStyle = GRASS[i % GRASS.length];
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(bx, y);
    c.quadraticCurveTo(bx + lean * h * 0.2, y - h * 0.6, bx + lean * h, y - h);
    c.stroke();
  }
}

export function clam(c: Ctx, r: () => number, x: number, y: number, s: number) {
  const lip = (dy: number, col: string) => {
    c.beginPath();
    c.moveTo(x - s, y);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      c.lineTo(
        x - s + t * s * 2,
        y + dy * Math.sin(t * Math.PI) + Math.sin(t * Math.PI * 5) * 2,
      );
    }
    c.strokeStyle = col;
    c.lineWidth = 2.4;
    c.stroke();
  };
  ellipse(c, x, y, s, s * 0.55);
  c.fillStyle = "#c9c5ae";
  c.fill();
  ellipse(c, x, y - 1, s * 0.86, s * 0.3);
  const mantle = r() < 0.5 ? "#3a7fb8" : "#7a5fb8";
  c.fillStyle = mantle;
  c.fill();
  for (let i = 0; i < 6; i++) {
    ellipse(
      c,
      x + (r() - 0.5) * s * 1.4,
      y - 1 + (r() - 0.5) * s * 0.3,
      1.2,
      1,
    );
    c.fillStyle = "rgba(170,230,255,0.8)";
    c.fill();
  }
  lip(-s * 0.32, "#e2dcc6");
  lip(s * 0.32, "#a8a48c");
}

export function urchin(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
) {
  c.strokeStyle = "#2a1f3a";
  c.lineWidth = 1.2;
  c.beginPath();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU + r() * 0.2;
    c.moveTo(x, y - s * 0.4);
    c.lineTo(x + Math.cos(a) * s * 1.5, y - s * 0.4 + Math.sin(a) * s * 1.2);
  }
  c.stroke();
  ellipse(c, x, y - s * 0.4, s * 0.7, s * 0.6);
  c.fillStyle = "#3a2950";
  c.fill();
  ellipse(c, x - s * 0.2, y - s * 0.6, s * 0.25, s * 0.15);
  c.fillStyle = "rgba(170,140,210,0.6)";
  c.fill();
}

export function starfish(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  a0: number,
  col: string,
  shade = "rgba(10,40,45,0.3)",
) {
  const path = (ox: number, oy: number) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = a0 + (i / 10) * TAU;
      const rr = i % 2 ? s * 0.36 : s;
      const px = ox + Math.cos(a) * rr,
        py = oy + Math.sin(a) * rr * 0.8;
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.closePath();
  };
  path(x + 1, y + 1.2);
  c.fillStyle = shade;
  c.fill();
  path(x, y);
  c.fillStyle = col;
  c.fill();
  c.fillStyle = "rgba(255,245,225,0.35)";
  for (let i = 0; i < 5; i++) {
    const a = a0 + (i / 5) * TAU;
    for (const k of [0.35, 0.62]) {
      c.beginPath();
      c.arc(
        x + Math.cos(a) * s * k,
        y + Math.sin(a) * s * k * 0.8,
        s * 0.07 + 0.3,
        0,
        TAU,
      );
      c.fill();
    }
  }
}

/** A small shell lying flat: scallop, cowrie, whorl or mussel. */
export function shell(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  kind: number,
  col: string,
  shade = "rgba(10,40,45,0.3)",
) {
  const a = r() * TAU;
  c.save();
  c.translate(x, y);
  c.scale(1, 0.8);
  if (kind === 0) {
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, s * 0.5);
    c.arc(0, s * 0.5, s, -Math.PI * 0.85, -Math.PI * 0.15);
    c.closePath();
    c.fillStyle = shade;
    c.translate(0.8, 0.8);
    c.fill();
    c.translate(-0.8, -0.8);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = "rgba(60,50,40,0.35)";
    c.lineWidth = 0.6;
    c.beginPath();
    for (let i = 1; i < 6; i++) {
      const t = -Math.PI * 0.85 + (i / 6) * Math.PI * 0.7;
      c.moveTo(0, s * 0.5);
      c.lineTo(Math.cos(t) * s, s * 0.5 + Math.sin(t) * s);
    }
    c.stroke();
  } else if (kind === 1) {
    c.rotate(a);
    ellipse(c, 0.7, 0.7, s, s * 0.62);
    c.fillStyle = shade;
    c.fill();
    ellipse(c, 0, 0, s, s * 0.62);
    c.fillStyle = col;
    c.fill();
    ellipse(c, -s * 0.3, -s * 0.2, s * 0.4, s * 0.2);
    c.fillStyle = "rgba(255,250,240,0.45)";
    c.fill();
    c.strokeStyle = "rgba(60,40,30,0.5)";
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(-s * 0.7, s * 0.05);
    c.lineTo(s * 0.7, s * 0.05);
    c.stroke();
  } else if (kind === 2) {
    ellipse(c, 0.7, 0.7, s, s);
    c.fillStyle = shade;
    c.fill();
    ellipse(c, 0, 0, s, s);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = "rgba(70,50,40,0.5)";
    c.lineWidth = 0.7;
    c.beginPath();
    for (let t = 0; t < 12; t++) {
      const ang = a + t * 0.6,
        rr = s * (1 - t / 13);
      if (t) c.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      else c.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    c.stroke();
  } else {
    c.rotate(a);
    c.beginPath();
    c.moveTo(-s, 0);
    c.quadraticCurveTo(0, -s * 0.7, s, 0);
    c.quadraticCurveTo(0, s * 0.45, -s, 0);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = "rgba(180,200,230,0.4)";
    c.lineWidth = 0.6;
    c.stroke();
  }
  c.restore();
}

// ───────────────────────────── ruins ─────────────────────────────

/** A broken fluted column standing on its base. */
export function columnStub(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  rad: number,
  h: number,
  pal: RGB[] = RUIN,
) {
  // Plinth.
  solid(
    c,
    [
      [x - rad * 1.35, y - rad * K * 0.9],
      [x + rad * 1.35, y - rad * K * 0.9],
      [x + rad * 1.35, y + rad * K * 1.1],
      [x - rad * 1.35, y + rad * K * 1.1],
    ],
    [
      [x - rad * 1.35, y - rad * K * 0.9, 8],
      [x + rad * 1.35, y - rad * K * 0.9, 8],
      [x + rad * 1.35, y + rad * K * 1.1, 8],
      [x - rad * 1.35, y + rad * K * 1.1, 8],
    ],
    pal,
  );
  const base = y - 8;
  drum(
    c,
    x,
    base - h,
    base,
    rad,
    rad * K,
    [css(ramp(pal, 0.85)), css(ramp(pal, 0.25))],
    css(ramp(pal, 0.7)),
  );
  // Fluting.
  c.lineWidth = 1.2;
  for (let i = 1; i < 7; i++) {
    const t = i / 7;
    const fx = x - rad + t * 2 * rad;
    const off = Math.sqrt(1 - (2 * t - 1) ** 2) * rad * K;
    c.strokeStyle = css(ramp(pal, 0.15 + t * 0.15), 0.55);
    c.beginPath();
    c.moveTo(fx, base - h + off);
    c.lineTo(fx, base + off);
    c.stroke();
  }
  // The broken top: a jagged face instead of a round one.
  const pts: Pt[] = [];
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const jag = Math.sin(a) < 0 ? (r() - 0.3) * 9 : (r() - 0.5) * 4;
    pts.push([x + Math.cos(a) * rad, base - h + Math.sin(a) * rad * K - jag]);
  }
  poly(c, pts);
  c.fillStyle = css(ramp(pal, 0.75));
  c.fill();
  c.strokeStyle = css(ramp(pal, 0.2), 0.6);
  c.lineWidth = 1;
  c.stroke();
  moss(c, r, x - rad * 0.2, base - h, rad * 0.8, MOSS);
  for (let i = 0; i < 4; i++)
    barnacle(c, x + (r() - 0.5) * rad * 1.6, base - r() * h * 0.5, 1.6 + r());
}

/** A column lying on its side, broken into drums (roughly left to right). */
export function fallenColumn(
  c: Ctx,
  r: () => number,
  x0: number,
  y0: number,
  len: number,
  rad: number,
  ang: number,
  pal: RGB[] = RUIN,
) {
  c.save();
  c.translate(x0, y0);
  c.rotate(ang);
  const drums = 3 + Math.floor(r() * 2);
  let at = 0;
  for (let i = 0; i < drums; i++) {
    const l = len / drums - 4 - r() * 6;
    const g = c.createLinearGradient(0, -rad * 2, 0, 0);
    g.addColorStop(0, css(ramp(pal, 0.85)));
    g.addColorStop(0.45, css(ramp(pal, 0.6)));
    g.addColorStop(1, css(ramp(pal, 0.2)));
    c.beginPath();
    c.roundRect(at, -rad * 1.8, l, rad * 1.8, 3);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = css(ramp(pal, 0.25), 0.6);
    c.lineWidth = 1;
    c.beginPath();
    for (let k = 1; k < 5; k++) {
      const yy = -rad * 1.8 + (k / 5) * rad * 1.8;
      c.moveTo(at + 2, yy);
      c.lineTo(at + l - 2, yy);
    }
    c.stroke();
    // The cut end facing the light.
    ellipse(c, at, -rad * 0.9, rad * 0.4, rad * 0.9);
    c.fillStyle = css(ramp(pal, 0.72));
    c.fill();
    c.strokeStyle = css(ramp(pal, 0.35), 0.7);
    c.stroke();
    ellipse(c, at, -rad * 0.9, rad * 0.12, rad * 0.3);
    c.stroke();
    if (r() < 0.7) {
      ellipse(c, at + l * (0.3 + r() * 0.4), -rad * 1.6, l * 0.22, rad * 0.4);
      c.fillStyle = css(hex(MOSS[Math.floor(r() * 4)]), 0.85);
      c.fill();
    }
    at += l + 4 + r() * 6;
  }
  c.restore();
}

/** A cut block (part of a wall or lintel), tipped a little. */
export function block(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  ang: number,
  pal: RGB[] = RUIN,
) {
  const ca = Math.cos(ang),
    sa = Math.sin(ang);
  const corner = (u: number, v: number): Pt => [
    x + u * ca - v * sa,
    y + (u * sa + v * ca) * K,
  ];
  const foot = [
    corner(-w / 2, -d / 2),
    corner(w / 2, -d / 2),
    corner(w / 2, d / 2),
    corner(-w / 2, d / 2),
  ];
  const tilt = (r() - 0.5) * h * 0.3;
  const top: P3[] = foot.map(([fx, fy], i) => [
    fx,
    fy,
    h + (i === 1 || i === 2 ? tilt : -tilt) + (r() - 0.5) * 2,
  ]);
  const tp = solid(c, foot, top, pal);
  // A chip off a corner and a little moss.
  const k = Math.floor(r() * 4);
  c.beginPath();
  c.moveTo(tp[k][0], tp[k][1]);
  c.lineTo(
    tp[k][0] + (tp[(k + 1) % 4][0] - tp[k][0]) * 0.25,
    tp[k][1] + (tp[(k + 1) % 4][1] - tp[k][1]) * 0.25,
  );
  c.lineTo(
    tp[k][0] + (tp[(k + 3) % 4][0] - tp[k][0]) * 0.25,
    tp[k][1] + (tp[(k + 3) % 4][1] - tp[k][1]) * 0.25 + 3,
  );
  c.closePath();
  c.fillStyle = css(ramp(pal, 0.3));
  c.fill();
  if (r() < 0.8) {
    const mx = (tp[0][0] + tp[2][0]) / 2,
      my = (tp[0][1] + tp[2][1]) / 2;
    moss(c, r, mx + (r() - 0.5) * w * 0.3, my, Math.min(w, d) * 0.45, MOSS);
  }
  return tp;
}

/** A carved stone axolotl head, half buried in the sand: Tidelotl's idol. */
export function idol(c: Ctx, r: () => number, x: number, y: number, s: number) {
  const st = RUIN;
  // Sand banked round its chin.
  blob(c, x, y + 4, s * 1.5, s * 0.6, SAND_LT, 0.5);
  // Gills: three frilly stalks each side, behind the head.
  c.lineCap = "round";
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const a = side < 0 ? Math.PI + 0.55 - i * 0.45 : -0.55 + i * 0.45;
      const bx = x + side * s * 0.7,
        by = y - s * 0.75;
      const ex = bx + Math.cos(a) * s * 0.75,
        ey = by + Math.sin(a) * s * 0.6 - s * 0.15;
      c.strokeStyle = css(ramp(st, 0.25));
      c.lineWidth = s * 0.16;
      c.beginPath();
      c.moveTo(bx, by);
      c.quadraticCurveTo((bx + ex) / 2, (by + ey) / 2 - s * 0.15, ex, ey);
      c.stroke();
      c.strokeStyle = css(ramp(st, 0.6));
      c.lineWidth = s * 0.1;
      c.stroke();
      // Frills.
      for (let k = 1; k <= 3; k++) {
        const t = k / 4;
        const fx = bx + (ex - bx) * t,
          fy = by + (ey - by) * t - s * 0.08;
        ellipse(c, fx, fy - s * 0.05, s * 0.07, s * 0.05);
        c.fillStyle = css(ramp(st, 0.8));
        c.fill();
      }
      ellipse(c, ex, ey, s * 0.09, s * 0.07);
      c.fillStyle = css(ramp(st, 0.75));
      c.fill();
    }
  // The head: a wide rounded dome.
  ellipse(c, x, y - s * 0.45, s * 0.95, s * 0.62);
  const g = c.createRadialGradient(
    x - s * 0.35,
    y - s * 0.8,
    s * 0.1,
    x,
    y - s * 0.4,
    s * 1.1,
  );
  g.addColorStop(0, css(ramp(st, 0.95)));
  g.addColorStop(0.5, css(ramp(st, 0.62)));
  g.addColorStop(1, css(ramp(st, 0.2)));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = css(ramp(st, 0.1), 0.5);
  c.lineWidth = 1.2;
  c.stroke();
  // Carved eyes and a smile.
  for (const side of [-1, 1]) {
    const ex = x + side * s * 0.42,
      ey = y - s * 0.5;
    ellipse(c, ex, ey, s * 0.13, s * 0.11);
    c.fillStyle = css(ramp(st, 0.05));
    c.fill();
    ellipse(c, ex + 0.8, ey + 1.2, s * 0.13, s * 0.11);
    c.strokeStyle = css(ramp(st, 0.9), 0.6);
    c.lineWidth = 1;
    c.stroke();
    ellipse(c, ex - s * 0.04, ey - s * 0.04, s * 0.035, s * 0.03);
    c.fillStyle = "rgba(200,240,235,0.55)";
    c.fill();
  }
  c.strokeStyle = css(ramp(st, 0.1), 0.75);
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(x - s * 0.3, y - s * 0.24);
  c.quadraticCurveTo(x, y - s * 0.08, x + s * 0.3, y - s * 0.24);
  c.stroke();
  // Weathering: a crack, moss on the crown, a coral tuft, barnacles.
  c.strokeStyle = css(ramp(st, 0.05), 0.5);
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x + s * 0.2, y - s * 1.02);
  c.lineTo(x + s * 0.28, y - s * 0.8);
  c.lineTo(x + s * 0.2, y - s * 0.68);
  c.stroke();
  moss(c, r, x - s * 0.25, y - s * 0.92, s * 0.5, MOSS);
  moss(c, r, x + s * 0.55, y - s * 0.2, s * 0.3, MOSS);
  staghorn(c, r, x + s * 0.35, y - s * 0.95, s * 0.35, CORALS[0]);
  for (let i = 0; i < 6; i++)
    barnacle(
      c,
      x - s * 0.7 + r() * s * 0.5,
      y - s * 0.1 - r() * s * 0.3,
      1.8 + r(),
    );
}

/** Stone steps going down into deeper water, toward the right. */
export function steps(c: Ctx, r: () => number, x: number, y: number) {
  for (let i = 0; i < 5; i++) {
    const pal = RUIN.map((col) => mix(col, WATERS[3], i * 0.12));
    const sx = x + i * 30,
      top = 22 - i * 5;
    block(c, r, sx, y + i * 3, 36, 130 - i * 6, Math.max(4, top), 0, pal);
  }
}

export function amphora(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  ang: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  const body = "#9a7258",
    dark = "#5b4034";
  ellipse(c, 0, -s * 0.45, s, s * 0.5);
  const g = c.createLinearGradient(0, -s, 0, 0);
  g.addColorStop(0, "#c49a76");
  g.addColorStop(0.5, body);
  g.addColorStop(1, dark);
  c.fillStyle = g;
  c.fill();
  c.beginPath();
  c.roundRect(s * 0.85, -s * 0.62, s * 0.55, s * 0.32, 3);
  c.fill();
  ellipse(c, s * 1.42, -s * 0.46, s * 0.1, s * 0.2);
  c.fillStyle = "#2c1f1a";
  c.fill();
  c.strokeStyle = dark;
  c.lineWidth = 2.2;
  c.beginPath();
  c.arc(s * 0.95, -s * 0.85, s * 0.18, Math.PI * 0.9, Math.PI * 2.1);
  c.stroke();
  c.strokeStyle = "rgba(240,220,190,0.35)";
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(
    -s * 0.1,
    -s * 0.45,
    s * 0.7,
    s * 0.3,
    0,
    Math.PI * 1.1,
    Math.PI * 1.7,
  );
  c.stroke();
  for (let i = 0; i < 5; i++)
    barnacle(c, (r() - 0.5) * s, -s * 0.2 - r() * s * 0.3, 1.3 + r());
  c.restore();
}

/** A small wrecked rowboat, sand inside, ribs showing. */
export function rowboat(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  ang: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  const hullPath = (k: number) => {
    c.beginPath();
    c.moveTo(-s, 0);
    c.quadraticCurveTo(-s * 0.3, -s * 0.42 * k, s * 0.75, -s * 0.28 * k);
    c.quadraticCurveTo(s * 1.0, 0, s * 0.75, s * 0.28 * k);
    c.quadraticCurveTo(-s * 0.3, s * 0.42 * k, -s, 0);
  };
  hullPath(1);
  c.fillStyle = "#4a3a2c";
  c.fill();
  hullPath(0.8);
  c.fillStyle = "#6f5a42";
  c.fill();
  hullPath(0.64);
  c.fillStyle = css(mix(SAND_LT, WATERS[2], 0.3));
  c.fill();
  c.strokeStyle = "#3e2f24";
  c.lineWidth = 2.6;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const t = -0.7 + i * 0.27;
    const w = s * 0.36 * (1 - Math.abs(t + 0.1) * 0.7);
    c.moveTo(t * s, -w);
    c.lineTo(t * s, w);
  }
  c.stroke();
  c.strokeStyle = "rgba(220,200,160,0.35)";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(-s * 0.9, -2);
  c.quadraticCurveTo(-s * 0.2, -s * 0.38, s * 0.72, -s * 0.26);
  c.stroke();
  // A broken gap in the far side, and weed.
  c.fillStyle = css(mix(SAND_DK, WATERS[2], 0.4));
  c.fillRect(s * 0.05, s * 0.18, s * 0.28, s * 0.16);
  moss(c, r, -s * 0.5, s * 0.15, s * 0.25, MOSS);
  c.restore();
}

export function anchor(c: Ctx, x: number, y: number, s: number) {
  c.lineCap = "round";
  const iron = "#3d4f55",
    rust = "#6a5240";
  c.strokeStyle = iron;
  c.lineWidth = s * 0.14;
  c.beginPath();
  c.moveTo(x - s * 0.8, y - s * 0.1);
  c.lineTo(x + s * 0.7, y + s * 0.15);
  c.moveTo(x + s * 0.7, y + s * 0.15);
  c.quadraticCurveTo(x + s * 0.95, y - s * 0.3, x + s * 0.6, y - s * 0.55);
  c.moveTo(x + s * 0.7, y + s * 0.15);
  c.quadraticCurveTo(x + s * 0.9, y + s * 0.55, x + s * 0.5, y + s * 0.6);
  c.moveTo(x - s * 0.55, y - s * 0.35);
  c.lineTo(x - s * 0.45, y + s * 0.15);
  c.stroke();
  c.strokeStyle = rust;
  c.lineWidth = s * 0.06;
  c.stroke();
  c.strokeStyle = "rgba(170,190,180,0.4)";
  c.lineWidth = 1;
  c.beginPath();
  c.arc(x - s * 0.95, y - s * 0.13, s * 0.12, 0, TAU);
  c.stroke();
  // The chain, link by link, trailing off.
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const cx = x - s * 1.05 - i * s * 0.14,
      cy = y - s * 0.1 + Math.sin(t * 4) * s * 0.25 + t * s * 0.4;
    ellipse(c, cx, cy, s * 0.08, s * 0.05, i % 2 ? 0.4 : -0.4);
    c.strokeStyle = i % 3 ? iron : rust;
    c.lineWidth = 1.8;
    c.stroke();
  }
}

// ───────────────────────────── life ─────────────────────────────

export function fish(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  a: number,
  body: string,
  belly?: string,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(s, 0);
  c.quadraticCurveTo(s * 0.2, -s * 0.48, -s * 0.6, -s * 0.05);
  c.lineTo(-s * 1.1, -s * 0.4);
  c.lineTo(-s * 0.95, 0);
  c.lineTo(-s * 1.1, s * 0.4);
  c.lineTo(-s * 0.6, s * 0.05);
  c.quadraticCurveTo(s * 0.2, s * 0.48, s, 0);
  c.fillStyle = body;
  c.fill();
  if (belly) {
    c.beginPath();
    c.ellipse(s * 0.15, -s * 0.12, s * 0.5, s * 0.12, 0, 0, TAU);
    c.fillStyle = belly;
    c.fill();
  }
  c.restore();
}

/** A school of small fish streaming along a curve. */
export function school(
  c: Ctx,
  shadow: Ctx | null,
  r: () => number,
  x: number,
  y: number,
  a: number,
  n: number,
  s: number,
  body: string,
  belly: string,
) {
  const h = 46;
  for (let i = 0; i < n; i++) {
    const t = r() * 2 - 1,
      u = (r() - 0.5) * 2;
    const px = x + Math.cos(a) * t * n * 4 - Math.sin(a) * u * n * 1.6,
      py = y + Math.sin(a) * t * n * 4 + Math.cos(a) * u * n * 1.6 * K;
    const aa = a + Math.sin(t * 2) * 0.25 + (r() - 0.5) * 0.15;
    const ss = s * (0.8 + r() * 0.4);
    if (shadow) fish(shadow, px + SUN.x * h + 10, py + h * 0.5, ss, aa, "#000");
    else fish(c, px, py, ss, aa, body, belly);
  }
}

export function manta(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  a: number,
  col: string,
  edge?: string,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(s * 0.55, 0);
  c.quadraticCurveTo(s * 0.3, -s * 0.2, s * 0.05, -s * 0.95);
  c.quadraticCurveTo(-s * 0.15, -s * 0.4, -s * 0.45, -s * 0.1);
  c.lineTo(-s * 1.4, 0);
  c.lineTo(-s * 0.45, s * 0.1);
  c.quadraticCurveTo(-s * 0.15, s * 0.4, s * 0.05, s * 0.95);
  c.quadraticCurveTo(s * 0.3, s * 0.2, s * 0.55, 0);
  c.fillStyle = col;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = 1.5;
    c.stroke();
    c.beginPath();
    c.moveTo(s * 0.5, -s * 0.06);
    c.lineTo(s * 0.68, -s * 0.12);
    c.moveTo(s * 0.5, s * 0.06);
    c.lineTo(s * 0.68, s * 0.12);
    c.stroke();
  }
  c.restore();
}

export function turtle(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  a: number,
  shadow = false,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const fl = shadow ? "#000" : "#6f8a5a";
  c.fillStyle = fl;
  for (const [fx, fy, rot, l] of [
    [s * 0.45, -s * 0.5, -0.7, 0.8],
    [s * 0.45, s * 0.5, 0.7, 0.8],
    [-s * 0.55, -s * 0.38, -2.4, 0.45],
    [-s * 0.55, s * 0.38, 2.4, 0.45],
  ] as const) {
    ellipse(c, fx, fy, s * l * 0.55, s * 0.16, rot);
    c.fill();
  }
  ellipse(c, s * 0.85, 0, s * 0.22, s * 0.18);
  c.fill();
  ellipse(c, 0, 0, s * 0.75, s * 0.58);
  if (shadow) {
    c.fill();
    c.restore();
    return;
  }
  const g = c.createRadialGradient(-s * 0.2, -s * 0.2, s * 0.1, 0, 0, s * 0.8);
  g.addColorStop(0, "#a58c5a");
  g.addColorStop(1, "#4f4a2c");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(40,36,20,0.6)";
  c.lineWidth = 1.2;
  c.beginPath();
  for (const [px, py] of [
    [0, 0],
    [s * 0.38, -s * 0.2],
    [s * 0.38, s * 0.2],
    [-s * 0.38, -s * 0.2],
    [-s * 0.38, s * 0.2],
  ]) {
    c.moveTo(px + s * 0.17, py);
    c.ellipse(px, py, s * 0.17, s * 0.14, 0, 0, TAU);
  }
  c.stroke();
  c.restore();
}

// ───────────────────────────── light ─────────────────────────────

/**
 * A web of caustic lines (a jittered grid joined by curves); alpha(x, y)
 * shapes it. Strokes go into a few Path2Ds by strength, so it stays cheap.
 */
export function causticNet(
  c: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  cell: number,
  seed: number,
  alpha: (x: number, y: number) => number,
  width: number,
  rgb = "220,250,236",
) {
  const r = rng(seed);
  const cols = Math.ceil((x1 - x0) / cell) + 1,
    rows = Math.ceil((y1 - y0) / cell) + 1;
  const px = new Float32Array(cols * rows),
    py = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      px[j * cols + i] = x0 + i * cell + (r() - 0.5) * cell * 0.85;
      py[j * cols + i] = y0 + (j * cell + (r() - 0.5) * cell * 0.85) * 0.8;
    }
  const B = 6;
  const paths = Array.from({ length: B }, () => new Path2D());
  let top = 0;
  const link = (a: number, b: number) => {
    const mx = (px[a] + px[b]) / 2,
      my = (py[a] + py[b]) / 2;
    const al = alpha(mx, my);
    if (al <= 0.004) return;
    top = Math.max(top, al);
    const k = Math.min(B - 1, Math.floor((al / 0.25) * B));
    const p = paths[k];
    p.moveTo(px[a], py[a]);
    p.quadraticCurveTo(
      mx + (r() - 0.5) * cell * 0.5,
      my + (r() - 0.5) * cell * 0.4,
      px[b],
      py[b],
    );
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const p = j * cols + i;
      if (i + 1 < cols) link(p, p + 1);
      if (j + 1 < rows) link(p, p + cols);
    }
  c.save();
  c.globalCompositeOperation = "screen";
  c.lineCap = "round";
  c.lineJoin = "round";
  c.lineWidth = width;
  for (let k = 0; k < B; k++) {
    c.strokeStyle = `rgba(${rgb},${((k + 0.5) / B) * 0.25})`;
    c.stroke(paths[k]);
  }
  c.restore();
}

/**
 * The reef rock a bommie grows on: an irregular low mound of old coral,
 * lit on its upper left, pitted with polyps and crusted with algae.
 */
export function reefMound(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  R: number,
  base: RGB,
) {
  const pts: Pt[] = [];
  const n = 18;
  const ph = r() * TAU,
    ph2 = r() * TAU,
    sx = 0.8 + r() * 0.5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const k =
      (0.74 +
        Math.sin(a * 2 + ph) * 0.14 +
        Math.sin(a * 5 + ph2) * 0.1 +
        r() * 0.12) *
      (Math.abs(Math.cos(a)) * (sx - 1) + 1);
    pts.push([x + Math.cos(a) * R * k, y + Math.sin(a) * R * K * k]);
  }
  const z = 5 + R * 0.04;
  // Its side (seen at the front), then the lit top.
  c.save();
  c.translate(0, 0);
  poly(c, pts);
  c.fillStyle = css(mix(base, [10, 30, 36], 0.35));
  c.fill();
  c.restore();
  const top = pts.map(([px, py]) => [x + (px - x) * 0.94, py - z] as Pt);
  poly(c, top);
  const g = c.createLinearGradient(
    x - R,
    y - R * K - z,
    x + R * 0.6,
    y + R * K,
  );
  g.addColorStop(0, css(mix(base, [235, 240, 210], 0.28)));
  g.addColorStop(0.6, css(base));
  g.addColorStop(1, css(mix(base, [10, 30, 36], 0.4)));
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  // Pits, polyps and patches of turf algae and pink crust.
  for (let i = 0; i < R * 0.5; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()) * R;
    const px = x + Math.cos(a) * d,
      py = y - z + Math.sin(a) * d * K;
    const k = r();
    ellipse(c, px, py, 2 + r() * 4, 1.5 + r() * 2.5);
    c.fillStyle =
      k < 0.4
        ? "rgba(20,40,40,0.35)"
        : k < 0.7
          ? "rgba(110,150,80,0.45)"
          : k < 0.85
            ? "rgba(214,140,170,0.45)"
            : "rgba(240,236,210,0.35)";
    c.fill();
  }
  c.restore();
}

/** A far reef head seen through deep water: a real shape, lit on its upper left. */
export function farMound(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  water: RGB,
) {
  const pts: Pt[] = [];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const k = 0.7 + r() * 0.45;
    pts.push([
      x + Math.cos(a) * s * k * 1.3,
      y + Math.sin(a) * s * K * k - (Math.sin(a) < 0 ? s * 0.25 : 0),
    ]);
  }
  const dark = mix(water, [6, 24, 40], 0.22);
  poly(c, pts);
  c.fillStyle = css(dark, 0.8);
  c.fill();
  // Lit upper-left rim.
  c.save();
  poly(c, pts);
  c.clip();
  c.translate(5, 5);
  poly(c, pts);
  c.strokeStyle = css(mix(water, [200, 240, 230], 0.22), 0.7);
  c.lineWidth = 10;
  c.stroke();
  c.restore();
  // Coral silhouettes on top.
  c.strokeStyle = css(mix(dark, water, 0.4));
  c.lineCap = "round";
  c.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const bx = x + (r() - 0.5) * s * 1.6,
      by = y - s * 0.2 + (r() - 0.5) * s * 0.3;
    c.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + (k - 1) * 0.6;
      c.moveTo(bx, by);
      c.lineTo(bx + Math.cos(a) * s * 0.3, by + Math.sin(a) * s * 0.3);
    }
    c.stroke();
  }
}

/**
 * Draw into a layer at a fraction q of the canvas's resolution (same world
 * transform), then lay it over with `composite`: soft light costs a quarter.
 */
export function lowRes(
  c: Ctx,
  q: number,
  draw: (l: Ctx) => void,
  composite: GlobalCompositeOperation = "source-over",
  alpha = 1,
) {
  const t = c.getTransform();
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(c.canvas.width * q);
  cv.height = Math.ceil(c.canvas.height * q);
  const l = cv.getContext("2d")!;
  l.setTransform(t.a * q, t.b * q, t.c * q, t.d * q, t.e * q, t.f * q);
  draw(l);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = composite;
  c.globalAlpha = alpha;
  c.imageSmoothingEnabled = true;
  c.drawImage(cv, 0, 0, c.canvas.width, c.canvas.height);
  c.restore();
  cv.width = cv.height = 0;
}

export { CORALS, ROCK, MOSS, valueNoise, fbm };
