/**
 * Lumiwick's Sky Terrace: a terrace of dressed basalt raised high over a
 * volcanic field. The court is laid in slabs (a rosette round the ritual
 * circle, a calm band under its bronze inlay, running courses outside, a
 * kerb at the walls) with dim embers in the joints, ash, soot and cooled
 * lava veins. A parapet of black stone with hot cracks rings it, with
 * candle niches carved in its top and braziers on its piers (Lumiwick is a
 * candle spirit). Past the parapet: the terrace's ash-dusted apron with
 * candle clusters and offering urns, then a cliff of basalt columns down to
 * the field: lava rivers with crust plates, obsidian spires, basalt column
 * clusters, wax-drip candle formations, vents and drifting smoke.
 *
 * Everything inside the court rectangle is flat floor decor; everything
 * that stands up stands outside it.
 */
import {
  type Ctx,
  type Part,
  type WorldPainter,
  type RGB,
  W,
  H,
  WORLD,
  rng,
  hex,
  css,
  mix,
  ramp,
  clamp01,
  valueNoise,
  fbm,
  ring,
  vignette,
} from "./kit";
import {
  K,
  SUN,
  ellipse,
  poly,
  hull,
  shadowLayer,
  glow,
  blob,
  texture,
  textureStages,
  speckle,
  drum,
  layer,
} from "./brush";

const EDGE = hex("#170b08");
const TAU = Math.PI * 2;

// ───────────────────────────── small helpers ─────────────────────────────

function h2(i: number, j: number, s: number) {
  let h = (i * 374761393 + j * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Cellular noise: distances to the nearest and second-nearest feature point. */
function cellular(x: number, y: number, size: number, seed: number) {
  const gx = x / size,
    gy = y / size;
  const ix = Math.floor(gx),
    iy = Math.floor(gy);
  let f1 = 9,
    f2 = 9;
  for (let dj = -1; dj <= 1; dj++)
    for (let di = -1; di <= 1; di++) {
      const cx = ix + di,
        cy = iy + dj;
      const px = cx + 0.12 + 0.76 * h2(cx, cy, seed),
        py = cy + 0.12 + 0.76 * h2(cx, cy, seed + 7);
      const d = Math.hypot(gx - px, gy - py);
      if (d < f1) {
        f2 = f1;
        f1 = d;
      } else if (d < f2) f2 = d;
    }
  return [f1 * size, f2 * size] as const;
}
const add = (a: RGB, b: RGB, k: number): RGB => [
  Math.min(255, a[0] + b[0] * k),
  Math.min(255, a[1] + b[1] * k),
  Math.min(255, a[2] + b[2] * k),
];
/** Distance from a point outside the court to the court rectangle. */
const outside = (x: number, y: number) =>
  Math.hypot(Math.max(0, -x, x - W), Math.max(0, -y, y - H));
/** Distance from a point in the court to its nearest edge. */
const toEdge = (x: number, y: number) => Math.min(x, y, W - x, H - y);

/** A teardrop flame standing on (x, y), h tall: red outside to cream inside. */
function flame(c: Ctx, x: number, y: number, h: number, w: number, lean = 0) {
  const layers: [number, string][] = [
    [1, "rgba(196,64,18,0.92)"],
    [0.74, "#f08a2a"],
    [0.5, "#ffc35a"],
    [0.26, "#fff0c0"],
  ];
  for (const [f, col] of layers) {
    const lh = h * f,
      lw = w * (0.5 + f * 0.5);
    const by = y - (1 - f) * h * 0.12;
    c.beginPath();
    c.moveTo(x + lean * f, by - lh);
    c.bezierCurveTo(
      x + lw * 0.2 + lean * f * 0.5,
      by - lh * 0.6,
      x + lw * 0.62,
      by - lh * 0.3,
      x + lw * 0.5,
      by - lh * 0.08,
    );
    c.bezierCurveTo(
      x + lw * 0.42,
      by + lw * 0.32,
      x - lw * 0.42,
      by + lw * 0.32,
      x - lw * 0.5,
      by - lh * 0.08,
    );
    c.bezierCurveTo(
      x - lw * 0.62,
      by - lh * 0.32,
      x - lw * 0.12 + lean * f * 0.5,
      by - lh * 0.6,
      x + lean * f,
      by - lh,
    );
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
}

/**
 * A faceted rock: an irregular outline round (x, y) and a crest set toward
 * the upper left, each facet shaded by which way it faces the light.
 */
function rock(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  z: number,
  tone: [RGB, RGB],
  ash = 0,
) {
  const n = 6 + ((r() * 4) | 0);
  const pts: [number, number][] = [];
  const a0 = r() * TAU;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * TAU + (r() - 0.5) * 0.5;
    const rr = s * (0.65 + r() * 0.5);
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * K * 1.1]);
  }
  const px = x - s * (0.12 + r() * 0.2),
    py = y - z - s * 0.1 * r();
  poly(c, pts);
  c.fillStyle = css(tone[1]);
  c.fill();
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i],
      [bx, by] = pts[(i + 1) % n];
    const mx = (ax + bx) / 2 - px,
      my = (ay + by) / 2 - py;
    // How much this facet faces the light (upper left), -1..1.
    const f = -(mx * 0.7 + my * 0.95) / (Math.hypot(mx, my) || 1);
    const lit = clamp01(0.5 + f * 0.55 + (r() - 0.5) * 0.15);
    poly(c, [
      [ax, ay],
      [bx, by],
      [px, py],
    ]);
    c.fillStyle = css(mix(tone[1], tone[0], lit));
    c.fill();
  }
  // Crisp crest edges and a lit rim on the upper-left facets.
  c.strokeStyle = "rgba(255,236,214,0.16)";
  c.lineWidth = Math.max(0.8, s * 0.04);
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i];
    if (ax - px + (ay - py) < 0) {
      c.moveTo(px, py);
      c.lineTo(ax, ay);
    }
  }
  c.stroke();
  if (ash > 0) {
    ellipse(c, px + s * 0.08, py + s * 0.05, s * 0.32, s * 0.18);
    c.fillStyle = `rgba(150,140,132,${ash})`;
    c.fill();
  }
  poly(c, pts);
  c.strokeStyle = "rgba(6,4,4,0.55)";
  c.lineWidth = Math.max(0.7, s * 0.035);
  c.stroke();
}
function rockShadow(s: Ctx, x: number, y: number, sz: number, z: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const px = x + Math.cos(a) * sz * 0.9,
      py = y + Math.sin(a) * sz * K;
    pts.push([px, py], [px + SUN.x * z * 1.6, py + SUN.y * z * 1.6 + 2]);
  }
  poly(s, hull(pts));
  s.fill();
}

// ───────────────────────────── the court's slabs ─────────────────────────────

const CX = 800,
  CY = 450;
/** Rosette ring edges round the ritual circle, then the calm inlay band. */
const ROS = [0, 64, 122, 180, 234];
const ROS_N = [1, 8, 14, 20];
const ROS_OFF = [0, 0.2, 0.05, 0.13];
const BAND: [number, number] = [234, 290];
const BAND_N = 30;
const KB = 36;
const ROWS = 11;
const RH = (H - 2 * KB) / ROWS;

const rowJoints: number[][] = (() => {
  const r = rng(4101);
  const rows: number[][] = [];
  for (let j = 0; j < ROWS; j++) {
    const js = [KB];
    let x = KB - r() * 220;
    for (;;) {
      x += 150 + r() * 200;
      if (x > W - KB - 60) break;
      if (x > KB + 60) js.push(x);
    }
    js.push(W - KB);
    rows.push(js);
  }
  return rows;
})();
const kerbJoints = (len: number, seed: number) => {
  const r = rng(seed);
  const js = [KB];
  let x = KB;
  for (;;) {
    x += 96 + r() * 70;
    if (x > len - KB - 50) break;
    js.push(x);
  }
  js.push(len - KB);
  return js;
};
const KERB_X = kerbJoints(W, 4201);
const KERB_Y = kerbJoints(H, 4202);
const KERB_X2 = kerbJoints(W, 4203);
const KERB_Y2 = kerbJoints(H, 4204);

function seg(js: number[], v: number) {
  let k = 0;
  while (k + 2 < js.length && js[k + 1] <= v) k++;
  return k;
}

/**
 * Which slab a court point lies in: [id, distance to the nearest joint,
 * +1 when that joint is on the slab's lit (upper-left) side, -1 when not].
 */
function slabAt(x: number, y: number): [number, number, number] {
  const dx = x - CX,
    dy = y - CY;
  const r = Math.hypot(dx, dy) || 0.001;
  if (r < BAND[1]) {
    let k = 0;
    let r0: number, r1: number, n: number, off: number;
    if (r >= BAND[0]) {
      r0 = BAND[0];
      r1 = BAND[1];
      n = BAND_N;
      off = 0.07;
      k = 4;
    } else {
      while (k < 3 && r >= ROS[k + 1]) k++;
      r0 = ROS[k];
      r1 = ROS[k + 1];
      n = ROS_N[k];
      off = ROS_OFF[k];
    }
    const ux = dx / r,
      uy = dy / r;
    let best = r1 - r,
      dirx = ux,
      diry = uy,
      id = k * 100;
    if (k > 0 && r - r0 < best) {
      best = r - r0;
      dirx = -ux;
      diry = -uy;
    }
    if (n > 1) {
      const step = TAU / n;
      let a = Math.atan2(dy, dx) + off * step * 3;
      a = ((a % TAU) + TAU) % TAU;
      const s = Math.floor(a / step);
      const w = a - s * step;
      id += s;
      const dl = w * r,
        dr = (step - w) * r;
      if (dl < best) {
        best = dl;
        dirx = uy;
        diry = -ux;
      }
      if (dr < best) {
        best = dr;
        dirx = -uy;
        diry = ux;
      }
    }
    return [id, best, dirx + diry < 0 ? 1 : -1];
  }
  const cand = (d: number, lit: number, cur: [number, number]) =>
    d < cur[0] ? ((cur[0] = d), (cur[1] = lit)) : 0;
  const best: [number, number] = [r - BAND[1], 1];
  // Lit if the circle is up-left of this point.
  best[1] = -dx - dy > 0 ? 1 : -1;
  if (y < KB || y > H - KB) {
    const top = y < KB;
    const js = top ? KERB_X : KERB_X2;
    if (x < KB || x > W - KB) {
      const id = 9000 + (top ? 0 : 2) + (x < KB ? 0 : 1);
      const lx = x < KB ? x : x - (W - KB),
        ly = top ? y : y - (H - KB);
      const b: [number, number] = [lx, 1];
      cand(KB - lx, -1, b);
      cand(ly, 1, b);
      cand(KB - ly, -1, b);
      return [id, b[0], b[1]];
    }
    const k = seg(js, x);
    const ly = top ? y : y - (H - KB);
    const b: [number, number] = [x - js[k], 1];
    cand(js[k + 1] - x, -1, b);
    cand(ly, 1, b);
    cand(KB - ly, -1, b);
    if (r - BAND[1] < b[0]) return [8000 + k, r - BAND[1], best[1]];
    return [(top ? 7000 : 7500) + k, b[0], b[1]];
  }
  if (x < KB || x > W - KB) {
    const left = x < KB;
    const js = left ? KERB_Y : KERB_Y2;
    const k = seg(js, y);
    const lx = left ? x : x - (W - KB);
    const b: [number, number] = [y - js[k], 1];
    cand(js[k + 1] - y, -1, b);
    cand(lx, 1, b);
    cand(KB - lx, -1, b);
    return [(left ? 6000 : 6500) + k, b[0], b[1]];
  }
  const j = Math.min(ROWS - 1, Math.floor((y - KB) / RH));
  const y0 = KB + j * RH;
  const js = rowJoints[j];
  const k = seg(js, x);
  cand(y - y0, 1, best);
  cand(y0 + RH - y, -1, best);
  cand(x - js[k], 1, best);
  cand(js[k + 1] - x, -1, best);
  return [1000 + j * 40 + k, best[0], best[1]];
}

const BASALT: RGB[] = [
  hex("#1c1715"),
  hex("#2a2320"),
  hex("#3a312c"),
  hex("#4a3f39"),
  hex("#5e534a"),
];
const ASH = hex("#7d746d");

/** How warm a joint runs here (0 cold, 1 glowing), dim toward the middle. */
function heatAt(x: number, y: number) {
  const n = valueNoise(x / 130, y / 130, 77);
  const f = valueNoise(x / 34, y / 34, 78);
  const e = toEdge(x, y);
  const mid = 0.35 + 0.65 * clamp01(1 - e / 260);
  return clamp01((n - 0.42) * 2.6) * (0.45 + 0.55 * f) * mid;
}

/** The slabs, in three stages (StagedPaint): a third of their texels each. */
function* courtBase(c: Ctx) {
  yield* textureStages(c, 0, 0, W, H, 2.5, 3, (x, y) => {
    const [id, jd, lit] = slabAt(x, y);
    const tone = h2(id, 3, 91);
    const r = Math.hypot(x - CX, y - CY);
    const calm = r > BAND[0] - 6 && r < BAND[1] + 6 ? 0.45 : 1;
    const mid = fbm(x / 300, y / 300, 51, 2);
    const fine = valueNoise(x / 9, y / 9, 52);
    const grain = valueNoise(x / 3.3, y / 3.3, 53);
    // Mottled basalt: each slab its own tone, cloudy within.
    const blot = valueNoise(x / 46 + id * 3.1, y / 46, 54);
    let v =
      0.47 +
      (tone - 0.5) * 0.34 * calm +
      (mid - 0.5) * 0.3 +
      ((fine - 0.5) * 0.16 + (grain - 0.5) * 0.1 + (blot - 0.5) * 0.12) * calm;
    // Vesicles: gas pits clustered in some slabs.
    const pit = valueNoise(x / 4.6, y / 4.6, 56);
    if (pit > 0.74) v -= (pit - 0.74) * 0.9 * (0.4 + tone) * calm;
    if (r < ROS[1]) v += 0.04 - r / 3000;
    if (calm < 1) v += 0.03;
    // Bevels: the upper-left edge of each slab catches light, the lower-right
    // falls into the joint.
    if (jd < 6) {
      const k = (6 - jd) / 6;
      v += lit > 0 ? k * k * 0.22 : -k * 0.3;
    }
    let col = ramp(BASALT, v);
    // Some slabs run browner, some cooler.
    const hue = h2(id, 9, 92) - 0.5;
    col = [col[0] + hue * 8, col[1] + hue * 2, col[2] - hue * 6];
    // Ash: drifts swept toward the walls and caught in the joints.
    const e = toEdge(x, y);
    const near = clamp01(1 - e / 220);
    const ashN = fbm(x / 170, y / 170, 55, 2);
    let ash =
      clamp01((ashN - 0.5) * 3.2) * (0.18 + 0.82 * near) * (calm < 1 ? 0.3 : 1);
    if (jd < 3.5) ash = Math.max(ash, (1 - heatAt(x, y) * 2) * 0.45);
    col = mix(col, ASH, ash * 0.42);
    // A faint amber breath from the warm joints.
    if (jd < 9) {
      const h = heatAt(x, y) * (calm < 1 ? 0.4 : 1);
      if (h > 0) {
        const k = 1 - jd / 9;
        col = add(col, [62, 26, 4], h * k * k);
      }
    }
    return col;
  });
}

type Line = [number, number][];
/** Every joint line in the court, as polylines (arcs sampled). */
const JOINTS: Line[] = (() => {
  const L: Line[] = [];
  const outC = (x: number, y: number) =>
    Math.hypot(x - CX, y - CY) >= BAND[1] - 0.5;
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8));
    let cur: Line = [];
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n,
        y = y0 + ((y1 - y0) * i) / n;
      if (outC(x, y)) cur.push([x, y]);
      else if (cur.length) {
        if (cur.length > 1) L.push(cur);
        cur = [];
      }
    }
    if (cur.length > 1) L.push(cur);
  };
  for (let j = 0; j <= ROWS; j++) line(KB, KB + j * RH, W - KB, KB + j * RH);
  rowJoints.forEach((js, j) => {
    for (const x of js) line(x, KB + j * RH, x, KB + (j + 1) * RH);
  });
  for (const x of KERB_X) line(x, 0, x, KB);
  for (const x of KERB_X2) line(x, H - KB, x, H);
  for (const y of KERB_Y) line(0, y, KB, y);
  for (const y of KERB_Y2) line(W - KB, y, W, y);
  const arc = (rad: number) => {
    const n = Math.ceil((TAU * rad) / 8);
    const pts: Line = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      pts.push([CX + Math.cos(a) * rad, CY + Math.sin(a) * rad]);
    }
    L.push(pts);
  };
  for (let k = 1; k < ROS.length; k++) arc(ROS[k]);
  arc(BAND[1]);
  const radials = (r0: number, r1: number, n: number, off: number) => {
    const step = TAU / n;
    for (let s = 0; s < n; s++) {
      const a = s * step - off * step * 3;
      L.push([
        [CX + Math.cos(a) * r0, CY + Math.sin(a) * r0],
        [CX + Math.cos(a) * r1, CY + Math.sin(a) * r1],
      ]);
    }
  };
  for (let k = 1; k < 4; k++) radials(ROS[k], ROS[k + 1], ROS_N[k], ROS_OFF[k]);
  radials(BAND[0], BAND[1], BAND_N, 0.07);
  return L;
})();

function courtJoints(c: Ctx) {
  c.lineCap = "round";
  c.lineJoin = "round";
  // The gap: a dark line.
  c.strokeStyle = "rgba(14,9,7,0.82)";
  c.lineWidth = 2.2;
  c.beginPath();
  for (const l of JOINTS) {
    c.moveTo(l[0][0], l[0][1]);
    for (let i = 1; i < l.length; i++) c.lineTo(l[i][0], l[i][1]);
  }
  c.stroke();
  // Embers in the joints: short runs along warm stretches, in four strengths.
  const runs: Line[][] = [[], [], [], []];
  for (const l of JOINTS) {
    for (let i = 0; i < l.length - 1; i++) {
      const [ax, ay] = l[i],
        [bx, by] = l[i + 1];
      const mx = (ax + bx) / 2,
        my = (ay + by) / 2;
      const rr = Math.hypot(mx - CX, my - CY);
      let h = heatAt(mx, my);
      if (rr > BAND[0] - 4 && rr < BAND[1] + 4) h *= 0.35;
      const lv = Math.floor(h * 5) - 1;
      if (lv >= 0) {
        const q = Math.min(3, lv);
        // Split long pieces so runs flicker rather than glow solid.
        runs[q].push([
          [ax, ay],
          [bx, by],
        ]);
      }
    }
  }
  c.save();
  c.globalCompositeOperation = "lighter";
  runs.forEach((list, q) => {
    if (!list.length) return;
    const a = 0.12 + q * 0.1;
    c.beginPath();
    for (const l of list) {
      c.moveTo(l[0][0], l[0][1]);
      c.lineTo(l[1][0], l[1][1]);
    }
    c.strokeStyle = `rgba(190,84,20,${a * 0.35})`;
    c.lineWidth = 5;
    c.stroke();
    c.strokeStyle = `rgba(220,124,44,${a})`;
    c.lineWidth = 1.3;
    c.stroke();
  });
  c.restore();
  // Ash caught along the lit lip of each joint (fine broken highlight).
  c.strokeStyle = "rgba(150,138,128,0.10)";
  c.lineWidth = 1;
  c.beginPath();
  for (const l of JOINTS) {
    c.moveTo(l[0][0] + 1.6, l[0][1] + 1.6);
    for (let i = 1; i < l.length; i++) c.lineTo(l[i][0] + 1.6, l[i][1] + 1.6);
  }
  c.stroke();
}

/** Where floor marks may go: not on the calm inlay band. */
const offBand = (x: number, y: number, pad = 0) => {
  const r = Math.hypot(x - CX, y - CY);
  return r < BAND[0] - 14 - pad || r > BAND[1] + 14 + pad;
};

function courtMarks(c: Ctx) {
  const r = rng(4301);
  // Cooled lava veins: dark glassy threads wandering through the stone.
  c.lineCap = "round";
  c.lineJoin = "round";
  for (let i = 0; i < 9; i++) {
    let x = 60 + r() * (W - 120),
      y = 60 + r() * (H - 120);
    let a = r() * TAU;
    const pts: Line = [];
    const n = 18 + ((r() * 22) | 0);
    for (let k = 0; k < n; k++) {
      a += (r() - 0.5) * 0.8;
      x += Math.cos(a) * 11;
      y += Math.sin(a) * 11 * 0.8;
      if (x < 20 || x > W - 20 || y < 20 || y > H - 20) break;
      pts.push([x, y]);
    }
    const parts: Line[] = [];
    let cur: Line = [];
    for (const p of pts) {
      if (offBand(p[0], p[1]) && Math.hypot(p[0] - CX, p[1] - CY) > 70)
        cur.push(p);
      else if (cur.length) {
        parts.push(cur);
        cur = [];
      }
    }
    if (cur.length) parts.push(cur);
    for (const p of parts) {
      if (p.length < 3) continue;
      const path = (dx: number, dy: number) => {
        c.beginPath();
        c.moveTo(p[0][0] + dx, p[0][1] + dy);
        for (let k = 1; k < p.length; k++) c.lineTo(p[k][0] + dx, p[k][1] + dy);
      };
      const w = 2.6 + r() * 3;
      path(0, 0);
      c.strokeStyle = "rgba(96,46,22,0.07)";
      c.lineWidth = w + 8;
      c.stroke();
      c.strokeStyle = "rgba(14,10,9,0.26)";
      c.lineWidth = w + 1.5;
      c.stroke();
      c.strokeStyle = "rgba(6,5,6,0.3)";
      c.lineWidth = w * 0.5;
      c.stroke();
      path(-0.8, -0.8);
      c.strokeStyle = "rgba(170,160,170,0.12)";
      c.lineWidth = 0.7;
      c.stroke();
    }
  }
  // Chipped corners where joints meet, and hairline cracks across some slabs.
  const chips: [number, number][] = [];
  rowJoints.forEach((js, j) => {
    for (const x of js.slice(1, -1))
      chips.push([x, KB + j * RH], [x, KB + (j + 1) * RH]);
  });
  for (const [x, y] of chips) {
    if (
      !offBand(x, y, 10) ||
      Math.hypot(x - CX, y - CY) < BAND[1] + 10 ||
      r() < 0.45
    )
      continue;
    const sx = r() < 0.5 ? -1 : 1,
      sy = r() < 0.5 ? -1 : 1;
    const a = 4 + r() * 7,
      b = 3 + r() * 6;
    poly(c, [
      [x, y],
      [x + sx * a, y + sy * 0.8],
      [x + sx * a * 0.5, y + sy * b * 0.6],
      [x + sx * 0.8, y + sy * b],
    ]);
    c.fillStyle = "rgba(10,7,6,0.5)";
    c.fill();
    c.strokeStyle = sy > 0 ? "rgba(160,146,136,0.22)" : "rgba(4,3,3,0.3)";
    c.lineWidth = 0.8;
    c.stroke();
  }
  for (let i = 0; i < 34; i++) {
    let x = 50 + r() * (W - 100),
      y = 50 + r() * (H - 100);
    if (!offBand(x, y, 30) || Math.hypot(x - CX, y - CY) < 80) continue;
    const pts: Line = [[x, y]];
    let a = r() * TAU;
    for (let k = 0; k < 5 + r() * 6; k++) {
      a += (r() - 0.5) * 1.3;
      x += Math.cos(a) * (6 + r() * 10);
      y += Math.sin(a) * (6 + r() * 10);
      pts.push([x, y]);
    }
    for (const [dx, dy, col] of [
      [0.9, 0.9, "rgba(170,156,146,0.14)"],
      [0, 0, "rgba(8,5,4,0.55)"],
    ] as const) {
      c.beginPath();
      c.moveTo(pts[0][0] + dx, pts[0][1] + dy);
      for (const [px, py] of pts.slice(1)) c.lineTo(px + dx, py + dy);
      c.strokeStyle = col;
      c.lineWidth = 0.9;
      c.stroke();
    }
  }
  // Scorch marks: soot blooms with ragged edges and a few streaks.
  const spots: [number, number][] = [
    [260, 180],
    [1330, 210],
    [430, 720],
    [1240, 700],
    [1430, 470],
    [150, 470],
    [800, 90],
    [820, 810],
  ];
  for (const [sx, sy] of spots) {
    const R = 46 + r() * 40;
    for (let k = 0; k < 7; k++) {
      const a = r() * TAU,
        d = r() * R * 0.5;
      blob(
        c,
        sx + Math.cos(a) * d,
        sy + Math.sin(a) * d * K,
        R * (0.4 + r() * 0.5),
        R * (0.4 + r() * 0.5) * K,
        [10, 7, 6],
        0.16,
      );
    }
    c.strokeStyle = "rgba(10,7,6,0.08)";
    for (let k = 0; k < 7; k++) {
      const a = r() * TAU;
      const d0 = R * 0.3,
        d1 = R * (0.8 + r() * 0.7);
      c.lineWidth = 1 + r() * 2.5;
      c.beginPath();
      c.moveTo(sx + Math.cos(a) * d0, sy + Math.sin(a) * d0 * K);
      c.lineTo(sx + Math.cos(a) * d1, sy + Math.sin(a) * d1 * K);
      c.stroke();
    }
  }
  // Wax: drips and pools from the parapet's candles, near the walls.
  for (let i = 0; i < 22; i++) {
    const side = (r() * 4) | 0;
    const t = r(),
      d = 6 + r() * r() * 46;
    const x = side < 2 ? 30 + t * (W - 60) : side === 2 ? d : W - d,
      y = side >= 2 ? 30 + t * (H - 60) : side === 0 ? d : H - d;
    const s = 3 + r() * 9;
    const pts: [number, number][] = [];
    const n = 9;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU;
      const rr = s * (0.7 + r() * 0.5);
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * K]);
    }
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let k = 0; k < n; k++) {
      const p = pts[(k + 1) % n],
        q = pts[k];
      c.quadraticCurveTo(q[0], q[1], (q[0] + p[0]) / 2, (q[1] + p[1]) / 2);
    }
    c.closePath();
    c.fillStyle = "rgba(10,7,5,0.22)";
    c.save();
    c.translate(1, 1.5);
    c.fill();
    c.restore();
    c.fillStyle = "rgba(142,122,90,0.6)";
    c.fill();
    ellipse(c, x - s * 0.25, y - s * 0.2 * K, s * 0.45, s * 0.22);
    c.fillStyle = "rgba(186,166,128,0.3)";
    c.fill();
    for (let k = 0; k < 3; k++) {
      ellipse(
        c,
        x + (r() - 0.5) * s * 4,
        y + (r() - 0.5) * s * 2.4,
        0.8 + r() * 1.8,
        0.6 + r() * 1.1,
      );
      c.fillStyle = "rgba(142,122,90,0.45)";
      c.fill();
    }
  }
  // Fallen ember flecks by the warm joints near the walls.
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 700; i++) {
    const x = r() * W,
      y = r() * H;
    const h = heatAt(x, y);
    if (h < 0.25 || !offBand(x, y)) continue;
    c.fillStyle = `rgba(230,120,40,${0.12 + h * 0.3})`;
    c.fillRect(x, y, 1.2 + r() * 1.2, 1 + r());
  }
  c.restore();
  // Pores and grit.
  speckle(
    c,
    r,
    0,
    0,
    W,
    H,
    16000,
    "rgba(150,138,128,0.16)",
    "rgba(6,4,4,0.32)",
    1.1,
  );
  // Fine ash dust, thickest by the walls.
  for (let i = 0; i < 5000; i++) {
    const x = r() * W,
      y = r() * H;
    if (r() > 1.15 - toEdge(x, y) / 300) continue;
    c.fillStyle = "rgba(170,160,150,0.14)";
    c.fillRect(x, y, 1 + r() * 1.5, 1);
  }
  // Wear: years of feet have dulled a path round the ritual circle.
  c.save();
  c.globalCompositeOperation = "soft-light";
  const g = c.createRadialGradient(CX - 120, CY - 90, 60, CX, CY, 760);
  g.addColorStop(0, "rgba(255,236,210,0.22)");
  g.addColorStop(1, "rgba(255,236,210,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
  // Faint bronze sun-and-flame marks inlaid in the four kerb corners.
  for (const [mx, my] of [
    [KB / 2, KB / 2],
    [W - KB / 2, KB / 2],
    [KB / 2, H - KB / 2],
    [W - KB / 2, H - KB / 2],
  ]) {
    c.strokeStyle = "rgba(170,122,66,0.4)";
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(mx, my, 10, 0, TAU);
    c.stroke();
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      c.moveTo(mx + Math.cos(a) * 12, my + Math.sin(a) * 12);
      c.lineTo(mx + Math.cos(a) * 15, my + Math.sin(a) * 15);
    }
    c.stroke();
    c.beginPath();
    c.moveTo(mx, my - 6);
    c.quadraticCurveTo(mx + 4, my, mx, my + 4);
    c.quadraticCurveTo(mx - 4, my, mx, my - 6);
    c.fillStyle = "rgba(170,122,66,0.35)";
    c.fill();
  }
}

/** Brazier piers on the parapet (centre of each pier's footprint). */
const PA = 54;
const PIERS: { x: number; y: number }[] = [
  { x: -PA / 2, y: -PA / 2 },
  { x: W + PA / 2, y: -PA / 2 },
  { x: -PA / 2, y: H + PA / 2 },
  { x: W + PA / 2, y: H + PA / 2 },
  { x: 400, y: -PA / 2 },
  { x: 800, y: -PA / 2 },
  { x: 1200, y: -PA / 2 },
  { x: 400, y: H + PA / 2 },
  { x: 800, y: H + PA / 2 },
  { x: 1200, y: H + PA / 2 },
  { x: -PA / 2, y: 450 },
  { x: W + PA / 2, y: 450 },
];

function courtLight(c: Ctx) {
  // The parapet's shadow along the top and left, a little at the foot of all four walls.
  const top = c.createLinearGradient(0, 0, 0, 70);
  top.addColorStop(0, "rgba(8,4,3,0.5)");
  top.addColorStop(1, "rgba(8,4,3,0)");
  c.fillStyle = top;
  c.fillRect(0, 0, W, 70);
  const left = c.createLinearGradient(0, 0, 54, 0);
  left.addColorStop(0, "rgba(8,4,3,0.42)");
  left.addColorStop(1, "rgba(8,4,3,0)");
  c.fillStyle = left;
  c.fillRect(0, 0, 54, H);
  const rb = c.createLinearGradient(W, 0, W - 24, 0);
  rb.addColorStop(0, "rgba(8,4,3,0.3)");
  rb.addColorStop(1, "rgba(8,4,3,0)");
  c.fillStyle = rb;
  c.fillRect(W - 24, 0, 24, H);
  const bb = c.createLinearGradient(0, H, 0, H - 20);
  bb.addColorStop(0, "rgba(8,4,3,0.3)");
  bb.addColorStop(1, "rgba(8,4,3,0)");
  c.fillStyle = bb;
  c.fillRect(0, H - 20, W, 20);
  // Brazier light spilling over the parapet onto the kerb: dim amber pools at the edges.
  for (const p of PIERS) glow(c, p.x, p.y, 170, 170 * K, [200, 110, 50], 0.12);
  // A quiet darkening toward the walls keeps the middle the brightest, calmest part.
  const v = c.createRadialGradient(CX, CY, 360, CX, CY, 980);
  v.addColorStop(0, "rgba(10,6,5,0)");
  v.addColorStop(1, "rgba(10,6,5,0.28)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
}

function* court(c: Ctx) {
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.clip();
  yield* courtBase(c);
  courtJoints(c);
  yield;
  courtMarks(c);
  courtLight(c);
  c.restore();
}

// ───────────────────────────── the volcanic field ─────────────────────────────

/** The terrace's outer edge (ring offset), corner rounding, and cliff height. */
const T = 200;
const TR = 0.5;
const CL = 150;
/** Is a world point under the terrace or its cliff (with a margin)? */
const underTerrace = (x: number, y: number, m = 0) =>
  x > -T - m && x < W + T + m && y > -T - m && y < H + T + CL + m;
/** Distance from a point to the terrace's foot on the field. */
const fromTerrace = (x: number, y: number) =>
  Math.hypot(
    Math.max(0, -T - x, x - W - T),
    Math.max(0, -T - y, y - H - T - CL),
  );

/** 0 at a lava river's centre line, rising away from it. */
function riverAt(x: number, y: number) {
  const wx = x + (fbm(x / 520, y / 520, 601, 3) - 0.5) * 520,
    wy = y + (fbm(x / 520, y / 520, 602, 3) - 0.5) * 520;
  return Math.abs(fbm(wx / 1050, wy / 1050, 603, 3) - 0.5);
}
const RIVER_W = 0.032;
/** How strongly a river can run here: they bend away from the cliff's foot. */
const riverRoom = (x: number, y: number) =>
  clamp01((fromTerrace(x, y) - 50) / 160);

const ROCK: RGB[] = [
  hex("#0f0c0b"),
  hex("#1b1513"),
  hex("#29201d"),
  hex("#372b26"),
  hex("#4a3c35"),
];
const LAVA: RGB[] = [
  hex("#5a1206"),
  hex("#a82a0a"),
  hex("#e8601a"),
  hex("#ffa63a"),
  hex("#ffe08a"),
];

const FCELL = 9;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The lava field: its texels in three stages, then its rivers (StagedPaint). */
function* field(c: Ctx) {
  const { x, y, width, height } = WORLD;
  const tw = Math.ceil(width / FCELL),
    th = Math.ceil(height / FCELL);
  // The river level at each texel (1 at a river's edge, below 1 inside),
  // kept for the vector pass that draws the edges and the crust.
  const vn = new Float32Array(tw * th).fill(9);
  yield* textureStages(c, x, y, width, height, FCELL, 3, (wx, wy) => {
    if (underTerrace(wx, wy, -12)) return [24, 18, 16];
    const n = fbm(wx / 260, wy / 260, 611, 3);
    const fine = valueNoise(wx / 14, wy / 14, 612);
    // Ropy pahoehoe flows: long soft ridges across the rock.
    const rope =
      0.5 +
      0.5 *
        Math.sin((wx * 0.6 + wy) / 9 + fbm(wx / 180, wy / 180, 613, 2) * 22);
    let col = ramp(
      ROCK,
      0.35 + (n - 0.5) * 0.7 + (fine - 0.5) * 0.25 + (rope - 0.5) * 0.12,
    );
    // Ash drifts.
    const ashN = fbm(wx / 330, wy / 330, 614, 3);
    const ash = clamp01((ashN - 0.56) * 3) * (0.6 + fine * 0.4);
    col = mix(col, hex("#5c534e"), ash * 0.55);
    // Cooling joints: a coarse polygon network of dark cracks with a lit lip.
    const cw = (n - 0.5) * 90;
    const [c1, c2] = cellular(wx + cw, wy - cw * 0.7, 130, 615);
    const cg = c2 - c1;
    if (cg < 12)
      col = mix(col, hex("#0a0706"), smooth(12, 4, cg) * 0.5 * (0.5 + fine));
    else if (cg < 20) col = add(col, [36, 30, 26], smooth(20, 12, cg) * 0.22);
    const room = riverRoom(wx, wy);
    if (room > 0) {
      const v = riverAt(wx, wy);
      const rw = RIVER_W * room;
      const q = v / rw;
      const i = Math.round((wx - x - FCELL / 2) / FCELL),
        j = Math.round((wy - y - FCELL / 2) / FCELL);
      vn[j * tw + i] = q;
      if (q < 2.2) {
        // Glassy black bank, lit from the river, then the heat on the rock.
        const bank = smooth(1.9, 1.05, q);
        col = mix(col, hex("#0c0908"), bank * 0.55);
        col = add(col, [170, 56, 14], bank * 0.4);
        // The glowing bed (the crust plates are drawn over it as shapes).
        const bed = smooth(1.15, 0.8, q);
        if (bed > 0) {
          const m = clamp01(1 - q);
          const heat =
            0.42 + m * 0.4 + (valueNoise(wx / 70, wy / 70, 621) - 0.5) * 0.25;
          col = mix(col, ramp(LAVA, heat), bed);
        }
      }
      const hk = clamp01(1 - (v - rw) / 0.09) * room;
      if (q >= 1) col = add(col, [110, 34, 6], hk * hk * 0.45);
    }
    // Thin glowing cracks in the rock.
    const cr = Math.abs(fbm(wx / 230, wy / 230, 630, 3) - 0.5);
    const crMask = clamp01((valueNoise(wx / 400, wy / 400, 631) - 0.5) * 4);
    if (cr < 0.02 && crMask > 0) {
      const k =
        smooth(0.02, 0.003, cr) * crMask * clamp01(fromTerrace(wx, wy) / 120);
      col = mix(col, hex("#c8561a"), k * 0.5);
    }
    // Haze: far rock sinks into smoke.
    const far = clamp01((fromTerrace(wx, wy) - 420) / 900);
    col = mix(col, hex("#2a1b16"), far * 0.4);
    return col;
  });
  yield;
  rivers(c, vn, tw, th);
}

/**
 * The rivers as shapes: their outline traced from the level grid (marching
 * squares, so the edge is a smooth line, not texels), crust plates as
 * rounded polygons clipped to it over the glowing bed, and the bank's lip
 * and glow stroked along the outline.
 */
function rivers(c: Ctx, vn: Float32Array, tw: number, th: number) {
  const ox = WORLD.x + FCELL / 2,
    oy = WORLD.y + FCELL / 2;
  const L = 1;
  const inside = new Path2D();
  const edge = new Path2D();
  for (let j = 0; j < th - 1; j++) {
    let run = -1;
    const flush = (i: number) => {
      if (run >= 0)
        inside.rect(ox + run * FCELL, oy + j * FCELL, (i - run) * FCELL, FCELL);
      run = -1;
    };
    for (let i = 0; i < tw - 1; i++) {
      const a = vn[j * tw + i],
        b = vn[j * tw + i + 1],
        cc = vn[(j + 1) * tw + i + 1],
        d = vn[(j + 1) * tw + i];
      const ina = a < L,
        inb = b < L,
        inc = cc < L,
        ind = d < L;
      if (!ina && !inb && !inc && !ind) {
        flush(i);
        continue;
      }
      const x0 = ox + i * FCELL,
        y0 = oy + j * FCELL,
        x1 = x0 + FCELL,
        y1 = y0 + FCELL;
      if (ina && inb && inc && ind) {
        if (run < 0) run = i;
        continue;
      }
      flush(i);
      const corners: [number, number, number, boolean][] = [
        [x0, y0, a, ina],
        [x1, y0, b, inb],
        [x1, y1, cc, inc],
        [x0, y1, d, ind],
      ];
      const pts: [number, number][] = [];
      const cross: [number, number][] = [];
      for (let k = 0; k < 4; k++) {
        const [px, py, pv, pin] = corners[k];
        const [qx, qy, qv, qin] = corners[(k + 1) % 4];
        if (pin) pts.push([px, py]);
        if (pin !== qin) {
          const t = (L - pv) / (qv - pv);
          const p: [number, number] = [px + (qx - px) * t, py + (qy - py) * t];
          pts.push(p);
          cross.push(p);
        }
      }
      inside.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length; k++) inside.lineTo(pts[k][0], pts[k][1]);
      inside.closePath();
      for (let k = 0; k + 1 < cross.length; k += 2) {
        edge.moveTo(cross[k][0], cross[k][1]);
        edge.lineTo(cross[k + 1][0], cross[k + 1][1]);
      }
    }
    flush(tw - 1);
  }
  // Crust plates over the bed: bigger and closer near the banks, the
  // channel opening up hotter along its middle.
  const r = rng(640);
  const S = 58;
  layer(c, (c) => {
    for (let gy = WORLD.y; gy < WORLD.y + WORLD.height; gy += S)
      for (let gx = WORLD.x; gx < WORLD.x + WORLD.width; gx += S) {
        const px = gx + (0.15 + r() * 0.7) * S,
          py = gy + (0.15 + r() * 0.7) * S;
        const rr1 = r(),
          rr2 = r();
        const i = Math.round((px - ox) / FCELL),
          j = Math.round((py - oy) / FCELL);
        if (i < 0 || j < 0 || i >= tw || j >= th) continue;
        const q = vn[j * tw + i];
        if (q > 1.05) continue;
        const m = clamp01(1 - q);
        const rad = S * (0.68 - m * m * m * 0.26) * (0.85 + rr1 * 0.3);
        const n = 7 + ((rr2 * 3) | 0);
        const a0 = r() * TAU,
          stretch = 1 + r() * 0.35;
        const pts: [number, number][] = [];
        for (let k = 0; k < n; k++) {
          const a = a0 + (k / n) * TAU + (r() - 0.5) * 0.4;
          const rk = rad * (0.75 + r() * 0.3);
          pts.push([px + Math.cos(a) * rk * stretch, py + Math.sin(a) * rk]);
        }
        const shape = (k: number) => {
          c.beginPath();
          const f = (p: [number, number]): [number, number] => [
            px + (p[0] - px) * k,
            py + (p[1] - py) * k,
          ];
          const s0 = f(pts[0]),
            sN = f(pts[n - 1]);
          c.moveTo((s0[0] + sN[0]) / 2, (s0[1] + sN[1]) / 2);
          for (let e = 0; e < n; e++) {
            const p = f(pts[e]),
              nq = f(pts[(e + 1) % n]);
            c.quadraticCurveTo(
              p[0],
              p[1],
              (p[0] + nq[0]) / 2,
              (p[1] + nq[1]) / 2,
            );
          }
          c.closePath();
        };
        // A dull red rim glowing just inside the plate's edge, then the crust.
        shape(1);
        c.fillStyle = "#7a240c";
        c.fill();
        shape(0.87);
        const g = c.createLinearGradient(
          px - rad,
          py - rad,
          px + rad,
          py + rad,
        );
        g.addColorStop(0, "#3e281e");
        g.addColorStop(1, "#160e0b");
        c.fillStyle = g;
        c.fill();
        if (rad > 16 && r() < 0.6) {
          c.beginPath();
          c.moveTo(px - rad * 0.4, py - rad * 0.1);
          c.lineTo(px + (r() - 0.5) * rad * 0.3, py + (r() - 0.5) * rad * 0.3);
          c.lineTo(px + rad * 0.45, py + rad * 0.2);
          c.strokeStyle = "rgba(200,70,20,0.5)";
          c.lineWidth = 1.4;
          c.stroke();
        }
      }
    c.strokeStyle = "rgba(255,170,70,0.55)";
    c.lineWidth = 6;
    c.stroke(edge);
    c.globalCompositeOperation = "destination-in";
    c.fillStyle = "#000";
    c.fill(inside);
  });
  // The bank's lip: a glow over the edge, a dark glassy line, a hot inner rim.
  c.save();
  c.lineCap = "round";
  c.globalCompositeOperation = "lighter";
  c.strokeStyle = "rgba(200,70,18,0.22)";
  c.lineWidth = 16;
  c.stroke(edge);
  c.globalCompositeOperation = "source-over";
  c.strokeStyle = "rgba(10,7,6,0.9)";
  c.lineWidth = 5;
  c.stroke(edge);
  c.restore();
}

// Field props, placed once.
type Prop = {
  kind: "cols" | "spire" | "wax" | "rock" | "vent";
  x: number;
  y: number;
  s: number;
  seed: number;
};
const PROPS: Prop[] = (() => {
  const r = rng(7001);
  const out: Prop[] = [];
  const ok = (x: number, y: number, pad: number) =>
    !underTerrace(x, y, pad) &&
    (riverRoom(x, y) === 0 || riverAt(x, y) > RIVER_W * 1.9);
  const place = (
    kind: Prop["kind"],
    n: number,
    pad: number,
    s0: number,
    s1: number,
    maxFar = 1150,
  ) => {
    let tries = 0;
    while (n > 0 && tries++ < n * 40) {
      const x = WORLD.x + 40 + r() * (WORLD.width - 80),
        y = WORLD.y + 60 + r() * (WORLD.height - 100);
      const far = fromTerrace(x, y);
      if (far > maxFar || !ok(x, y, pad)) continue;
      // Denser near the terrace, where the camera looks.
      if (r() > 1.25 - far / maxFar) continue;
      if (
        out.some((p) => Math.hypot(p.x - x, (p.y - y) * 1.4) < (p.s + s1) * 0.9)
      )
        continue;
      out.push({ kind, x, y, s: s0 + r() * (s1 - s0), seed: (r() * 1e6) | 0 });
      n--;
    }
  };
  place("wax", 11, 70, 70, 120);
  place("cols", 16, 60, 90, 160);
  place("spire", 26, 50, 40, 90);
  place("vent", 12, 40, 20, 32);
  place("rock", 120, 20, 8, 34);
  // A second, closer pass: the strip beside the terrace is what phones see most.
  place("cols", 5, 40, 70, 120, 320);
  place("spire", 8, 30, 36, 70, 320);
  place("wax", 3, 50, 60, 90, 360);
  place("rock", 50, 12, 6, 26, 300);
  return out.sort((a, b) => a.y - b.y);
})();

/** A cluster of hexagonal basalt columns of different heights. */
function columnCluster(c: Ctx, p: Prop, shadow?: Ctx) {
  const r = rng(p.seed);
  const cols: { x: number; y: number; rad: number; z: number }[] = [];
  const n = 5 + ((r() * 10) | 0);
  const rad0 = 16 + r() * 10;
  for (let i = 0; i < n; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()) * p.s * 0.6;
    const x = p.x + Math.cos(a) * d,
      y = p.y + Math.sin(a) * d * K;
    if (cols.some((q) => Math.hypot(q.x - x, (q.y - y) / K) < rad0 * 1.7))
      continue;
    const centre = 1 - d / (p.s * 0.6);
    cols.push({
      x,
      y,
      rad: rad0 * (0.85 + r() * 0.3),
      z: 14 + centre * p.s * 0.9 * (0.5 + r() * 0.6),
    });
  }
  cols.sort((a, b) => a.y - b.y);
  const hexPts = (x: number, y: number, rad: number, rot: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = rot + (i / 6) * TAU;
      return [x + Math.cos(a) * rad, y + Math.sin(a) * rad * K] as [
        number,
        number,
      ];
    });
  if (shadow) {
    for (const q of cols) {
      const b = hexPts(q.x, q.y, q.rad, 0);
      poly(
        shadow,
        hull([
          ...b,
          ...b.map(
            ([x, y]) => [x + SUN.x * q.z, y + SUN.y * q.z] as [number, number],
          ),
        ]),
      );
      shadow.fill();
    }
    return;
  }
  for (const q of cols) {
    const rot = 0.1 + (q.x % 7) * 0.02;
    const base = hexPts(q.x, q.y, q.rad, rot);
    const top = base.map(([x, y]) => [x, y - q.z] as [number, number]);
    // Front faces (those facing the camera), each shaded by its direction.
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      const mx = (base[i][0] + base[j][0]) / 2 - q.x,
        my = (base[i][1] + base[j][1]) / 2 - q.y;
      if (my <= 0) continue;
      const lit = clamp01(0.5 - (mx / q.rad) * 0.6);
      poly(c, [top[i], top[j], base[j], base[i]]);
      const g = c.createLinearGradient(0, q.y - q.z, 0, q.y);
      g.addColorStop(0, css(mix(hex("#1a1513"), hex("#4e443e"), lit)));
      g.addColorStop(1, css(mix(hex("#0e0b0a"), hex("#2c2420"), lit)));
      c.fillStyle = g;
      c.fill();
    }
    // Column joints: horizontal breaks across the faces.
    c.strokeStyle = "rgba(6,4,4,0.6)";
    c.lineWidth = 1;
    for (let zz = q.z - 18 - r() * 20; zz > 6; zz -= 22 + r() * 26) {
      c.beginPath();
      let first = true;
      for (let i = 0; i < 6; i++) {
        if (base[i][1] < q.y - 0.1 && base[(i + 5) % 6][1] < q.y - 0.1)
          continue;
        const [bx, by] = base[i];
        if (first) c.moveTo(bx, by - zz);
        else c.lineTo(bx, by - zz);
        first = false;
      }
      c.stroke();
    }
    // Top: worn, lit from the upper left, ash in its hollow.
    poly(c, top);
    const tg = c.createLinearGradient(
      q.x - q.rad,
      q.y - q.z - q.rad * K,
      q.x + q.rad,
      q.y - q.z + q.rad * K,
    );
    tg.addColorStop(0, "#4c423c");
    tg.addColorStop(1, "#1c1715");
    c.fillStyle = tg;
    c.fill();
    c.strokeStyle = "rgba(255,236,214,0.22)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(top[3][0], top[3][1]);
    c.lineTo(top[4][0], top[4][1]);
    c.lineTo(top[5][0], top[5][1]);
    c.stroke();
    if (r() < 0.6) {
      ellipse(c, q.x + 2, q.y - q.z + 1, q.rad * 0.45, q.rad * 0.25);
      c.fillStyle = "rgba(140,128,120,0.35)";
      c.fill();
    }
    poly(c, top);
    c.strokeStyle = "rgba(6,4,4,0.6)";
    c.stroke();
  }
}

/** A glassy obsidian spire with one or two smaller shards at its foot. */
function spire(c: Ctx, p: Prop, shadow?: Ctx) {
  const r = rng(p.seed);
  const shards: { x: number; y: number; h: number; w: number; lean: number }[] =
    [];
  const hMain = p.s * (2.2 + r() * 1.6);
  shards.push({
    x: p.x,
    y: p.y,
    h: hMain,
    w: p.s * 0.42,
    lean: (r() - 0.5) * p.s * 0.6,
  });
  const extra = (r() * 3) | 0;
  for (let i = 0; i < extra; i++) {
    const side = r() < 0.5 ? -1 : 1;
    shards.push({
      x: p.x + side * p.s * (0.35 + r() * 0.35),
      y: p.y + (r() - 0.3) * p.s * 0.3,
      h: hMain * (0.3 + r() * 0.35),
      w: p.s * (0.2 + r() * 0.15),
      lean: side * p.s * (0.2 + r() * 0.4),
    });
  }
  shards.sort((a, b) => a.y - b.y);
  for (const s of shards) {
    const tip: [number, number] = [s.x + s.lean, s.y - s.h];
    if (shadow) {
      poly(shadow, [
        [s.x - s.w, s.y],
        [s.x + s.w, s.y + 2],
        [s.x + s.lean + SUN.x * s.h, s.y + SUN.y * s.h + 2],
      ]);
      shadow.fill();
      continue;
    }
    const bl: [number, number] = [s.x - s.w, s.y - 1],
      br: [number, number] = [s.x + s.w, s.y],
      bm: [number, number] = [
        s.x + s.w * (0.1 + r() * 0.3),
        s.y + s.w * K * 0.6,
      ];
    const kink: [number, number] = [
      s.x - s.w * 0.7 + s.lean * 0.4,
      s.y - s.h * (0.4 + r() * 0.2),
    ];
    // Lit face (left).
    poly(c, [bl, kink, tip, bm]);
    let g = c.createLinearGradient(bl[0], tip[1], bm[0], s.y);
    g.addColorStop(0, "#5a5470");
    g.addColorStop(0.5, "#2a2536");
    g.addColorStop(1, "#14111a");
    c.fillStyle = g;
    c.fill();
    // Dark face (right).
    poly(c, [bm, tip, br]);
    g = c.createLinearGradient(0, tip[1], 0, s.y);
    g.addColorStop(0, "#15121c");
    g.addColorStop(1, "#08070b");
    c.fillStyle = g;
    c.fill();
    // Lava light glancing on the dark face's foot.
    poly(c, [
      bm,
      [bm[0] + (tip[0] - bm[0]) * 0.3, bm[1] + (tip[1] - bm[1]) * 0.3],
      br,
    ]);
    c.fillStyle = "rgba(200,80,30,0.14)";
    c.fill();
    // Conchoidal ripples on the lit face, and a sharp glint up the ridge.
    c.strokeStyle = "rgba(170,160,210,0.18)";
    c.lineWidth = 0.8;
    for (let k = 0; k < 3; k++) {
      const t = 0.25 + k * 0.22 + r() * 0.08;
      c.beginPath();
      c.moveTo(
        bl[0] + (kink[0] - bl[0]) * t * 1.6,
        bl[1] + (kink[1] - bl[1]) * t * 1.6,
      );
      c.quadraticCurveTo(
        s.x - s.w * 0.2,
        s.y - s.h * t * 0.7,
        bm[0] + (tip[0] - bm[0]) * t,
        bm[1] + (tip[1] - bm[1]) * t,
      );
      c.stroke();
    }
    c.strokeStyle = "rgba(220,214,255,0.5)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(tip[0], tip[1]);
    c.lineTo(bm[0] + (tip[0] - bm[0]) * 0.35, bm[1] + (tip[1] - bm[1]) * 0.35);
    c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.12)";
    c.beginPath();
    c.moveTo(tip[0], tip[1]);
    c.lineTo(kink[0], kink[1]);
    c.stroke();
  }
}

const WAX: [string, string] = ["#b29a72", "#4e3d2a"];
/** One wax pillar: a drum with drips down it and a pool at its foot. */
function waxPillar(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  h: number,
  rad: number,
  lit: boolean,
) {
  const ry = rad * K * 0.7;
  drum(c, x, y - h, y, rad, ry, WAX, "#bea67c");
  // Grime toward the base.
  c.beginPath();
  c.moveTo(x - rad, y - h * 0.55);
  c.lineTo(x - rad, y);
  c.ellipse(x, y, rad, ry, 0, Math.PI, 0, true);
  c.lineTo(x + rad, y - h * 0.55);
  c.closePath();
  const sg = c.createLinearGradient(0, y - h * 0.55, 0, y + ry);
  sg.addColorStop(0, "rgba(30,20,12,0)");
  sg.addColorStop(1, "rgba(30,20,12,0.4)");
  c.fillStyle = sg;
  c.fill();
  // A sunken melt pool in the top.
  ellipse(c, x + rad * 0.08, y - h + 0.5, rad * 0.7, ry * 0.6);
  c.fillStyle = "#94795a";
  c.fill();
  // Drips: tongues of wax running down from the rim, lit on the left.
  const nd = 4 + ((r() * 5) | 0);
  for (let i = 0; i < nd; i++) {
    const t = -0.85 + (i / nd) * 1.7 + (r() - 0.5) * 0.15;
    const dx = x + t * rad;
    const len = h * (0.15 + r() * 0.55);
    const w = rad * (0.14 + r() * 0.14);
    const yt = y - h + Math.sqrt(1 - t * t) * ry;
    c.beginPath();
    c.moveTo(dx - w, yt - 1);
    c.lineTo(dx - w, yt + len - w);
    c.arc(dx, yt + len - w, w, Math.PI, 0, true);
    c.lineTo(dx + w, yt - 1);
    c.closePath();
    const lit2 = clamp01(0.75 - t * 0.5);
    c.fillStyle = css(mix(hex("#4a3a28"), hex("#c8b088"), lit2));
    c.fill();
    ellipse(c, dx - w * 0.35, yt + len - w * 1.1, w * 0.35, w * 0.5);
    c.fillStyle = "rgba(220,204,170,0.3)";
    c.fill();
  }
  // Lumps of melted wax round the rim.
  for (let i = 0; i < 4; i++) {
    const t = -0.9 + r() * 1.8;
    ellipse(
      c,
      x + t * rad,
      y - h + Math.sqrt(1 - t * t) * ry,
      rad * (0.16 + r() * 0.14),
      rad * 0.14,
    );
    c.fillStyle = t < 0 ? "#c4ad84" : "#7e6748";
    c.fill();
  }
  if (lit) {
    c.strokeStyle = "#1a120c";
    c.lineWidth = Math.max(1, rad * 0.08);
    c.beginPath();
    c.moveTo(x, y - h);
    c.lineTo(x + 0.5, y - h - rad * 0.35);
    c.stroke();
    flame(
      c,
      x + 0.5,
      y - h - rad * 0.2,
      rad * 1.3,
      rad * 0.55,
      (r() - 0.3) * 2,
    );
  }
}

/** A formation of giant melted candles rising from the field. */
function waxFormation(c: Ctx, p: Prop, shadow?: Ctx) {
  const r = rng(p.seed);
  const n = 3 + ((r() * 5) | 0);
  const pillars: {
    x: number;
    y: number;
    h: number;
    rad: number;
    lit: boolean;
  }[] = [];
  for (let i = 0; i < n; i++) {
    const a = r() * TAU,
      d = i === 0 ? 0 : p.s * (0.25 + r() * 0.4);
    pillars.push({
      x: p.x + Math.cos(a) * d,
      y: p.y + Math.sin(a) * d * K,
      h: p.s * (i === 0 ? 1.5 : 0.4 + r() * 0.9),
      rad: p.s * (i === 0 ? 0.24 : 0.1 + r() * 0.12),
      lit: i === 0 || r() < 0.45,
    });
  }
  if (shadow) {
    for (const q of pillars) {
      const pts: [number, number][] = [];
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        const x = q.x + Math.cos(a) * q.rad,
          y = q.y + Math.sin(a) * q.rad * K;
        pts.push([x, y], [x + SUN.x * q.h, y + SUN.y * q.h]);
      }
      poly(shadow, hull(pts));
      shadow.fill();
    }
    return;
  }
  // The spread pool of old wax at the foot, with lumps.
  const pts: [number, number][] = [];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    const rr = p.s * (0.6 + r() * 0.35);
    pts.push([p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr * K * 0.8]);
  }
  c.beginPath();
  c.moveTo((pts[0][0] + pts[11][0]) / 2, (pts[0][1] + pts[11][1]) / 2);
  for (let k = 0; k < 12; k++) {
    const q = pts[k],
      nq = pts[(k + 1) % 12];
    c.quadraticCurveTo(q[0], q[1], (q[0] + nq[0]) / 2, (q[1] + nq[1]) / 2);
  }
  c.closePath();
  const pg = c.createLinearGradient(
    p.x - p.s,
    p.y - p.s * K,
    p.x + p.s,
    p.y + p.s * K,
  );
  pg.addColorStop(0, "#857050");
  pg.addColorStop(1, "#3e3022");
  c.fillStyle = pg;
  c.fill();
  c.strokeStyle = "rgba(30,20,12,0.5)";
  c.lineWidth = 1.2;
  c.stroke();
  for (let k = 0; k < 6; k++) {
    const a = r() * TAU,
      d = p.s * (0.3 + r() * 0.35);
    const lx = p.x + Math.cos(a) * d,
      ly = p.y + Math.sin(a) * d * K * 0.8;
    ellipse(c, lx, ly, p.s * 0.08 + r() * 4, p.s * 0.05 + r() * 2);
    c.fillStyle = "#97805c";
    c.fill();
  }
  pillars.sort((a, b) => a.y - b.y);
  for (const q of pillars) waxPillar(c, r, q.x, q.y, q.h, q.rad, q.lit);
  for (const q of pillars)
    if (q.lit)
      glow(
        c,
        q.x,
        q.y - q.h - q.rad * 1.6,
        q.rad * 3.4,
        q.rad * 2.6,
        [255, 160, 70],
        0.22,
      );
}

/** A small vent cone with a glowing mouth. */
function vent(c: Ctx, p: Prop, shadow?: Ctx) {
  const s = p.s;
  if (shadow) {
    rockShadow(shadow, p.x, p.y, s * 1.4, s * 0.6);
    return;
  }
  const r = rng(p.seed);
  const pts: [number, number][] = [];
  for (let k = 0; k < 9; k++) {
    const a = Math.PI * (k / 8);
    pts.push([
      p.x - Math.cos(a) * s * 1.5 * (0.9 + r() * 0.2),
      p.y + Math.sin(a) * s * K * 0.6,
    ]);
  }
  const top: [number, number][] = [
    [p.x + s * 0.5, p.y - s * 1.1],
    [p.x - s * 0.5, p.y - s * 1.15],
  ];
  poly(c, [...pts, ...top]);
  const g = c.createLinearGradient(p.x - s * 1.5, 0, p.x + s * 1.5, 0);
  g.addColorStop(0, "#4a3c35");
  g.addColorStop(0.45, "#2a201c");
  g.addColorStop(1, "#110c0b");
  c.fillStyle = g;
  c.fill();
  // Lava streaks dribbled down its flank.
  c.strokeStyle = "rgba(200,70,20,0.55)";
  c.lineWidth = 1.4;
  c.beginPath();
  for (let k = 0; k < 3; k++) {
    const sx = p.x + (r() - 0.5) * s * 0.7;
    c.moveTo(sx, p.y - s * 1.1);
    c.quadraticCurveTo(
      sx + (r() - 0.5) * s * 0.6,
      p.y - s * 0.6,
      sx + (r() - 0.5) * s,
      p.y - s * 0.1,
    );
  }
  c.stroke();
  ellipse(c, p.x, p.y - s * 1.12, s * 0.5, s * 0.2);
  c.fillStyle = "#ffb04a";
  c.fill();
  ellipse(c, p.x + 1, p.y - s * 1.1, s * 0.28, s * 0.1);
  c.fillStyle = "#fff0b0";
  c.fill();
  glow(c, p.x, p.y - s * 1.2, s * 2.6, s * 2, [255, 120, 40], 0.35);
}

function smokePlume(c: Ctx, x: number, y: number, s: number, seed: number) {
  const r = rng(seed);
  let px = x,
    py = y;
  for (let i = 0; i < 16; i++) {
    const rad = s * (0.5 + i * 0.22);
    px += s * (0.12 + i * 0.05) + (r() - 0.5) * s * 0.3;
    py -= s * (0.55 - i * 0.012);
    const a = 0.3 * (1 - i / 16) + 0.04;
    const t = i / 16;
    blob(
      c,
      px,
      py,
      rad,
      rad * 0.85,
      [
        Math.round(58 + t * 20),
        Math.round(48 + t * 14),
        Math.round(46 + t * 12),
      ],
      a,
    );
  }
}

function fieldProps(c: Ctx, south: boolean) {
  const line = H + T + CL;
  const list = PROPS.filter((p) => p.y > line === south);
  shadowLayer(
    c,
    (s) => {
      if (!south) {
        // The terrace's own shadow on the field below it.
        s.beginPath();
        s.roundRect(
          -T + SUN.x * CL * 1.4,
          -T + CL + SUN.y * CL,
          W + 2 * T,
          H + 2 * T,
          T * TR,
        );
        s.fill();
      }
      for (const p of list) {
        if (p.kind === "cols") columnCluster(c, p, s);
        else if (p.kind === "spire") spire(c, p, s);
        else if (p.kind === "wax") waxFormation(c, p, s);
        else if (p.kind === "vent") vent(c, p, s);
        else rockShadow(s, p.x, p.y, p.s, p.s * 0.6);
      }
    },
    0.5,
    16,
    "8,4,3",
  );
  for (const p of list) {
    const r = rng(p.seed);
    if (p.kind === "cols") columnCluster(c, p);
    else if (p.kind === "spire") spire(c, p);
    else if (p.kind === "wax") waxFormation(c, p);
    else if (p.kind === "vent") vent(c, p);
    else {
      rock(
        c,
        r,
        p.x,
        p.y,
        p.s,
        p.s * (0.4 + r() * 0.5),
        [hex("#5a4c44"), hex("#130e0d")],
        r() < 0.5 ? 0.35 : 0,
      );
      // A few pebbles round the bigger stones.
      if (p.s > 20)
        for (let k = 0; k < 3; k++)
          rock(
            c,
            r,
            p.x + (r() - 0.5) * p.s * 3,
            p.y + (r() - 0.2) * p.s,
            3 + r() * 4,
            2,
            [hex("#4e423b"), hex("#120d0c")],
          );
    }
  }
}

// ───────────────────────────── the terrace ─────────────────────────────

/** The basalt cliff under the terrace's front edge: columns, cracks, lava light below. */
function cliff(c: Ctx) {
  const r = rng(8101);
  c.save();
  c.beginPath();
  c.roundRect(-T, -T, W + 2 * T, H + 2 * T + CL, T * TR);
  c.clip();
  c.fillStyle = "#120d0c";
  c.fillRect(-T, H, W + 2 * T, T + CL);
  // The top edge's curve at the corners (where each column starts).
  const R = T * TR;
  const topAt = (x: number) => {
    const dx = Math.max(0, -T + R - x, x - (W + T - R));
    return H + T - R + Math.sqrt(Math.max(0, R * R - dx * dx));
  };
  // Columns: each a prism with a lit left facet and a dark right one, tops
  // stepped a little, feet broken off at different heights.
  let x = -T;
  while (x < W + T) {
    const w = 18 + r() * 20;
    const y0 = topAt(x + w / 2) - 4;
    const y1 = H + T + CL - 8 - r() * 34;
    const tone = r();
    const split = x + w * (0.3 + r() * 0.25);
    const bj = (r() - 0.5) * 10;
    // Lit facet.
    poly(c, [
      [x + 0.5, y0],
      [split, y0 + 2],
      [split, y1 + 6 + bj],
      [x + 0.5, y1],
    ]);
    let g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, css(mix(hex("#5a4d46"), hex("#3a302c"), tone)));
    g.addColorStop(1, css(mix(hex("#2c2320"), hex("#1c1615"), tone)));
    c.fillStyle = g;
    c.fill();
    // Dark facet.
    poly(c, [
      [split, y0 + 2],
      [x + w - 0.5, y0],
      [x + w - 0.5, y1 + bj * 0.5],
      [split, y1 + 6 + bj],
    ]);
    g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, css(mix(hex("#241d1b"), hex("#181312"), tone)));
    g.addColorStop(1, "#0b0807");
    c.fillStyle = g;
    c.fill();
    // Edges: a glint down the ridge, a dark seam at the column's right side.
    c.fillStyle = "rgba(255,232,206,0.16)";
    c.fillRect(split - 0.6, y0 + 2, 1.2, y1 - y0);
    c.fillStyle = "rgba(4,3,3,0.8)";
    c.fillRect(x + w - 1, y0, 1.6, y1 - y0 + 4);
    // Breaks across each column, offset between facets.
    for (let yy = y0 + 16 + r() * 30; yy < y1 - 12; yy += 24 + r() * 42) {
      const t = (r() - 0.5) * 4;
      c.strokeStyle = "rgba(4,3,3,0.8)";
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(x + 1, yy);
      c.lineTo(split, yy + 2 + t);
      c.lineTo(x + w - 1, yy + t * 0.5);
      c.stroke();
      c.strokeStyle = "rgba(255,232,206,0.1)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 1, yy + 1.5);
      c.lineTo(split, yy + 3.5 + t);
      c.stroke();
      // Now and then a chunk has spalled off, leaving a darker scar.
      if (r() < 0.18) {
        poly(c, [
          [split - 2, yy + 3],
          [split + (x + w - split) * 0.8, yy + 3],
          [split + 2, yy + 14 + r() * 10],
        ]);
        c.fillStyle = "rgba(6,4,4,0.55)";
        c.fill();
      }
    }
    x += w;
  }
  // Talus: a slope of broken columns and scree at the foot.
  const tg = c.createLinearGradient(0, H + T + CL - 40, 0, H + T + CL);
  tg.addColorStop(0, "rgba(20,15,13,0)");
  tg.addColorStop(1, "rgba(20,15,13,0.9)");
  c.fillStyle = tg;
  c.fillRect(-T, H + T + CL - 40, W + 2 * T, 40);
  // The great stair down the cliff's middle.
  const sx0 = 720,
    sx1 = 880;
  const sy0 = H + T - 2,
    sy1 = H + T + CL + 12;
  c.fillStyle = "#1a1412";
  c.fillRect(sx0 - 14, sy0, sx1 - sx0 + 28, sy1 - sy0);
  const steps = 8;
  for (let i = 0; i < steps; i++) {
    const y = sy0 + ((sy1 - sy0) * i) / steps;
    const hgt = (sy1 - sy0) / steps;
    const sg = c.createLinearGradient(sx0, 0, sx1, 0);
    sg.addColorStop(0, "#5a4e46");
    sg.addColorStop(1, "#342b27");
    c.fillStyle = sg;
    c.fillRect(sx0, y, sx1 - sx0, hgt * 0.42);
    c.fillStyle = "#1a1412";
    c.fillRect(sx0, y + hgt * 0.42, sx1 - sx0, hgt * 0.58);
    // Ash in the step's back corner, worn hollow in the middle.
    c.fillStyle = "rgba(130,120,112,0.25)";
    c.fillRect(sx0, y, sx1 - sx0, 2);
    blob(c, (sx0 + sx1) / 2, y + hgt * 0.2, 40, hgt * 0.2, [10, 7, 6], 0.25);
    c.fillStyle = "rgba(255,236,214,0.14)";
    c.fillRect(sx0, y, sx1 - sx0, 1);
    // Wax drips down some step edges.
    for (let k = 0; k < 3; k++) {
      if (r() < 0.5) continue;
      const dx = sx0 + 8 + r() * (sx1 - sx0 - 16);
      c.fillStyle = "rgba(190,168,128,0.6)";
      c.beginPath();
      c.roundRect(dx, y + hgt * 0.45, 2.4, 3 + r() * 5, 1.2);
      c.fill();
    }
  }
  for (const ex of [sx0 - 14, sx1]) {
    const g = c.createLinearGradient(ex, 0, ex + 14, 0);
    g.addColorStop(0, ex < sx0 ? "#5a4e46" : "#3a302c");
    g.addColorStop(1, ex < sx0 ? "#2e2522" : "#151110");
    c.fillStyle = g;
    c.fillRect(ex, sy0 - 4, 14, sy1 - sy0 + 4);
    c.fillStyle = "rgba(255,236,214,0.18)";
    c.fillRect(ex, sy0 - 4, 14, 1.4);
  }
  // Lava light rising from the field onto the cliff's foot.
  c.save();
  c.globalCompositeOperation = "lighter";
  const lg = c.createLinearGradient(0, H + T + CL, 0, H + T + CL * 0.35);
  lg.addColorStop(0, "rgba(170,60,18,0.3)");
  lg.addColorStop(1, "rgba(170,60,18,0)");
  c.fillStyle = lg;
  c.fillRect(-T, H + T, W + 2 * T, CL);
  c.restore();
  // The face darkens just under the overhanging lip.
  const sh = c.createLinearGradient(0, H + T - 4, 0, H + T + 30);
  sh.addColorStop(0, "rgba(4,2,2,0.6)");
  sh.addColorStop(1, "rgba(4,2,2,0)");
  c.fillStyle = sh;
  c.fillRect(-T, H + T - 4, W + 2 * T, 34);
  c.restore();
  // Rubble at the cliff's foot.
  for (let i = 0; i < 200; i++) {
    const x2 = -T + 20 + r() * (W + 2 * T - 40);
    if (x2 > sx0 - 24 && x2 < sx1 + 24) continue;
    const s = 3 + r() * r() * 18;
    const R = T * TR;
    const dx = Math.max(0, -T + R - x2, x2 - (W + T - R));
    const foot = H + T + CL - R + Math.sqrt(Math.max(0, R * R - dx * dx));
    rock(
      c,
      r,
      x2,
      foot - 14 + r() * 26,
      s,
      s * 0.55,
      [hex("#54473f"), hex("#0f0b0a")],
      r() < 0.3 ? 0.25 : 0,
    );
  }
}

/** The terrace's apron between the parapet and the edge: flags, ash, soot. */
function apron(c: Ctx) {
  const ROW = 62,
    LEN = 104;
  texture(c, -T, -T, W + 2 * T, H + 2 * T, 5, (x, y) => {
    if (x > -PA + 2 && x < W + PA - 2 && y > -PA + 2 && y < H + PA - 2)
      return [0, 0, 0, 0];
    const j = Math.floor((y + T) / ROW);
    const off = (j * 37) % LEN;
    const i = Math.floor((x + T + off) / LEN);
    const u = x + T + off - i * LEN,
      v = y + T - j * ROW;
    const jd = Math.min(u, LEN - u, v, ROW - v);
    const lit = Math.min(u, v) < Math.min(LEN - u, ROW - v);
    const tone = h2(i, j, 811);
    const n = fbm(x / 200, y / 200, 812, 3);
    const fine = valueNoise(x / 8, y / 8, 813);
    let t = 0.36 + (tone - 0.5) * 0.24 + (n - 0.5) * 0.3 + (fine - 0.5) * 0.16;
    if (jd < 5) t += lit ? (5 - jd) * 0.025 : -(5 - jd) * 0.04;
    let col = ramp(BASALT, t);
    if (jd < 1.6) col = [16, 11, 9];
    // Ash heaped by the parapet and in drifts.
    const d = outside(x, y);
    const ashN = fbm(x / 120, y / 120, 814, 3);
    const ash =
      clamp01((ashN - 0.45) * 2.5) * (0.4 + 0.6 * clamp01(1 - (d - PA) / 100));
    col = mix(col, ASH, ash * 0.5);
    // Soot round each brazier pier.
    let soot = 0;
    for (const p of PIERS) {
      if (Math.abs(x - p.x) > 130 || Math.abs(y - p.y) > 90) continue;
      const dd = Math.hypot(x - p.x, (y - p.y) / K);
      if (dd < 130) soot = Math.max(soot, 1 - dd / 130);
    }
    col = mix(col, [12, 8, 7], soot * soot * 0.6);
    return col;
  });
  // Wear on the apron: cracked flags, a few broken corners, coals by the piers.
  const wr = rng(8202);
  for (let i = 0; i < 90; i++) {
    const [x0, y0] = pointOnRingRound(wr(), PA + 12 + wr() * (T - PA - 36));
    let x = x0,
      y = y0,
      a = wr() * TAU;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 4 + wr() * 4; k++) {
      a += (wr() - 0.5) * 1.4;
      x += Math.cos(a) * (5 + wr() * 9);
      y += Math.sin(a) * (5 + wr() * 9);
      c.lineTo(x, y);
    }
    c.strokeStyle = "rgba(6,4,4,0.6)";
    c.lineWidth = 1.2;
    c.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const j = Math.floor(wr() * 30),
      y = -T + j * ROW;
    const x = -T + Math.floor(wr() * 20) * LEN - ((j * 37) % LEN);
    if (!(x < -PA - 20 || x > W + PA || y < -PA - 30 || y > H + PA + 30))
      continue;
    if (outside(x, y) > T - 20) continue;
    poly(c, [
      [x, y],
      [x + 18 + wr() * 18, y],
      [x + 6 + wr() * 8, y + 10 + wr() * 10],
      [x, y + 16 + wr() * 12],
    ]);
    c.fillStyle = "#0f0b0a";
    c.fill();
    c.strokeStyle = "rgba(255,232,206,0.14)";
    c.lineWidth = 1;
    c.stroke();
    for (let k = 0; k < 3; k++) {
      ellipse(
        c,
        x + 4 + wr() * 10,
        y + 4 + wr() * 10,
        1.5 + wr() * 2,
        1 + wr(),
      );
      c.fillStyle = "#3a302b";
      c.fill();
    }
  }
  for (const p of PIERS) {
    for (let k = 0; k < 18; k++) {
      const a = wr() * TAU,
        d = 44 + wr() * 50;
      const x = p.x + Math.cos(a) * d,
        y = p.y + Math.sin(a) * d * K;
      if (outside(x, y) < PA + 4) continue;
      c.fillStyle = wr() < 0.25 ? "rgba(255,150,60,0.7)" : "rgba(14,10,8,0.7)";
      c.fillRect(x, y, 1.5 + wr() * 2.5, 1.2 + wr() * 1.5);
    }
  }
  // The rim: a dressed kerb at the terrace's edge.
  c.save();
  c.beginPath();
  ring(c, T, TR);
  ring(c, T - 14, TR);
  c.fillStyle = "#3d3430";
  c.fill("evenodd");
  c.restore();
  c.strokeStyle = "rgba(255,236,214,0.2)";
  c.lineWidth = 1.5;
  c.beginPath();
  ring(c, T - 13, TR);
  c.stroke();
  c.strokeStyle = "rgba(6,4,4,0.8)";
  c.lineWidth = 2;
  c.beginPath();
  ring(c, T, TR);
  c.stroke();
  c.strokeStyle = "rgba(6,4,4,0.45)";
  c.lineWidth = 1.2;
  const r = rng(8201);
  c.beginPath();
  for (let f = 0; f < 1; f += 0.006 + r() * 0.004) {
    const a = pointOnRingRound(f, T - 14),
      b = pointOnRingRound(f, T);
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
  }
  c.stroke();
}
/** A point on the rounded ring at offset d (fraction f round it). */
function pointOnRingRound(f: number, d: number): [number, number] {
  const R = T * TR - (T - d) * TR * 0.2;
  const w = W + 2 * d - 2 * R,
    h = H + 2 * d - 2 * R;
  const per = 2 * (w + h) + TAU * R;
  let s = (((f % 1) + 1) % 1) * per;
  if (s < w) return [-d + R + s, -d];
  s -= w;
  if (s < (Math.PI / 2) * R) {
    const a = -Math.PI / 2 + s / R;
    return [W + d - R + Math.cos(a) * R, -d + R + Math.sin(a) * R];
  }
  s -= (Math.PI / 2) * R;
  if (s < h) return [W + d, -d + R + s];
  s -= h;
  if (s < (Math.PI / 2) * R) {
    const a = s / R;
    return [W + d - R + Math.cos(a) * R, H + d - R + Math.sin(a) * R];
  }
  s -= (Math.PI / 2) * R;
  if (s < w) return [W + d - R - s, H + d];
  s -= w;
  if (s < (Math.PI / 2) * R) {
    const a = Math.PI / 2 + s / R;
    return [-d + R + Math.cos(a) * R, H + d - R + Math.sin(a) * R];
  }
  s -= (Math.PI / 2) * R;
  if (s < h) return [-d, H + d - R - s];
  s -= h;
  const a = Math.PI + s / R;
  return [-d + R + Math.cos(a) * R, -d + R + Math.sin(a) * R];
}

type Ap = {
  kind: "candles" | "urn" | "stub" | "stand" | "ash";
  x: number;
  y: number;
  seed: number;
};
/** Props standing on the apron, clear of piers, stair and court. */
const APRON: Ap[] = (() => {
  const r = rng(8301);
  const out: Ap[] = [];
  const kinds: Ap["kind"][] = [
    "candles",
    "candles",
    "candles",
    "urn",
    "stub",
    "candles",
    "ash",
    "urn",
    "stub",
  ];
  for (let i = 0; i < 140 && out.length < 34; i++) {
    const f = r();
    const d = PA + 40 + r() * (T - PA - 70);
    const [x, y] = pointOnRingRound(f, d);
    if (y > H + PA && x > 690 && x < 910) continue;
    if (PIERS.some((p) => Math.hypot(p.x - x, p.y - y) < 80)) continue;
    if (out.some((p) => Math.hypot(p.x - x, p.y - y) < 120)) continue;
    out.push({
      kind: kinds[out.length % kinds.length],
      x,
      y,
      seed: (r() * 1e6) | 0,
    });
  }
  // Tall candelabra at the terrace's corners and by the stair.
  for (const [x, y] of [
    [-T + 74, -T + 74],
    [W + T - 74, -T + 74],
    [-T + 74, H + T - 74],
    [W + T - 74, H + T - 74],
    [690, H + T - 40],
    [910, H + T - 40],
  ])
    out.push({ kind: "stand", x, y, seed: (x * 31 + y) | 0 });
  return out.sort((a, b) => a.y - b.y);
})();

const BRONZE: [string, string] = ["#a77a46", "#3e2a18"];
function apronShadow(s: Ctx, p: Ap) {
  const z =
    p.kind === "stand"
      ? 90
      : p.kind === "stub"
        ? 36
        : p.kind === "urn"
          ? 24
          : p.kind === "candles"
            ? 26
            : 4;
  rockShadow(s, p.x, p.y, p.kind === "stand" ? 14 : 20, z * 0.6);
}
function apronProp(c: Ctx, p: Ap) {
  const r = rng(p.seed);
  if (p.kind === "candles") {
    ellipse(c, p.x, p.y + 2, 30, 30 * K * 0.7);
    c.fillStyle = "rgba(150,130,96,0.55)";
    c.fill();
    const n = 3 + ((r() * 5) | 0);
    const cs: [number, number, number, number][] = [];
    for (let i = 0; i < n; i++)
      cs.push([
        p.x + (r() - 0.5) * 44,
        p.y + (r() - 0.5) * 20,
        10 + r() * 28,
        3.5 + r() * 3.5,
      ]);
    cs.sort((a, b) => a[1] - b[1]);
    for (const [x, y, h, rad] of cs) waxPillar(c, r, x, y, h, rad, r() < 0.8);
    for (const [x, y, h, rad] of cs)
      glow(c, x, y - h - rad * 2, 16, 12, [255, 160, 70], 0.14);
    glow(c, p.x, p.y, 60, 60 * K, [255, 150, 70], 0.1);
  } else if (p.kind === "urn") {
    ellipse(c, p.x, p.y, 20, 7);
    c.fillStyle = "rgba(8,5,4,0.5)";
    c.fill();
    drum(c, p.x, p.y - 8, p.y, 13, 4.5, ["#4a403a", "#1a1513"], "#5a4e46");
    // Bowl: a widening bronze cup.
    c.beginPath();
    c.moveTo(p.x - 9, p.y - 8);
    c.quadraticCurveTo(p.x - 21, p.y - 14, p.x - 20, p.y - 24);
    c.lineTo(p.x + 20, p.y - 24);
    c.quadraticCurveTo(p.x + 21, p.y - 14, p.x + 9, p.y - 8);
    c.closePath();
    const g = c.createLinearGradient(p.x - 20, 0, p.x + 20, 0);
    g.addColorStop(0, BRONZE[0]);
    g.addColorStop(0.4, "#7a5530");
    g.addColorStop(1, BRONZE[1]);
    c.fillStyle = g;
    c.fill();
    ellipse(c, p.x, p.y - 24, 20, 7);
    c.fillStyle = "#2a1a10";
    c.fill();
    // Embers banked in the bowl.
    for (let k = 0; k < 14; k++) {
      ellipse(
        c,
        p.x + (r() - 0.5) * 30,
        p.y - 24 + (r() - 0.5) * 8,
        2 + r() * 2.5,
        1.4 + r(),
      );
      c.fillStyle = r() < 0.4 ? "#ffb04a" : r() < 0.6 ? "#c84a16" : "#3a2418";
      c.fill();
    }
    c.strokeStyle = "rgba(255,220,160,0.35)";
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(p.x, p.y - 24, 20, 7, 0, Math.PI * 0.9, Math.PI * 1.6);
    c.stroke();
    glow(c, p.x, p.y - 26, 46, 30, [255, 130, 50], 0.26);
  } else if (p.kind === "stub") {
    // A broken basalt column: hex body and a jagged top.
    const rad = 16,
      z = 22 + r() * 22;
    const base = Array.from({ length: 6 }, (_, i) => {
      const a = 0.2 + (i / 6) * TAU;
      return [p.x + Math.cos(a) * rad, p.y + Math.sin(a) * rad * K] as [
        number,
        number,
      ];
    });
    const zs = base.map(() => z - r() * 10);
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      const my = (base[i][1] + base[j][1]) / 2 - p.y;
      if (my <= 0) continue;
      const mx = (base[i][0] + base[j][0]) / 2 - p.x;
      poly(c, [
        [base[i][0], base[i][1] - zs[i]],
        [base[j][0], base[j][1] - zs[j]],
        base[j],
        base[i],
      ]);
      c.fillStyle = css(
        mix(hex("#161211"), hex("#4a403a"), clamp01(0.5 - (mx / rad) * 0.6)),
      );
      c.fill();
    }
    poly(
      c,
      base.map(([x, y], i) => [x, y - zs[i]] as [number, number]),
    );
    c.fillStyle = "#3a312c";
    c.fill();
    c.strokeStyle = "rgba(255,236,214,0.2)";
    c.lineWidth = 1;
    c.stroke();
    // A candle stub left on it.
    waxPillar(c, r, p.x + 2, p.y - z + 4, 8, 3.5, true);
    glow(c, p.x + 2, p.y - z - 6, 22, 16, [255, 170, 80], 0.22);
  } else if (p.kind === "ash") {
    for (let k = 0; k < 5; k++)
      blob(
        c,
        p.x + (r() - 0.5) * 50,
        p.y + (r() - 0.5) * 20,
        22 + r() * 16,
        10 + r() * 6,
        [120, 110, 104],
        0.3,
      );
    for (let k = 0; k < 5; k++) {
      ellipse(
        c,
        p.x + (r() - 0.5) * 40,
        p.y + (r() - 0.5) * 14,
        2 + r() * 3,
        1.2 + r(),
      );
      c.fillStyle = "#2a1a12";
      c.fill();
    }
  } else {
    // An iron candelabrum: a tall stem, three arms, three candles.
    ellipse(c, p.x, p.y, 14, 5);
    c.fillStyle = "#1a1412";
    c.fill();
    c.fillStyle = "#2a2220";
    c.fillRect(p.x - 2, p.y - 80, 4, 80);
    c.fillStyle = "rgba(255,236,214,0.2)";
    c.fillRect(p.x - 2, p.y - 80, 1, 80);
    c.strokeStyle = "#2a2220";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(p.x - 22, p.y - 92);
    c.quadraticCurveTo(p.x - 22, p.y - 78, p.x, p.y - 78);
    c.quadraticCurveTo(p.x + 22, p.y - 78, p.x + 22, p.y - 92);
    c.moveTo(p.x, p.y - 78);
    c.lineTo(p.x, p.y - 98);
    c.stroke();
    for (const [dx, dy] of [
      [-22, -92],
      [0, -98],
      [22, -92],
    ]) {
      ellipse(c, p.x + dx, p.y + dy, 6, 2.2);
      c.fillStyle = "#3a2e28";
      c.fill();
      waxPillar(c, r, p.x + dx, p.y + dy, 12, 3.4, true);
      glow(c, p.x + dx, p.y + dy - 18, 30, 24, [255, 170, 80], 0.26);
    }
    glow(c, p.x, p.y - 90, 90, 70, [255, 150, 70], 0.12);
  }
}

/** The parapet: black stone blocks with hot cracks, candle niches, and its faces. */
function parapet(c: Ctx) {
  const r = rng(8401);
  // Outer face of the south run (seen from the camera) and the shadow line under it.
  c.beginPath();
  c.roundRect(-PA, H, W + 2 * PA, PA + 20, [0, 0, PA * 0.5, PA * 0.5]);
  c.fillStyle = "#130e0d";
  c.fill();
  // Base stone.
  c.beginPath();
  ring(c, PA, 0.5);
  ring(c, 0, 0.5);
  c.fillStyle = "#1e1816";
  c.fill("evenodd");
  // Blocks along each run.
  const blocks: { x: number; y: number; w: number; h: number }[] = [];
  const run = (x0: number, y0: number, len: number, horiz: boolean) => {
    let o = 0;
    while (o < len - 4) {
      const l = Math.min(len - o, 70 + r() * 50);
      blocks.push(
        horiz
          ? { x: x0 + o, y: y0, w: l, h: PA }
          : { x: x0, y: y0 + o, w: PA, h: l },
      );
      o += l;
    }
  };
  run(-PA, -PA, W + 2 * PA, true);
  run(-PA, H, W + 2 * PA, true);
  run(-PA, 0, H, false);
  run(W, 0, H, false);
  const hot: Line[] = [];
  c.save();
  c.beginPath();
  ring(c, PA, 0.5);
  ring(c, 0, 0.5);
  c.clip("evenodd");
  for (const b of blocks) {
    const tone = r();
    c.beginPath();
    c.roundRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3, 4);
    const g = c.createLinearGradient(b.x, b.y, b.x + b.w * 0.6, b.y + b.h);
    g.addColorStop(0, css(mix(hex("#4c423d"), hex("#3a312d"), tone)));
    g.addColorStop(0.5, css(mix(hex("#2a2321"), hex("#1f1917"), tone)));
    g.addColorStop(1, "#110d0c");
    c.fillStyle = g;
    c.fill();
    speckle(
      c,
      r,
      b.x + 3,
      b.y + 3,
      b.w - 8,
      b.h - 8,
      (b.w * b.h) / 70,
      "rgba(170,156,146,0.2)",
      "rgba(4,3,3,0.45)",
      2,
    );
    // Chisel marks and a chipped corner or two.
    c.strokeStyle = "rgba(4,3,3,0.3)";
    c.lineWidth = 0.8;
    for (let k = 0; k < 5; k++) {
      const x = b.x + r() * b.w,
        y = b.y + r() * b.h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 3 + r() * 5, y + 1 + r() * 3);
      c.stroke();
    }
    c.strokeStyle = "rgba(255,236,214,0.2)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(b.x + 3, b.y + b.h - 3);
    c.lineTo(b.x + 3, b.y + 3);
    c.lineTo(b.x + b.w - 3, b.y + 3);
    c.stroke();
    // A hot crack through some blocks.
    if (r() < 0.45) {
      const horiz = b.w > b.h;
      let x = horiz ? b.x + r() * b.w : b.x + 4,
        y = horiz ? b.y + 4 : b.y + r() * b.h;
      const pts: Line = [[x, y]];
      for (let k = 0; k < 6; k++) {
        if (horiz) {
          y += b.h / 6.5;
          x += (r() - 0.5) * 14;
        } else {
          x += b.w / 6.5;
          y += (r() - 0.5) * 14;
        }
        pts.push([x, y]);
      }
      hot.push(pts);
    }
  }
  c.restore();
  // The hot cracks glow (outside the court, so they may run bright).
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  const crackPath = () => {
    c.beginPath();
    for (const l of hot) {
      c.moveTo(l[0][0], l[0][1]);
      for (let i = 1; i < l.length; i++) c.lineTo(l[i][0], l[i][1]);
    }
  };
  crackPath();
  c.strokeStyle = "#0a0605";
  c.lineWidth = 3;
  c.stroke();
  c.globalCompositeOperation = "lighter";
  c.strokeStyle = "rgba(220,80,20,0.22)";
  c.lineWidth = 8;
  c.stroke();
  c.strokeStyle = "rgba(255,150,50,0.85)";
  c.lineWidth = 1.5;
  c.stroke();
  c.strokeStyle = "rgba(255,230,160,0.6)";
  c.lineWidth = 0.6;
  c.stroke();
  c.restore();
  // Inner face of the north run (it faces the camera) and its hard edge.
  const ig = c.createLinearGradient(0, -14, 0, 0);
  ig.addColorStop(0, "#0e0a09");
  ig.addColorStop(1, "#1a1412");
  c.fillStyle = ig;
  c.fillRect(-2, -14, W + 4, 14);
  c.fillStyle = "rgba(6,4,4,0.6)";
  for (let x = 30; x < W; x += 60 + ((x * 13) % 30))
    c.fillRect(x, -14, 1.2, 14);
  c.fillStyle = "rgba(255,236,214,0.2)";
  c.fillRect(-2, -15, W + 4, 1.2);
  // Outer face of the south run below its top.
  const og = c.createLinearGradient(0, H + PA, 0, H + PA + 20);
  og.addColorStop(0, "#241c1a");
  og.addColorStop(1, "#0e0a09");
  c.fillStyle = og;
  c.fillRect(-PA + 20, H + PA, W + 2 * PA - 40, 20);
  c.fillStyle = "rgba(6,4,4,0.6)";
  for (let x = -PA + 50; x < W + PA - 30; x += 58 + ((x * 7) % 26))
    c.fillRect(x, H + PA, 1.2, 20);
  // Outline.
  c.strokeStyle = "rgba(4,3,3,0.85)";
  c.lineWidth = 2;
  c.beginPath();
  ring(c, PA, 0.5);
  c.stroke();
  // Candle niches carved into the top, between the piers.
  const niches: [number, number][] = [];
  for (let x = 100; x < W; x += 100)
    if (
      !PIERS.some((p) => Math.abs(p.x - x) < 70 && Math.abs(p.y + PA / 2) < 1)
    )
      niches.push([x, -PA / 2]);
  for (let x = 100; x < W; x += 100)
    if (!PIERS.some((p) => Math.abs(p.x - x) < 70))
      niches.push([x, H + PA / 2]);
  for (let y = 120; y < H; y += 110)
    if (Math.abs(y - 450) > 70) niches.push([-PA / 2, y], [W + PA / 2, y]);
  for (const [x, y] of niches) {
    c.beginPath();
    c.roundRect(x - 11, y - 9, 22, 16, [8, 8, 3, 3]);
    c.fillStyle = "#070505";
    c.fill();
    c.strokeStyle = "rgba(255,236,214,0.16)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x + 11, y + 7);
    c.lineTo(x + 11, y - 1);
    c.stroke();
    // A carved flame above the niche.
    c.beginPath();
    c.moveTo(x, y - 18);
    c.quadraticCurveTo(x + 4, y - 13, x, y - 11);
    c.quadraticCurveTo(x - 4, y - 13, x, y - 18);
    c.fillStyle = "rgba(8,5,4,0.6)";
    c.fill();
    waxPillar(c, r, x, y + 5, 7 + r() * 4, 3.3, true);
    glow(c, x, y - 4, 26, 20, [255, 160, 70], 0.3);
  }
}

/** A stone pier on the parapet with an iron brazier on top. */
function pier(c: Ctx, p: { x: number; y: number }, shadow?: Ctx) {
  const S = 70,
    Z = 20;
  // Keep the raised top clear of the court on the south run.
  const y = p.y > H ? Math.max(p.y, H + Z + S / 2 + 2) : p.y;
  const x0 = p.x - S / 2,
    y0 = y - S / 2;
  if (shadow) {
    shadow.fillRect(x0 + SUN.x * 60, y0 + SUN.y * 60 + Z * 0.5, S, S);
    return;
  }
  // Front face.
  c.fillStyle = "#120d0c";
  c.fillRect(x0, y0 + S - Z, S, Z);
  const fg = c.createLinearGradient(x0, 0, x0 + S, 0);
  fg.addColorStop(0, "#3a302c");
  fg.addColorStop(1, "#14100f");
  c.fillStyle = fg;
  c.fillRect(x0 + 1, y0 + S - Z, S - 2, Z);
  // Top.
  const top = y0 - Z;
  c.beginPath();
  c.roundRect(x0, top, S, S, 5);
  const tg = c.createLinearGradient(x0, top, x0 + S, top + S);
  tg.addColorStop(0, "#4a3f39");
  tg.addColorStop(1, "#1a1413");
  c.fillStyle = tg;
  c.fill();
  c.strokeStyle = "rgba(4,3,3,0.85)";
  c.lineWidth = 2;
  c.stroke();
  c.strokeStyle = "rgba(255,236,214,0.25)";
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(x0 + 3, top + S - 3);
  c.lineTo(x0 + 3, top + 3);
  c.lineTo(x0 + S - 3, top + 3);
  c.stroke();
  // Carved border.
  c.strokeStyle = "rgba(6,4,4,0.5)";
  c.strokeRect(x0 + 9, top + 9, S - 18, S - 18);
  // Brazier: tripod feet, iron bowl, coals, flames.
  const bx = p.x,
    by = top + S / 2 + 4;
  c.strokeStyle = "#151010";
  c.lineWidth = 3;
  c.beginPath();
  for (const dx of [-16, 0, 16]) {
    c.moveTo(bx + dx, by + (dx ? 2 : 8));
    c.lineTo(bx + dx * 0.6, by - 14);
  }
  c.stroke();
  c.beginPath();
  c.moveTo(bx - 22, by - 22);
  c.quadraticCurveTo(bx - 20, by - 6, bx, by - 6);
  c.quadraticCurveTo(bx + 20, by - 6, bx + 22, by - 22);
  c.closePath();
  const bg = c.createLinearGradient(bx - 22, 0, bx + 22, 0);
  bg.addColorStop(0, "#5a4a40");
  bg.addColorStop(0.4, "#2a2220");
  bg.addColorStop(1, "#0c0908");
  c.fillStyle = bg;
  c.fill();
  ellipse(c, bx, by - 22, 22, 7.5);
  c.fillStyle = "#3a1a0e";
  c.fill();
  const r = rng((p.x * 7 + p.y * 3) | 0);
  for (let k = 0; k < 16; k++) {
    ellipse(
      c,
      bx + (r() - 0.5) * 34,
      by - 22 + (r() - 0.5) * 9,
      2 + r() * 2.5,
      1.4 + r(),
    );
    c.fillStyle = r() < 0.5 ? "#ffb04a" : "#b8380e";
    c.fill();
  }
  c.strokeStyle = "rgba(255,210,150,0.4)";
  c.lineWidth = 1.2;
  c.beginPath();
  c.ellipse(bx, by - 22, 22, 7.5, 0, Math.PI * 0.95, Math.PI * 1.7);
  c.stroke();
  flame(c, bx - 9, by - 22, 22 + r() * 6, 12, -2);
  flame(c, bx + 9, by - 21, 20 + r() * 6, 12, 3);
  flame(c, bx, by - 20, 34 + r() * 8, 18, 1);
  glow(c, bx, by - 34, 110, 90, [255, 130, 50], 0.34);
}

function terrace(c: Ctx) {
  cliff(c);
  apron(c);
  shadowLayer(
    c,
    (s) => {
      // The parapet's shadow onto the apron (it stands about 26 px).
      s.beginPath();
      s.roundRect(-PA + 11, -PA + 6, W + 2 * PA, H + 2 * PA + 20, PA * 0.5);
      s.fill();
      for (const p of PIERS) pier(c, p, s);
      for (const p of APRON) apronShadow(s, p);
    },
    0.55,
    12,
    "8,4,3",
  );
  for (const p of APRON) if (p.y < 0) apronProp(c, p);
  parapet(c);
  for (const p of APRON) if (p.y >= 0) apronProp(c, p);
  for (const p of PIERS) pier(c, p);
}

/** Smoke rising from the vents and the rivers, ash and sparks in the air. */
function air(c: Ctx) {
  const r = rng(9101);
  for (const p of PROPS)
    if (p.kind === "vent") smokePlume(c, p.x, p.y - p.s, p.s * 1.6, p.seed);
  // Plumes over the lava, sampled where rivers run.
  let n = 0;
  for (let i = 0; i < 900 && n < 14; i++) {
    const x = WORLD.x + 100 + r() * (WORLD.width - 200),
      y = WORLD.y + 200 + r() * (WORLD.height - 260);
    if (
      riverRoom(x, y) < 1 ||
      riverAt(x, y) > RIVER_W * 0.8 ||
      fromTerrace(x, y) > 900
    )
      continue;
    smokePlume(c, x, y, 26 + r() * 16, (r() * 1e6) | 0);
    n++;
  }
  // A thin drifting veil over the far field.
  texture(c, WORLD.x, WORLD.y, WORLD.width, WORLD.height, 16, (x, y) => {
    if (underTerrace(x, y, -20)) return [0, 0, 0, 0];
    const v = fbm(x / 520 + y / 1400, y / 360, 9102, 3);
    const far = clamp01(fromTerrace(x, y) / 500);
    return [58, 44, 42, Math.max(0, v - 0.5) * 300 * (0.3 + 0.7 * far)];
  });
  // Sparks over the field.
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 420; i++) {
    const x = WORLD.x + r() * WORLD.width,
      y = WORLD.y + r() * WORLD.height;
    if (underTerrace(x, y, 10)) continue;
    const s = 1 + r() * 2.2;
    c.fillStyle = `rgba(255,${(140 + r() * 80) | 0},60,${0.3 + r() * 0.5})`;
    c.fillRect(x, y, s, s);
  }
  c.restore();
}

function* world(c: Ctx) {
  c.fillStyle = "#241c1a";
  c.fillRect(0, 0, W, H);
  yield* field(c);
  yield;
  fieldProps(c, false);
  yield;
  terrace(c);
  fieldProps(c, true);
  air(c);
  // Warm grade from the upper left, then the fade to the edge colour.
  c.save();
  c.globalCompositeOperation = "soft-light";
  const g = c.createLinearGradient(-400, -300, W + 400, H + 300);
  g.addColorStop(0, "rgba(255,176,112,0.28)");
  g.addColorStop(1, "rgba(32,10,5,0.3)");
  c.fillStyle = g;
  c.fillRect(WORLD.x, WORLD.y, WORLD.width, WORLD.height);
  c.restore();
  vignette(c, EDGE, 1000, 2100, 0.6);
}

function* paint(c: Ctx, part: Part) {
  if (part === "court") yield* court(c);
  else yield* world(c);
}

export const skyTerrace: WorldPainter = { paint, edge: css(EDGE) };
