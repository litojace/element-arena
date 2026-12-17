/**
 * Tidelotl's Lagoon: a sunken court of pale tiles under clear shallow water,
 * a mossy carved stone rim, and a coral reef in turquoise water beyond,
 * deepening to blue at the edges.
 *
 * The court (walkable, all flat): limestone slabs on a grid round a round
 * plaza of radial paving with a sea-star mosaic at its heart, a running-wave
 * mosaic frieze along the walls, drifted sand with ripple marks, sea grass
 * lying in the current, shells and starfish, and soft caustic light.
 * Past the rim: a reef of faceted rocks, corals, kelp and sea grass on rippled
 * sand, two sunken ruins (a fallen colonnade; Tidelotl's stone idol and its
 * steps), a wreck and an anchor, fish, turtles and a ray, all fading into
 * blue with depth.
 */
import { type Part, type WorldPainter, WORLD } from "./kit";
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
  blob,
  texture,
  textureStages,
  shadowLayer,
  grade,
  vignette,
  moss,
} from "./brush";
import {
  type Pt,
  TAU,
  smooth,
  dOut,
  hsh,
  WATERS,
  SAND_LT,
  SAND_DK,
  CORALS,
  RUIN,
  MOSS,
  solid,
  rock,
  barnacle,
  brainCoral,
  staghorn,
  tableCoral,
  fanCoral,
  tubeSponge,
  anemone,
  kelp,
  kelpShadow,
  grassClump,
  clam,
  urchin,
  starfish,
  shell,
  columnStub,
  fallenColumn,
  block,
  idol,
  steps,
  amphora,
  rowboat,
  anchor,
  school,
  manta,
  turtle,
  causticNet,
  farMound,
  lowRes,
  reefMound,
  REEF,
} from "./lagoon-parts";

const EDGE = hex("#0b2f4a");
const CX = 800,
  CY = 450;

// ───────────────────────────── court layout ─────────────────────────────

/** Edge insets: border slabs, the mosaic frieze, a stone fillet, the field. */
const F0 = 24,
  F1 = 66,
  FIELD = 74;
const GX0 = FIELD,
  GX1 = W - FIELD,
  GY0 = FIELD,
  GY1 = H - FIELD,
  COLS = 15,
  ROWS = 12;
const TW = (GX1 - GX0) / COLS,
  TH = (GY1 - GY0) / ROWS;
/** The plaza: rosette, kerb, two courses of radial paving, outer kerb. */
const R_ROSE = 112,
  R_K2 = 274;
const COURSES: [
  r0: number,
  r1: number,
  n: number,
  off: number,
  kind: number,
][] = [
  [R_ROSE, 124, 26, 0.3, 2],
  [124, 190, 14, 0, 1],
  [190, 262, 20, 0.5, 1],
  [262, R_K2, 44, 0.2, 2],
];
/** Field tiles split into four smaller ones. */
const split = (col: number, row: number) => hsh(col, row, 91) < 0.09;

/** Water seen through: every floor colour is mixed toward this. */
const TINT = hex("#3aa8a4");
const STONE: RGB[] = [
  hex("#a9b7a8"),
  hex("#c9bd98"),
  hex("#ddd2ae"),
  hex("#e4dcc0"),
  hex("#c3c9b2"),
  hex("#a8bcbc"),
];
const GROUT = hex("#3f7d78");
const ALGAE = hex("#5f9a63");
const SAND = hex("#dcc286");

const LX = -0.7071,
  LY = -0.7071;
/** The tile under a point: [id, edge distance, edge normal x, y, kind]. */
const T = new Float64Array(5);
function rectTile(
  x: number,
  y: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  id: number,
  kind: number,
) {
  let e = x - x0,
    nx = -1,
    ny = 0;
  if (x1 - x < e) {
    e = x1 - x;
    nx = 1;
    ny = 0;
  }
  if (y - y0 < e) {
    e = y - y0;
    nx = 0;
    ny = -1;
  }
  if (y1 - y < e) {
    e = y1 - y;
    nx = 0;
    ny = 1;
  }
  T[0] = id;
  T[1] = e;
  T[2] = nx;
  T[3] = ny;
  T[4] = kind;
}
function tileAt(x: number, y: number) {
  const dx = x - CX,
    dy = y - CY;
  const r = Math.hypot(dx, dy);
  if (r < R_K2) {
    if (r < R_ROSE) {
      T[0] = -1;
      T[1] = 99;
      T[4] = 5;
      return;
    }
    let ci = 0;
    while (r >= COURSES[ci][1]) ci++;
    const [r0, r1, n, off, kind] = COURSES[ci];
    let th = Math.atan2(dy, dx) / TAU + 0.5 + off / n;
    th -= Math.floor(th);
    const sec = Math.floor(th * n);
    const a0 = (sec / n) * TAU,
      a1 = ((sec + 1) / n) * TAU,
      a = th * TAU;
    const ux = dx / r,
      uy = dy / r;
    let e = r - r0,
      nx = -ux,
      ny = -uy;
    if (r1 - r < e) {
      e = r1 - r;
      nx = ux;
      ny = uy;
    }
    // The tangent (direction of growing angle) after the half-turn offset.
    const tx = uy,
      ty = -ux;
    if ((a - a0) * r < e) {
      e = (a - a0) * r;
      nx = tx;
      ny = ty;
    }
    if ((a1 - a) * r < e) {
      e = (a1 - a) * r;
      nx = -tx;
      ny = -ty;
    }
    T[0] = 1000 + ci * 100 + sec;
    T[1] = e;
    T[2] = nx;
    T[3] = ny;
    T[4] = kind;
    return;
  }
  const ec = Math.min(x, y, W - x, H - y);
  if (ec < F0 || (ec >= F1 && ec < FIELD)) {
    // Border slabs (outer) and the fillet (inner): long stones along each side.
    const outer = ec < F0;
    const a = outer ? 0 : F1,
      b = outer ? F0 : FIELD;
    const L = outer ? 136 : 228;
    const horiz = ec === y || ec === H - y;
    const kind = outer ? 3 : 4;
    if (horiz) {
      const top = ec === y;
      const off = top ? 40 : 95;
      const i = Math.floor((x + off) / L);
      rectTile(
        x,
        y,
        i * L - off,
        top ? a : H - b,
        (i + 1) * L - off,
        top ? b : H - a,
        2000 + i + (top ? 0 : 50) + (outer ? 0 : 400),
        kind,
      );
    } else {
      const left = ec === x;
      const off = left ? 30 : 80;
      const i = Math.floor((y + off) / L);
      rectTile(
        x,
        y,
        left ? a : W - b,
        i * L - off,
        left ? b : W - a,
        (i + 1) * L - off,
        2100 + i + (left ? 0 : 50) + (outer ? 0 : 400),
        kind,
      );
    }
    return;
  }
  if (ec < F1) {
    T[0] = -2;
    T[1] = 99;
    T[4] = 5;
    return;
  }
  const row = Math.min(ROWS - 1, Math.max(0, Math.floor((y - GY0) / TH)));
  // Running bond: every other row is offset by half a slab.
  const off = row % 2 ? TW / 2 : 0;
  const col = Math.floor((x - GX0 + off) / TW);
  let x0 = Math.max(GX0, GX0 + col * TW - off),
    y0 = GY0 + row * TH,
    x1 = Math.min(GX1, GX0 + (col + 1) * TW - off),
    y1 = y0 + TH;
  let id = col * 31 + row;
  if (split(col, row)) {
    const qx = x < (x0 + x1) / 2 ? 0 : 1,
      qy = y < (y0 + y1) / 2 ? 0 : 1;
    if (qx) x0 = (x0 + x1) / 2;
    else x1 = (x0 + x1) / 2;
    if (qy) y0 = (y0 + y1) / 2;
    else y1 = (y0 + y1) / 2;
    id = id * 4 + qx + qy * 2 + 7000;
  }
  rectTile(x, y, x0, y0, x1, y1, id, 0);
}

/** How much detail may gather at a point: little in the open middle, more by the walls. */
const busy = (x: number, y: number) => {
  const ec = Math.min(x, y, W - x, H - y);
  return clamp01(
    smooth(300, 40, ec) * 0.85 +
      smooth(330, 520, Math.hypot(x - CX, (y - CY) * 1.3)) * 0.25,
  );
};

// ───────────────────────────── court ─────────────────────────────

/** Stone, grout, sand and algae in one pass, seen through the water. */
/** The tiles, in three stages (StagedPaint): a third of their texels each. */
function* floorBase(c: Ctx) {
  yield* textureStages(c, 0, 0, W, H, 3, 3, (x, y) => {
    tileAt(x, y);
    const id = T[0],
      e = T[1],
      kind = T[4];
    const ec = Math.min(x, y, W - x, H - y);
    const mot =
      (valueNoise(x / 26, y / 20, 5) - 0.5) * 0.2 +
      (valueNoise(x / 6, y / 5, 6) - 0.5) * 0.12;
    let col: RGB;
    if (kind === 5) {
      // Mortar bed under the mosaics.
      col = mix(hex("#7e9a88"), hex("#96ab94"), valueNoise(x / 6, y / 6, 7));
    } else {
      const t = hsh(id | 0, 3, 11);
      col =
        kind === 0
          ? ramp(STONE, 0.12 + t * 0.8)
          : kind === 1
            ? mix(ramp(STONE, 0.3 + t * 0.5), hex("#e0cfa8"), 0.3)
            : kind === 2
              ? mix(ramp(STONE, 0.75 + t * 0.2), hex("#7f9f86"), 0.45)
              : kind === 3
                ? mix(ramp(STONE, 0.2 + t * 0.6), hex("#8fa894"), 0.3)
                : mix(ramp(STONE, 0.6), hex("#90a698"), 0.4);
      // Some slabs stained green, some sun-bleached.
      const st = hsh(id | 0, 5, 13);
      if (st < 0.14) col = mix(col, ALGAE, 0.22 + st);
      else if (st > 0.9) col = mix(col, [236, 232, 210], 0.25);
      const m = 1 + mot;
      col = [col[0] * m, col[1] * m, col[2] * m];
      // Bevels: lit on the upper left, shaded on the lower right.
      if (e < 5) {
        const b = 1 - e / 5;
        const lit = T[2] * LX + T[3] * LY;
        col = mix(
          col,
          lit > 0 ? [250, 248, 230] : [40, 70, 66],
          b * b * Math.abs(lit) * 0.42,
        );
      }
      if (e < 1.7) col = mix(col, GROUT, 0.8);
    }
    // Algae creeping out from the walls and along the joints.
    const ag =
      smooth(130, 0, ec) * (0.25 + valueNoise(x / 40, y / 40, 9) * 0.6) +
      (e < 4 ? 0.25 * valueNoise(x / 30, y / 30, 10) : 0);
    col = mix(col, ALGAE, clamp01(ag) * 0.45);
    // Sand: drifts with ripple marks, and sand settled in the joints.
    const drift =
      clamp01((fbm(x / 300, y / 110, 12, 2) - 0.47) * 3) *
      (0.3 + 0.7 * smooth(560, 60, ec));
    const sj =
      e < 3.5 ? clamp01(drift * 2 + 0.2 * valueNoise(x / 50, y / 50, 14)) : 0;
    if (drift > 0 || sj > 0) {
      const rip =
        0.5 +
        0.5 *
          Math.sin(
            (x * 0.62 + y * 0.78) / 6.5 + valueNoise(x / 80, y / 80, 15) * 9,
          );
      const sc = mix(SAND, hex("#a99060"), rip * 0.55);
      col = mix(col, sc, Math.max(drift * 0.72, sj * 0.7));
    }
    // The water over it: a little deeper by the walls, sunlit pools, warm
    // light from the upper left (where the courts' sun is).
    const pool = valueNoise(x / 230, y / 170, 17);
    col = mix(
      col,
      TINT,
      0.34 +
        smooth(200, 0, ec) * 0.1 +
        (valueNoise(x / 210, y / 160, 16) - 0.5) * 0.14,
    );
    const lt =
      1 + (pool - 0.5) * 0.12 + (0.5 - (x / W) * 0.6 - (y / H) * 0.4) * 0.1;
    return [col[0] * lt, col[1] * lt, col[2] * lt];
  });
}

/** Crisp joints over the soft base, with a lit lip on the far side of each. */
function joints(c: Ctx) {
  const p = new Path2D();
  // The field: running bond, cut away round the plaza.
  for (let j = 0; j <= ROWS; j++) {
    const y = GY0 + j * TH;
    p.moveTo(GX0, y);
    p.lineTo(GX1, y);
  }
  p.moveTo(GX0, GY0);
  p.lineTo(GX0, GY1);
  p.moveTo(GX1, GY0);
  p.lineTo(GX1, GY1);
  for (let j = 0; j < ROWS; j++) {
    const off = j % 2 ? TW / 2 : 0;
    const y0 = GY0 + j * TH;
    for (let i = 0; i <= COLS; i++) {
      const xa = GX0 + i * TW - off,
        xb = Math.min(GX1, xa + TW);
      if (xa > GX0 && xa < GX1) {
        p.moveTo(xa, y0);
        p.lineTo(xa, y0 + TH);
      }
      if (split(i, j) && xb - Math.max(GX0, xa) > TW * 0.6) {
        const x0 = Math.max(GX0, xa);
        p.moveTo((x0 + xb) / 2, y0);
        p.lineTo((x0 + xb) / 2, y0 + TH);
        p.moveTo(x0, y0 + TH / 2);
        p.lineTo(xb, y0 + TH / 2);
      }
    }
  }
  const q = new Path2D();
  for (const [r0, r1, n, off] of COURSES) {
    q.moveTo(CX + r1, CY);
    q.arc(CX, CY, r1, 0, TAU);
    for (let s = 0; s < n; s++) {
      const a = ((s - off) / n) * TAU + Math.PI;
      q.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0);
      q.lineTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1);
    }
  }
  q.moveTo(CX + R_ROSE, CY);
  q.arc(CX, CY, R_ROSE, 0, TAU);
  // Border slabs and fillet joints.
  const b = new Path2D();
  for (const [a, bb, L, offT, offB, offL, offR] of [
    [0, F0, 136, 40, 95, 30, 80],
    [F1, FIELD, 228, 40, 95, 30, 80],
  ] as const) {
    for (let x = -offT; x < W; x += L) {
      b.moveTo(x, a);
      b.lineTo(x, bb);
    }
    for (let x = -offB; x < W; x += L) {
      b.moveTo(x, H - a);
      b.lineTo(x, H - bb);
    }
    for (let y = -offL; y < H; y += L) {
      b.moveTo(a, y);
      b.lineTo(bb, y);
    }
    for (let y = -offR; y < H; y += L) {
      b.moveTo(W - a, y);
      b.lineTo(W - bb, y);
    }
    b.rect(bb, bb, W - 2 * bb, H - 2 * bb);
  }
  b.rect(F0, F0, W - 2 * F0, H - 2 * F0);
  c.save();
  c.lineCap = "round";
  // Keep the grid out of the plaza.
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.arc(CX, CY, R_K2, 0, TAU);
  c.clip("evenodd");
  stroke2(c, p);
  c.restore();
  stroke2(c, q);
  stroke2(c, b);
  c.restore();
}
function stroke2(c: Ctx, p: Path2D) {
  c.strokeStyle = "rgba(30,78,76,0.38)";
  c.lineWidth = 1.5;
  c.stroke(p);
  c.translate(1.3, 1.3);
  c.strokeStyle = "rgba(226,244,226,0.14)";
  c.lineWidth = 1;
  c.stroke(p);
  c.translate(-1.3, -1.3);
}

/** Tesserae, by class: cream ground, ochre, deep blue, sea green, slate. */
const TESS: Record<string, string[]> = {
  cream: ["#b9cfbf", "#afc7b6", "#c3d6c4"],
  ochre: ["#b3a66c", "#a39a62", "#bcae76"],
  blue: ["#3f7c90", "#376f84", "#4a8798"],
  green: ["#5b9884", "#518c79"],
  slate: ["#6c8c90", "#62838a"],
};
type Bucket = Record<string, Path2D[]>;
const buckets = (): Bucket =>
  Object.fromEntries(
    Object.entries(TESS).map(([k, v]) => [k, v.map(() => new Path2D())]),
  );
function fillBuckets(c: Ctx, b: Bucket) {
  for (const [k, ps] of Object.entries(b))
    ps.forEach((p, i) => {
      c.fillStyle = TESS[k][i];
      c.fill(p);
    });
}

/** The running-wave frieze round the walls, corner medallions, the rosette. */
function mosaics(c: Ctx) {
  const r = rng(77);
  const b = buckets();
  const put = (cls: string, x: number, y: number, s: number) => {
    // A few tesserae are lost (the bed shows), a few lie loose nearby.
    if (r() < 0.025) return;
    const ps = b[cls];
    ps[Math.floor(r() * ps.length)].rect(
      x + (r() - 0.5) * 0.8,
      y + (r() - 0.5) * 0.8,
      s - 0.9 + (r() - 0.5) * 0.5,
      s - 0.9 + (r() - 0.5) * 0.5,
    );
  };
  const S = 6;
  const rows = Math.round((F1 - F0) / S);
  const wave = (sAlong: number, row: number) => {
    if (row === 0 || row === rows - 1) return "blue";
    const tt = (row - 0.5) / (rows - 2);
    const p = (((sAlong / 84) % 1) + 1) % 1;
    const crest =
      p < 0.7
        ? 0.08 + 0.84 * Math.pow(p / 0.7, 1.7)
        : 0.92 * (1 - Math.pow((p - 0.7) / 0.3, 0.55));
    const eye = Math.hypot(p - 0.6, (tt - 0.58) * 0.5) < 0.075;
    if (tt < crest && !eye) return "green";
    if (Math.abs(p - 0.22) < 0.05 && Math.abs(tt - 0.78) < 0.12) return "ochre";
    return "cream";
  };
  const n = Math.floor((W - 2 * F1) / S);
  const padX = (W - 2 * F1 - n * S) / 2;
  for (let i = 0; i < n; i++) {
    const s = i * S;
    const x = F1 + padX + s;
    for (let k = 0; k < rows; k++) {
      put(wave(s, k), x, F0 + k * S, S);
      put(wave(s + 42, k), x, H - F0 - (k + 1) * S, S);
    }
  }
  const m = Math.floor((H - 2 * F1) / S);
  const padY = (H - 2 * F1 - m * S) / 2;
  for (let i = 0; i < m; i++) {
    const s = i * S;
    const y = F1 + padY + s;
    for (let k = 0; k < rows; k++) {
      put(wave(s + 21, k), F0 + k * S, y, S);
      put(wave(s + 63, k), W - F0 - (k + 1) * S, y, S);
    }
  }
  // Corner medallions: an ochre ring round a blue heart.
  for (const [ox, oy] of [
    [F0, F0],
    [W - F1, F0],
    [F0, H - F1],
    [W - F1, H - F1],
  ]) {
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < rows; j++) {
        const d = Math.hypot(i - (rows - 1) / 2, j - (rows - 1) / 2);
        put(
          d < 1.2 ? "blue" : d < 2.5 ? "ochre" : d < 3.2 ? "cream" : "blue",
          ox + i * S,
          oy + j * S,
          S,
        );
      }
  }
  fillBuckets(c, b);

  // The rosette: a whorl at the heart, an eight-point sea star, rings.
  const rb = buckets();
  const quad = (cls: string, rr: number, a: number, da: number) => {
    if (r() < 0.02) return;
    const ps = rb[cls];
    const p = ps[Math.floor(r() * ps.length)];
    const r0 = rr - 2.6,
      r1 = rr + 2.6,
      a0 = a - da * 0.42,
      a1 = a + da * 0.42;
    p.moveTo(CX + Math.cos(a0) * r0, CY + Math.sin(a0) * r0);
    p.lineTo(CX + Math.cos(a1) * r0, CY + Math.sin(a1) * r0);
    p.lineTo(CX + Math.cos(a1) * r1, CY + Math.sin(a1) * r1);
    p.lineTo(CX + Math.cos(a0) * r1, CY + Math.sin(a0) * r1);
    p.closePath();
  };
  for (let k = 0; ; k++) {
    const rr = 9 + k * 6.1;
    if (rr > R_ROSE - 3) break;
    const n2 = Math.max(8, Math.round((TAU * rr) / 6.2));
    const da = TAU / n2;
    for (let i = 0; i < n2; i++) {
      const a = (i + 0.5) * da + k * 0.37;
      let cls: string;
      if (rr < 34) {
        const band = (((a / TAU + Math.log(rr) / 0.45) % 1) + 1) % 1;
        cls = band < 0.5 ? "ochre" : "cream";
      } else if (rr < 40) cls = "blue";
      else if (rr < 95) {
        const f = Math.pow(Math.abs(Math.cos(4 * (a - Math.PI / 8))), 2.2);
        const rs = 42 + 50 * (0.18 + 0.82 * f);
        cls =
          Math.abs(rr - rs) < 3.2
            ? "blue"
            : rr < rs
              ? "slate"
              : f < 0.2 && rr > 78
                ? "green"
                : "cream";
      } else if (rr < 100) cls = "ochre";
      else cls = i % 2 ? "blue" : "green";
      quad(cls, rr, a, da);
    }
  }
  ellipse(c, CX, CY, 6, 6);
  c.fillStyle = TESS.ochre[0];
  c.fill();
  fillBuckets(c, rb);
}

/** Flat things on the floor: cracks, sea grass, pebbles, shells, starfish. */
function floorDetails(c: Ctx) {
  const r = rng(31);
  // Cracks across some field slabs.
  const cr = new Path2D();
  for (let i = 0; i < COLS; i++)
    for (let j = 0; j < ROWS; j++) {
      if (hsh(i, j, 41) > 0.16 || split(i, j)) continue;
      const x0 = GX0 + i * TW - (j % 2 ? TW / 2 : 0),
        y0 = GY0 + j * TH;
      if (x0 < GX0 || x0 + TW > GX1) continue;
      if (Math.hypot(x0 + TW / 2 - CX, y0 + TH / 2 - CY) < R_K2 + 40) continue;
      let x = x0 + TW * (0.2 + r() * 0.6),
        y = y0 + 2;
      cr.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += (r() - 0.5) * TW * 0.3;
        y += TH / 5.2;
        cr.lineTo(x, y);
        if (r() < 0.25) {
          cr.moveTo(x, y);
          cr.lineTo(x + (r() - 0.5) * 18, y + r() * 9);
          cr.moveTo(x, y);
        }
      }
    }
  c.strokeStyle = "rgba(28,70,68,0.42)";
  c.lineWidth = 1;
  c.stroke(cr);
  c.translate(0.9, 0.9);
  c.strokeStyle = "rgba(225,240,220,0.12)";
  c.stroke(cr);
  c.translate(-0.9, -0.9);

  // Sea grass lying flat, streaming with the current.
  const blades = [new Path2D(), new Path2D(), new Path2D()];
  for (let i = 0; i < 900; i++) {
    let x = 6 + r() * (W - 12),
      y = 6 + r() * (H - 12);
    if (r() > busy(x, y) * 0.9) continue;
    // Most take root in a joint.
    tileAt(x, y);
    if (T[4] !== 5 && T[1] > 3 && r() < 0.7) {
      x += T[2] * T[1];
      y += T[3] * T[1];
    }
    const a0 = 0.35 + (valueNoise(x / 300, y / 300, 51) - 0.5) * 1.4;
    const n = 3 + Math.floor(r() * 5),
      L = 6 + r() * 11;
    for (let k = 0; k < n; k++) {
      const a = a0 + (k / n - 0.5) * 0.9 + (r() - 0.5) * 0.3,
        l = L * (0.6 + r() * 0.6);
      const p = blades[Math.floor(r() * 3)];
      p.moveTo(x, y);
      p.quadraticCurveTo(
        x + Math.cos(a - 0.3) * l * 0.55,
        y + Math.sin(a - 0.3) * l * 0.55,
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
      );
    }
  }
  c.lineCap = "round";
  c.lineWidth = 1.3;
  [
    "rgba(34,98,80,0.55)",
    "rgba(56,122,88,0.5)",
    "rgba(96,148,100,0.42)",
  ].forEach((s, k) => {
    c.strokeStyle = s;
    c.stroke(blades[k]);
  });

  // Pebbles gathered in the joints by the walls.
  const peb = [new Path2D(), new Path2D()];
  for (let i = 0; i < 700; i++) {
    const x = 4 + r() * (W - 8),
      y = 4 + r() * (H - 8);
    if (r() > busy(x, y) * 0.8) continue;
    tileAt(x, y);
    if (T[4] === 5 || T[1] > 4) continue;
    const s = 0.9 + r() * 1.8;
    const p = peb[i % 2];
    p.moveTo(x + s, y);
    p.ellipse(x, y, s, s * 0.75, 0, 0, TAU);
  }
  c.fillStyle = "rgba(120,140,128,0.75)";
  c.fill(peb[0]);
  c.fillStyle = "rgba(190,200,176,0.7)";
  c.fill(peb[1]);

  // Shells and loose tesserae.
  const SHELLS = ["#cdbfa6", "#b4a7bd", "#c6b483", "#d2c2b0", "#3f566d"];
  for (let i = 0; i < 260; i++) {
    const x = 10 + r() * (W - 20),
      y = 10 + r() * (H - 20);
    if (r() > busy(x, y) * 0.55) continue;
    const kind = Math.floor(r() * 4);
    shell(
      c,
      r,
      x,
      y,
      3 + r() * 3.5,
      kind,
      kind === 3 ? SHELLS[4] : SHELLS[Math.floor(r() * 4)],
      "rgba(16,56,58,0.3)",
    );
  }
  for (let i = 0; i < 70; i++) {
    const side = Math.floor(r() * 4),
      t = r(),
      d = F0 + r() * (FIELD + 30 - F0);
    const [x, y] =
      side === 0
        ? [t * W, d]
        : side === 1
          ? [t * W, H - d]
          : side === 2
            ? [d, t * H]
            : [W - d, t * H];
    const cls = ["cream", "green", "blue", "ochre"][Math.floor(r() * 4)];
    c.save();
    c.translate(x, y);
    c.rotate(r() * TAU);
    c.fillStyle = TESS[cls][0];
    c.fillRect(-2.5, -2.5, 5, 5);
    c.restore();
  }
  // Starfish, muted under the water, near the walls and corners.
  const STARS = ["#b48a5e", "#8c6f9a", "#5f86a0", "#a07e86", "#9a9a5e"];
  let placed = 0;
  for (let i = 0; i < 200 && placed < 14; i++) {
    const x = 30 + r() * (W - 60),
      y = 30 + r() * (H - 60);
    if (busy(x, y) < 0.7 || r() > 0.4) continue;
    if (Math.hypot(x - CX, y - CY) < 320) continue;
    starfish(
      c,
      x,
      y,
      7 + r() * 6,
      r() * TAU,
      STARS[placed % STARS.length],
      "rgba(16,56,58,0.32)",
    );
    placed++;
  }
}

/** Soft sunlight under the water: pools, two caustic webs, sky streaks. */
function waterLight(c: Ctx) {
  const r = rng(61);
  const calm = (x: number, y: number) =>
    0.5 + 0.5 * smooth(170, 420, Math.hypot(x - CX, y - CY));
  // Worked out at half resolution: soft light needs no more.
  lowRes(
    c,
    0.5,
    (l) => {
      causticNet(
        l,
        -40,
        -40,
        W + 40,
        H + 60,
        46,
        71,
        (x, y) => (0.05 + 0.07 * valueNoise(x / 220, y / 180, 72)) * calm(x, y),
        3.4,
        "200,244,228",
      );
      causticNet(
        l,
        -30,
        -30,
        W + 30,
        H + 50,
        25,
        73,
        (x, y) => (0.03 + 0.08 * valueNoise(x / 160, y / 160, 74)) * calm(x, y),
        1.2,
        "232,252,236",
      );
      // Long faint streaks where the surface catches the sky.
      for (let i = 0; i < 6; i++) {
        l.save();
        l.translate(150 + r() * 1300, 100 + r() * 700);
        l.rotate(-0.35 + (r() - 0.5) * 0.2);
        blob(l, 0, 0, 220 + r() * 160, 8, [220, 255, 245], 0.07);
        l.restore();
      }
    },
    "screen",
  );
}

/** The rim's shade on the court: strongest along the top and left. */
function edgeShade(c: Ctx) {
  const sh = (x0: number, y0: number, x1: number, y1: number, a: number) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgba(4,40,56,${a})`);
    g.addColorStop(1, "rgba(4,40,56,0)");
    c.fillStyle = g;
    c.fillRect(
      Math.min(x0, x1),
      Math.min(y0, y1),
      Math.abs(x1 - x0) || W,
      Math.abs(y1 - y0) || H,
    );
  };
  sh(0, 0, 0, 34, 0.42);
  sh(0, 0, 44, 0, 0.44);
  sh(W, 0, W - 16, 0, 0.2);
  sh(0, H, 0, H - 14, 0.2);
}

function* court(c: Ctx) {
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.clip();
  yield* floorBase(c);
  yield;
  joints(c);
  mosaics(c);
  floorDetails(c);
  yield;
  waterLight(c);
  edgeShade(c);
  c.restore();
}

// ───────────────────────────── the rim ─────────────────────────────

const TOPW = 48,
  ZR = 20,
  PZ = 40;
const RIM: RGB[] = [
  hex("#263f3d"),
  hex("#3e5a55"),
  hex("#5d7a6f"),
  hex("#80998a"),
  hex("#a3b8a6"),
  hex("#c4d2bf"),
];
/** The corner plinths' footprints (ground), kept outside the court. */
const PLINTHS: [number, number, number, number][] = [
  [-82, -92, 90, 90],
  [W - 8, -92, 90, 90],
  [-86, H - 10, 84, 88],
  [W + 2, H - 10, 84, 88],
];

/** The rim's top faces (screen rects) and the faces turned to the camera. */
const RIM_TOPS: [number, number, number, number, boolean][] = [
  [0, -ZR - TOPW, W, TOPW, true],
  [0, H, W, TOPW, true],
  [-TOPW, -ZR - TOPW, TOPW, H + ZR + 2 * TOPW, false],
  [W, -ZR - TOPW, TOPW, H + ZR + 2 * TOPW, false],
];

function rimShadow(s: Ctx) {
  const dx = SUN.x * ZR + 4,
    dy = SUN.y * ZR + 4;
  s.fillRect(W, -ZR - TOPW + dy, TOPW + dx, H + ZR + 2 * TOPW + ZR);
  s.fillRect(-TOPW, H + TOPW, W + 2 * TOPW + dx, ZR + dy + 4);
  for (const [x, y, w, h] of PLINTHS) {
    s.beginPath();
    s.moveTo(x, y);
    s.lineTo(x + w, y);
    s.lineTo(x + w + SUN.x * (PZ + 30), y + SUN.y * (PZ + 30));
    s.lineTo(x + w + SUN.x * (PZ + 30), y + h + SUN.y * (PZ + 30) + 6);
    s.lineTo(x + 10, y + h + 6);
    s.closePath();
    s.fill();
  }
}

/** One cut block of the rim's top: shaded, weathered, with the carved groove. */
function rimBlock(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  w: number,
  h: number,
  horiz: boolean,
) {
  const tone = r();
  c.beginPath();
  c.roundRect(x + 1.2, y + 1.2, w - 2.4, h - 2.4, 3);
  const g = c.createLinearGradient(x, y, x + w * 0.4, y + h);
  g.addColorStop(0, css(ramp(RIM, 0.66 + tone * 0.22)));
  g.addColorStop(1, css(ramp(RIM, 0.4 + tone * 0.2)));
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  for (let k = 0; k < 6; k++)
    blob(
      c,
      x + r() * w,
      y + r() * h,
      8 + r() * 18,
      6 + r() * 10,
      r() < 0.6 ? [30, 50, 48] : [240, 245, 225],
      0.16,
    );
  // Pits and lichen spots.
  for (let k = 0; k < 10; k++) {
    ellipse(c, x + r() * w, y + r() * h, 1 + r() * 1.6, 0.8 + r());
    c.fillStyle = r() < 0.6 ? "rgba(30,50,46,0.4)" : "rgba(200,210,150,0.4)";
    c.fill();
  }
  // Lit upper-left lip, shaded lower-right.
  c.strokeStyle = "rgba(245,250,232,0.45)";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x + 2, y + h - 2);
  c.lineTo(x + 2, y + 2);
  c.lineTo(x + w - 2, y + 2);
  c.stroke();
  c.strokeStyle = "rgba(20,40,40,0.45)";
  c.beginPath();
  c.moveTo(x + w - 2, y + 2);
  c.lineTo(x + w - 2, y + h - 2);
  c.lineTo(x + 2, y + h - 2);
  c.stroke();
  // Chips along the edges.
  for (let k = 0; k < 2; k++) {
    const cx = horiz ? x + r() * w : x + (r() < 0.5 ? 2 : w - 2),
      cy = horiz ? y + (r() < 0.5 ? 2 : h - 2) : y + r() * h;
    ellipse(c, cx, cy, 2 + r() * 3, 1.5 + r() * 2);
    c.fillStyle = css(ramp(RIM, 0.25));
    c.fill();
  }
  c.restore();
}

function rim(c: Ctx) {
  const r = rng(19);
  // The top wall's face turned to the camera (into the court), in shade.
  {
    const g = c.createLinearGradient(0, -ZR, 0, 0);
    g.addColorStop(0, css(ramp(RIM, 0.42)));
    g.addColorStop(0.6, css(ramp(RIM, 0.3)));
    g.addColorStop(1, css(mix(RIM[1], WATERS[3], 0.4)));
    c.fillStyle = g;
    c.fillRect(-2, -ZR, W + 4, ZR);
    c.strokeStyle = "rgba(16,34,34,0.55)";
    c.lineWidth = 1.2;
    c.beginPath();
    for (let x = 30 + r() * 40; x < W; x += 60 + r() * 50) {
      c.moveTo(x, -ZR);
      c.lineTo(x, 0);
    }
    c.moveTo(0, -ZR * 0.5);
    c.lineTo(W, -ZR * 0.5);
    c.stroke();
    // Wet algae at the waterline.
    c.fillStyle = "rgba(60,110,70,0.5)";
    for (let x = 0; x < W; x += 4) {
      const hh = 3 + valueNoise(x / 20, 0, 3) * 7;
      c.fillRect(x, -hh, 4, hh);
    }
  }
  // The bottom wall's face turned to the camera (out to the reef).
  {
    const y0 = H + TOPW;
    const g = c.createLinearGradient(0, y0, 0, y0 + ZR);
    g.addColorStop(0, css(ramp(RIM, 0.5)));
    g.addColorStop(1, css(mix(RIM[1], WATERS[2], 0.35)));
    c.fillStyle = g;
    c.fillRect(-TOPW, y0, W + 2 * TOPW, ZR);
    c.strokeStyle = "rgba(16,34,34,0.5)";
    c.lineWidth = 1.2;
    c.beginPath();
    for (let x = 20 + r() * 40; x < W + TOPW; x += 64 + r() * 50) {
      c.moveTo(x, y0);
      c.lineTo(x, y0 + ZR);
    }
    c.stroke();
    // A carved wave scroll along the face.
    c.lineWidth = 1.6;
    for (const [col, oy] of [
      ["rgba(20,40,40,0.5)", 0],
      ["rgba(230,240,225,0.3)", 1.2],
    ] as const) {
      c.strokeStyle = col;
      c.beginPath();
      for (let x = -TOPW + 6; x < W + TOPW - 6; x += 2) {
        const p = (((x / 40) % 1) + 1) % 1;
        const yy =
          y0 +
          ZR * 0.5 +
          oy +
          Math.sin(p * TAU) * 3.5 -
          (p > 0.75 ? (p - 0.75) * 10 : 0);
        if (x === -TOPW + 6) c.moveTo(x, yy);
        else c.lineTo(x, yy);
      }
      c.stroke();
    }
    c.fillStyle = "rgba(50,100,64,0.55)";
    for (let x = -TOPW; x < W + TOPW; x += 3) {
      const hh = 2 + valueNoise(x / 18, 9, 4) * 8;
      c.fillRect(x, y0 + ZR - hh, 3, hh);
    }
  }
  // Top faces, block by block.
  for (const [x, y, w, h, horiz] of RIM_TOPS) {
    const len = horiz ? w : h;
    let at = 0;
    while (at < len) {
      const l = Math.min(len - at, 70 + r() * 60);
      if (horiz) rimBlock(c, r, x + at, y, l, h, true);
      else rimBlock(c, r, x, y + at, w, l, false);
      at += l;
    }
    // The carved groove along the middle.
    c.lineWidth = 1.6;
    c.strokeStyle = "rgba(24,44,42,0.42)";
    c.beginPath();
    if (horiz) {
      c.moveTo(x, y + h * 0.62);
      c.lineTo(x + w, y + h * 0.62);
    } else {
      c.moveTo(x + w * 0.38, y);
      c.lineTo(x + w * 0.38, y + h);
    }
    c.stroke();
    c.strokeStyle = "rgba(235,242,226,0.3)";
    c.lineWidth = 1;
    c.beginPath();
    if (horiz) {
      c.moveTo(x, y + h * 0.62 + 1.6);
      c.lineTo(x + w, y + h * 0.62 + 1.6);
    } else {
      c.moveTo(x + w * 0.38 + 1.6, y);
      c.lineTo(x + w * 0.38 + 1.6, y + h);
    }
    c.stroke();
  }
  // Scallop reliefs at the middle of each side.
  for (const [x, y, rot] of [
    [W / 2, -ZR - TOPW / 2, 0],
    [W / 2, H + TOPW / 2, Math.PI],
    [-TOPW / 2, H / 2 - ZR / 2, -Math.PI / 2],
    [W + TOPW / 2, H / 2 - ZR / 2, Math.PI / 2],
  ]) {
    c.save();
    c.translate(x, y + 8);
    c.rotate(rot);
    c.beginPath();
    c.moveTo(0, 6);
    c.arc(0, 6, 22, -Math.PI * 0.92, -Math.PI * 0.08);
    c.closePath();
    c.fillStyle = css(ramp(RIM, 0.62));
    c.fill();
    c.strokeStyle = "rgba(24,44,42,0.5)";
    c.lineWidth = 1.4;
    c.beginPath();
    for (let i = 1; i < 8; i++) {
      const a = -Math.PI * 0.92 + (i / 8) * Math.PI * 0.84;
      c.moveTo(0, 6);
      c.lineTo(Math.cos(a) * 21, 6 + Math.sin(a) * 21);
    }
    c.stroke();
    c.strokeStyle = "rgba(240,246,230,0.35)";
    c.lineWidth = 1;
    c.beginPath();
    c.arc(0, 6, 22, -Math.PI * 0.92, -Math.PI * 0.5);
    c.stroke();
    c.restore();
  }
  // Tide pools carved into the top.
  const pools: [number, number][] = [
    [260, -ZR - TOPW / 2],
    [1180, -ZR - TOPW / 2],
    [520, H + TOPW / 2],
    [1390, H + TOPW / 2],
    [-TOPW / 2, 250],
    [-TOPW / 2, 690],
    [W + TOPW / 2, 180],
    [W + TOPW / 2, 560],
  ];
  for (const [px, py] of pools) {
    const rx = 13 + r() * 6,
      ry = rx * K * 0.9;
    ellipse(c, px, py, rx + 2, ry + 2);
    c.fillStyle = css(RIM[1]);
    c.fill();
    ellipse(c, px, py, rx, ry);
    const g = c.createLinearGradient(px, py - ry, px, py + ry);
    g.addColorStop(0, "#1f6f7a");
    g.addColorStop(1, "#57b8b0");
    c.fillStyle = g;
    c.fill();
    if (r() < 0.5) anemone(c, r, px - 3, py + 3, 5, CORALS[r() < 0.5 ? 0 : 4]);
    else starfish(c, px, py, 5, r() * TAU, "#c07a4e");
    ellipse(c, px - rx * 0.4, py - ry * 0.35, rx * 0.35, 1.4);
    c.fillStyle = "rgba(235,255,250,0.6)";
    c.fill();
  }
  // Moss, barnacles, limpets and weed, thickest on the outer edges.
  for (let i = 0; i < 150; i++) {
    const [x, y, w, h, horiz] = RIM_TOPS[Math.floor(r() * 4)];
    const t = r();
    const outer = r() < 0.7;
    const px = horiz
      ? x + t * w
      : x + (outer ? (x < 0 ? 4 : w - 4) : w / 2 + (r() - 0.5) * w * 0.8);
    const py = horiz
      ? y + (outer ? (y < 0 ? 4 : h - 4) : h / 2 + (r() - 0.5) * h * 0.8)
      : y + t * h;
    const n = valueNoise(px / 90, py / 90, 31);
    if (n < 0.4) continue;
    const k = r();
    if (k < 0.5) moss(c, r, px, py, 6 + r() * 10 * n, MOSS);
    else if (k < 0.8)
      for (let j = 0; j < 5; j++)
        barnacle(
          c,
          px + (r() - 0.5) * 12,
          py + (r() - 0.5) * 7,
          1.4 + r() * 1.4,
        );
    else {
      ellipse(c, px, py, 3, 2.2);
      c.fillStyle = "#8f9a86";
      c.fill();
      ellipse(c, px - 0.6, py - 0.6, 1.1, 0.8);
      c.fillStyle = "#d8dccb";
      c.fill();
    }
  }
  // Weed draped over the outer edges into the water.
  c.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const side = Math.floor(r() * 4);
    const t = 0.02 + r() * 0.96;
    let x: number, y: number, nx: number, ny: number;
    if (side === 0) [x, y, nx, ny] = [t * W, -ZR - TOPW, 0, -1];
    else if (side === 1) [x, y, nx, ny] = [t * W, H + TOPW + ZR, 0, 1];
    else if (side === 2) [x, y, nx, ny] = [-TOPW, -ZR + t * H, -1, 0];
    else [x, y, nx, ny] = [W + TOPW, -ZR + t * H, 1, 0];
    const n = 3 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const ox = (r() - 0.5) * 14 * (1 - Math.abs(nx)),
        oy = (r() - 0.5) * 14 * (1 - Math.abs(ny));
      const l = 8 + r() * 18;
      c.strokeStyle = ["#3f7a45", "#5a9450", "#7a9a3c", "#2f6440"][k % 4];
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + ox - nx * 4, y + oy - ny * 4);
      c.quadraticCurveTo(
        x + ox + nx * l * 0.5 + 3,
        y + oy + ny * l * 0.5 + 2,
        x + ox + nx * l + 6,
        y + oy + ny * l + 3,
      );
      c.stroke();
    }
  }
  // Starfish clinging to the rim.
  for (const [x, y, col] of [
    [140, H + TOPW + ZR * 0.5, "#c9784f"],
    [930, H + TOPW + ZR * 0.6, "#9a6bb0"],
    [-TOPW + 10, 470, "#d08a50"],
    [W + TOPW - 12, 760, "#7a6cc0"],
    [720, -ZR - TOPW + 8, "#c06a8a"],
    [1470, -ZR - 8, "#d29a4a"],
  ] as const)
    starfish(c, x, y, 8, r() * TAU, col);
  // Corner plinths with carved conch shells on top.
  for (const [x, y, w, h] of PLINTHS) {
    const foot: Pt[] = [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ];
    const tp = solid(
      c,
      foot,
      foot.map(([fx, fy]) => [fx, fy, PZ] as [number, number, number]),
      RIM,
    );
    // A recessed panel on the top.
    poly(
      c,
      tp.map(
        ([px, py]) =>
          [
            px + (px < x + w / 2 ? 9 : -9),
            py + (py < y + h / 2 - PZ ? 7 : -7),
          ] as Pt,
      ),
    );
    c.strokeStyle = "rgba(24,44,42,0.45)";
    c.lineWidth = 1.5;
    c.stroke();
    moss(c, r, x + w * 0.2, y + h * 0.75 - PZ, 12, MOSS);
    for (let j = 0; j < 7; j++)
      barnacle(c, x + 6 + r() * (w - 12), y + h - 4 - r() * 8, 1.6 + r());
    conch(c, x + w / 2, y + h / 2 - PZ + 4, 20);
  }
}

/** A carved conch on a plinth: whorled spire, flared lip, lit from the left. */
function conch(c: Ctx, x: number, y: number, s: number) {
  ellipse(c, x + 6, y + 2, s * 1.0, s * 0.42);
  c.fillStyle = "rgba(10,30,30,0.35)";
  c.fill();
  // Body.
  c.beginPath();
  c.moveTo(x - s * 0.9, y - s * 0.2);
  c.quadraticCurveTo(x - s * 0.5, y - s * 1.2, x + s * 0.3, y - s * 1.0);
  c.quadraticCurveTo(x + s * 1.1, y - s * 0.6, x + s * 0.8, y);
  c.quadraticCurveTo(x, y + s * 0.3, x - s * 0.9, y - s * 0.2);
  const g = c.createLinearGradient(x - s, y - s, x + s, y);
  g.addColorStop(0, css(RIM[5]));
  g.addColorStop(0.6, css(RIM[3]));
  g.addColorStop(1, css(RIM[1]));
  c.fillStyle = g;
  c.fill();
  // Spire whorls.
  c.strokeStyle = "rgba(30,50,46,0.55)";
  c.lineWidth = 1.3;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.ellipse(
      x - s * 0.15 - i * s * 0.15,
      y - s * 0.75 - i * s * 0.08,
      s * (0.42 - i * 0.08),
      s * (0.18 - i * 0.03),
      -0.4,
      Math.PI * 0.1,
      Math.PI * 1.1,
    );
    c.stroke();
  }
  // The flared lip.
  c.beginPath();
  c.moveTo(x + s * 0.2, y - s * 0.65);
  c.quadraticCurveTo(x + s * 1.05, y - s * 0.45, x + s * 0.6, y - s * 0.05);
  c.strokeStyle = "rgba(235,240,225,0.6)";
  c.lineWidth = 2;
  c.stroke();
  moss(c, rng(5), x - s * 0.4, y - s * 0.4, s * 0.35, MOSS);
}

// ───────────────────────────── the sea ─────────────────────────────

/** Depth 0..1 at a point outside the court. */
function depthAt(x: number, y: number) {
  const d = dOut(x, y);
  const n = fbm(x / 520, y / 420, 61, 2);
  let D = 0.13 + clamp01((d - 40) / 1000) * 0.87;
  D =
    D * 0.85 +
    (n - 0.5) * 0.35 * smooth(100, 400, d) +
    smooth(800, 1300, d) * 0.22;
  return clamp01(D);
}

/** Sand with ripple marks, sea-grass meadows and rubble, seen through the water. */
function seaFloor(c: Ctx) {
  const { x, y, width, height } = WORLD;
  const flat: RGB = hex("#4f9a98");
  texture(c, x, y, width, height, 8, (wx, wy) => {
    if (wx > 4 && wx < W - 4 && wy > 4 && wy < H - 4) return flat;
    const d = dOut(wx, wy);
    const D = depthAt(wx, wy);
    const rip = Math.sin(
      (wx * 0.5 + wy * 0.86) / 12 + valueNoise(wx / 140, wy / 140, 62) * 8,
    );
    const grain = valueNoise(wx / 20, wy / 20, 63);
    let fl = mix(
      SAND_DK,
      SAND_LT,
      clamp01(0.5 + rip * 0.25 + (grain - 0.5) * 0.35),
    );
    const mg =
      clamp01((valueNoise(wx / 240, wy / 190, 64) - 0.55) * 4) *
      smooth(90, 220, d);
    if (mg > 0) {
      const streak = valueNoise(wx / 8, wy / 24, 65);
      fl = mix(fl, mix(hex("#2c7058"), hex("#68a86a"), streak), mg * 0.85);
    }
    const rb =
      clamp01((valueNoise(wx / 170, wy / 150, 66) - 0.6) * 4) *
      smooth(160, 320, d);
    if (rb > 0) {
      const sp = valueNoise(wx / 11, wy / 9, 67);
      fl = mix(fl, mix(hex("#55665c"), hex("#a0a890"), sp), rb * 0.7);
    }
    const wc = ramp(WATERS, D);
    return mix(fl, wc, 0.3 + 0.62 * Math.pow(D, 0.75));
  });
}

/** Far reef heads and the drop-off, real shapes in the deep water. */
function farReef(c: Ctx) {
  const r = rng(301);
  for (let i = 0; i < 260; i++) {
    const x = WORLD.x + r() * WORLD.width,
      y = WORLD.y + r() * WORLD.height;
    const d = dOut(x, y);
    if (d < 680 || r() > 0.55) continue;
    farMound(c, r, x, y, 30 + r() * 50, ramp(WATERS, depthAt(x, y) + 0.08));
  }
}

type Item = { y: number; draw: (c: Ctx) => void; shadow?: (s: Ctx) => void };
/** Each bommie's footprint, for the coral rubble bed under it. */
const patches: [number, number, number][] = [];
const blobShadow = (s: Ctx, x: number, y: number, w: number, z: number) => {
  ellipse(
    s,
    x + SUN.x * z * 0.55 + w * 0.12,
    y + SUN.y * z * 0.5 + w * K * 0.12,
    w + SUN.x * z * 0.45,
    w * K * 0.85,
  );
  s.fill();
};

/** The paving the ruins stood on, broken and half under the sand (flat). */
function ruinFloor(
  c: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  seed: number,
) {
  const r = rng(seed);
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  const sw = 46,
    sh = 32;
  for (let y = y0; y < y1; y += sh)
    for (let x = x0 + ((y / sh) % 2) * sw * 0.5; x < x1; x += sw) {
      const e = Math.hypot((x - cx) / (x1 - x0), (y - cy) / (y1 - y0)) * 2;
      const n = valueNoise(x / 90, y / 70, seed);
      if (e + (0.5 - n) * 0.9 > 0.95 || r() < 0.1) continue;
      const j = () => (r() - 0.5) * 5;
      const pts: Pt[] = [
        [x + 2 + j(), y + 2 + j()],
        [x + sw - 2 + j(), y + 2 + j()],
        [x + sw - 2 + j(), y + sh - 2 + j()],
        [x + 2 + j(), y + sh - 2 + j()],
      ];
      poly(c, pts);
      c.fillStyle = "rgba(20,50,60,0.4)";
      c.fill();
      c.save();
      c.translate(-1.5, -1.5);
      poly(c, pts);
      c.fillStyle = css(mix(ramp(RUIN, 0.45 + r() * 0.3), SAND_LT, 0.15));
      c.fill();
      c.restore();
      if (r() < 0.3) {
        c.strokeStyle = "rgba(20,44,52,0.5)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x + r() * sw, y);
        c.lineTo(x + r() * sw, y + sh);
        c.stroke();
      }
    }
  // Sand drifting back over it.
  for (let i = 0; i < 9; i++)
    blob(
      c,
      x0 + r() * (x1 - x0),
      y0 + r() * (y1 - y0),
      40 + r() * 50,
      20 + r() * 26,
      SAND_LT,
      0.45,
    );
}

/** Ruins, wrecks, bommies, kelp groves and strays: every prop past the rim. */
function reefItems(): Item[] {
  const items: Item[] = [];
  const taken: [number, number, number][] = [];
  patches.length = 0;
  const free = (x: number, y: number, rr: number) =>
    taken.every(([tx, ty, tr]) => Math.hypot(x - tx, (y - ty) / K) > rr + tr);
  const add = (y: number, draw: (c: Ctx) => void, shadow?: (s: Ctx) => void) =>
    items.push({ y, draw, shadow });

  // ── The fallen colonnade, left of the court ──
  taken.push([-430, 490, 250]);
  const colStub = (
    x: number,
    y: number,
    rad: number,
    h: number,
    seed: number,
  ) =>
    add(
      y,
      (c) => columnStub(c, rng(seed), x, y, rad, h),
      (s) => {
        blobShadow(s, x, y, rad * 1.4, 8);
        s.beginPath();
        s.moveTo(x - rad, y - 4);
        s.lineTo(x + rad, y - 4);
        s.lineTo(x + rad + SUN.x * h + 6, y + SUN.y * h + 2);
        s.lineTo(x - rad + SUN.x * h + 4, y + SUN.y * h + rad * K + 2);
        s.closePath();
        s.fill();
      },
    );
  colStub(-570, 360, 19, 76, 401);
  colStub(-330, 350, 19, 44, 402);
  colStub(-585, 610, 19, 54, 403);
  colStub(-300, 600, 19, 28, 404);
  add(
    530,
    (c) => fallenColumn(c, rng(405), -560, 540, 230, 17, 0.12),
    (s) => {
      s.save();
      s.translate(-556, 548);
      s.rotate(0.12);
      s.fillRect(8, -10, 236, 18);
      s.restore();
    },
  );
  const blk = (
    x: number,
    y: number,
    w: number,
    d: number,
    h: number,
    a: number,
    seed: number,
  ) =>
    add(
      y,
      (c) => block(c, rng(seed), x, y, w, d, h, a),
      (s) => blobShadow(s, x, y, w * 0.55, h),
    );
  blk(-660, 470, 46, 40, 26, 0.3, 406);
  blk(-250, 470, 40, 34, 20, -0.4, 407);
  blk(-430, 690, 96, 30, 22, 0.05, 408);
  blk(-200, 700, 34, 30, 16, 0.8, 409);
  blk(-700, 680, 38, 34, 22, -0.2, 410);
  add(
    420,
    (c) => amphora(c, rng(411), -420, 420, 18, -0.25),
    (s) => blobShadow(s, -420, 420, 18, 12),
  );
  add(
    650,
    (c) => amphora(c, rng(412), -520, 650, 14, 0.4),
    (s) => blobShadow(s, -520, 650, 14, 10),
  );

  // ── Tidelotl's idol and its steps, right of the court ──
  taken.push([2060, 440, 230]);
  add(
    420,
    (c) => idol(c, rng(421), 2010, 420, 64),
    (s) => blobShadow(s, 2010, 420, 80, 70),
  );
  add(
    600,
    (c) => steps(c, rng(422), 2080, 600),
    (s) => s.fillRect(2060, 560, 180, 90),
  );
  colStub(1900, 250, 16, 62, 423);
  colStub(2190, 300, 16, 36, 424);
  blk(1880, 600, 44, 36, 20, 0.4, 425);
  blk(2210, 470, 50, 30, 18, -0.3, 426);
  add(
    720,
    (c) => fallenColumn(c, rng(427), 1860, 730, 170, 14, -0.1),
    (s) => s.fillRect(1866, 712, 176, 14),
  );

  // Rubble round both ruins.
  {
    const rr = rng(441);
    for (const [cx, cy] of [
      [-440, 520],
      [2060, 500],
    ])
      for (let i = 0; i < 14; i++) {
        const a = rr() * TAU,
          d = 120 + rr() * 140;
        const x = cx + Math.cos(a) * d,
          y = cy + Math.sin(a) * d * K;
        const w = 12 + rr() * 16,
          h = 6 + rr() * 10,
          ang = rr() * TAU,
          seed = 450 + i + cx;
        add(
          y,
          (c) => block(c, rng(seed), x, y, w, w * 0.8, h, ang),
          (s) => blobShadow(s, x, y, w * 0.5, h),
        );
      }
  }
  // ── A wreck up and left, an anchor down and right ──
  taken.push([-330, -290, 110], [1980, 1160, 90], [-320, 1150, 90]);
  add(
    -290,
    (c) => rowboat(c, rng(431), -330, -290, 72, -0.35),
    (s) => {
      ellipse(s, -315, -282, 74, 30, -0.35);
      s.fill();
    },
  );
  add(
    1160,
    (c) => anchor(c, 1980, 1160, 50),
    (s) => blobShadow(s, 1980, 1160, 30, 6),
  );
  blk(-340, 1140, 52, 40, 24, 0.2, 432);
  blk(-280, 1180, 36, 30, 16, -0.5, 433);
  colStub(1820, -230, 15, 40, 434);

  // ── Bommies: a rock with corals round it ──
  const r = rng(501);
  const coral = (
    c: Ctx,
    rr: () => number,
    x: number,
    y: number,
    s: number,
    kind: number,
    col: RGB,
  ) => {
    if (kind === 0) brainCoral(c, rr, x, y, s, col);
    else if (kind === 1) staghorn(c, rr, x, y, s, col);
    else if (kind === 2) tableCoral(c, rr, x, y, s, col);
    else if (kind === 3) fanCoral(c, rr, x, y, s, col);
    else if (kind === 4) tubeSponge(c, rr, x, y, s, col);
    else anemone(c, rr, x, y, s * 0.6, col);
  };
  for (let i = 0; i < 1400 && patches.length < 140; i++) {
    const x = -960 + r() * 3520,
      y = -860 + r() * 2620;
    const d = dOut(x, y);
    // Reef where the reef field says so; sand channels between.
    const field =
      valueNoise(x / 430, y / 360, 511) * 0.7 +
      valueNoise(x / 150, y / 130, 512) * 0.3;
    const seen = y < -580 || y > 1480 || x < -920 || x > 2520 ? 0.35 : 1;
    const keep =
      seen *
      (d < 130 ? 0 : d < 220 ? 0.35 : d < 820 ? 1 : d < 1250 ? 0.4 : 0.1) *
      smooth(0.36, 0.55, field);
    if (r() > keep) continue;
    const R = 40 + r() * 40 + smooth(200, 900, d) * 46;
    if (!free(x, y, R * 0.55)) continue;
    taken.push([x, y, R * 0.55]);
    patches.push([x, y, R]);
    const seed = 600 + i * 7;
    const base = mix(REEF[Math.floor(r() * REEF.length)], [60, 80, 70], 0.3);
    add(
      y - R * K,
      (c) => reefMound(c, rng(seed + 90), x, y, R, base),
      (s) => blobShadow(s, x, y, R * 0.9, 14),
    );
    const z0 = 5 + R * 0.04;
    // One or two rocks at the heart.
    const nr = 1 + Math.floor(r() * 2);
    for (let k = 0; k < nr; k++) {
      const rs = R * (0.2 + r() * 0.16),
        rz = rs * (0.6 + r() * 0.6);
      const rx = x + (r() - 0.5) * R * 0.5,
        ry = y + (r() - 0.5) * R * 0.3 * K;
      add(ry - 0.5, (c) => {
        c.save();
        c.translate(0, -z0);
        rock(c, rng(seed + 50 + k), rx, ry, rs, rz);
        c.restore();
      });
    }
    // Corals packed on it: natural tones, a bright accent or two.
    const n = 7 + Math.floor(r() * 8);
    for (let k = 0; k < n; k++) {
      const a = r() * TAU,
        dd = R * Math.sqrt(r()) * 0.82;
      const cx = x + Math.cos(a) * dd,
        cy = y + Math.sin(a) * dd * K;
      const pick = r();
      const kind =
        pick < 0.14
          ? 0
          : pick < 0.42
            ? 1
            : pick < 0.48
              ? 2
              : pick < 0.66
                ? 3
                : pick < 0.84
                  ? 4
                  : 5;
      const col =
        r() < 0.62
          ? REEF[Math.floor(r() * REEF.length)]
          : CORALS[Math.floor(r() * CORALS.length)];
      const sz = 12 + r() * 16 + (kind === 2 ? 4 : 0);
      add(cy, (c) => {
        c.save();
        c.translate(0, -z0 * (1 - dd / R) * 0.9);
        coral(c, rng(seed + k + 1), cx, cy, sz, kind, col);
        c.restore();
      });
    }
  }
  // ── Kelp groves in the deeper water ──
  for (const [gx, gy, n] of [
    [-760, -60, 9],
    [-640, 980, 8],
    [2380, 140, 9],
    [2300, 1000, 7],
    [380, -560, 6],
    [1300, -600, 6],
    [900, 1500, 6],
    [-820, 520, 6],
  ] as const) {
    for (let k = 0; k < n; k++) {
      const x = gx + (r() - 0.5) * 260,
        y = gy + (r() - 0.5) * 180;
      if (dOut(x, y) < 280) continue;
      const h = 70 + r() * 70,
        seed = 900 + k + gx;
      add(
        y,
        (c) => kelp(c, rng(seed), x, y, h),
        (s) => kelpShadow(s, x, y, h),
      );
    }
  }
  // ── Strays near the rim and in the sand channels ──
  const STARS = ["#d08050", "#9a6bb0", "#e0a050", "#6f86c8", "#c86a8a"];
  const SHELLS = ["#e6d6c0", "#cdb7d6", "#e2c98a", "#f0e0d0", "#435a78"];
  for (let i = 0; i < 850; i++) {
    // The first ~600 tries keep to the shallow shelf by the rim.
    const near = i < 480;
    const x = near ? -260 + r() * (W + 520) : -960 + r() * 3520,
      y = near ? -280 + r() * (H + 560) : -860 + r() * 2620;
    const d = dOut(x, y);
    if (d < 80 || d > (near ? 280 : 900)) continue;
    if (!free(x, y, 6)) continue;
    const k = r(),
      seed = 2000 + i;
    if (k < 0.3) {
      const s = 18 + r() * 16;
      add(
        y,
        (c) => grassClump(c, rng(seed), x, y, s),
        (sh) => blobShadow(sh, x, y, s * 0.5, s),
      );
    } else if (k < 0.42) {
      const s = 7 + r() * 12,
        z = s * (0.6 + r() * 0.5);
      add(
        y,
        (c) => rock(c, rng(seed), x, y, s, z, undefined, 0.5),
        (sh) => blobShadow(sh, x, y, s, z),
      );
    } else if (k < 0.5) {
      const kind = Math.floor(r() * 4),
        s = 4 + r() * 4;
      add(y, (c) =>
        shell(
          c,
          rng(seed),
          x,
          y,
          s,
          kind,
          kind === 3 ? SHELLS[4] : SHELLS[Math.floor(r() * 4)],
        ),
      );
    } else if (k < 0.58) {
      const s = 8 + r() * 6,
        col = STARS[i % STARS.length];
      add(y, (c) => starfish(c, x, y, s, r() * TAU, col));
    } else if (k < 0.64 && d > 140) {
      const s = 6 + r() * 4;
      add(
        y,
        (c) => urchin(c, rng(seed), x, y, s),
        (sh) => blobShadow(sh, x, y, s, s),
      );
    } else if (k < 0.69 && d > 140) {
      const s = 9 + r() * 6;
      add(
        y,
        (c) => clam(c, rng(seed), x, y, s),
        (sh) => blobShadow(sh, x, y, s, 6),
      );
    } else if (k < 0.76) {
      const s = 10 + r() * 6,
        col = CORALS[Math.floor(r() * CORALS.length)];
      add(
        y,
        (c) => anemone(c, rng(seed), x, y, s, col),
        (sh) => blobShadow(sh, x, y, s * 0.6, s),
      );
    }
  }
  items.sort((a, b) => a.y - b.y);
  return items;
}

/** Fish, turtles and a ray: shadows on the floor, bodies in the water above. */
function life(c: Ctx, shadowOnly: boolean) {
  const sh = shadowOnly ? c : null;
  const r = rng(801);
  const schools: [number, number, number, number, number, string, string][] = [
    [-330, 140, 0.3, 14, 6, "#9fc4d0", "#e6f4f4"],
    [1880, -230, 2.9, 12, 6, "#e8c95a", "#fff2b0"],
    [-240, 1080, -0.4, 16, 5, "#8fb0d8", "#e0eef8"],
    [1820, 1060, 3.4, 12, 6, "#a0d0c8", "#f0fff8"],
    [640, -360, 0.1, 10, 5, "#5f8fc8", "#e0ecff"],
    [2240, 640, 2.2, 10, 7, "#f09a5a", "#fff0e0"],
    [1040, 1290, -0.2, 12, 5, "#b0c8e0", "#ffffff"],
    [-640, 220, 1.4, 9, 6, "#d8e070", "#fffbd0"],
  ];
  for (const [x, y, a, n, s, body, belly] of schools)
    school(c, sh, r, x, y, a, n, s, body, belly);
  // A ray gliding in the deep, a turtle by the wreck, one far off.
  const rays: [number, number, number, number][] = [
    [2180, 1240, -2.7, 70],
    [-760, 1280, -0.5, 54],
  ];
  for (const [x, y, a, s] of rays) {
    if (shadowOnly) manta(c, x + 40, y + 30, s, a, "#000");
    else manta(c, x, y, s, a, "#2e4d6a", "rgba(170,210,230,0.35)");
  }
  const turtles: [number, number, number, number][] = [
    [-110, -210, 0.5, 24],
    [2330, -180, 2.6, 22],
  ];
  for (const [x, y, a, s] of turtles) {
    if (shadowOnly) turtle(c, x + 26, y + 22, s, a, true);
    else turtle(c, x, y, s, a);
  }
}

/** Foam lace where water laps the rim, uneven and broken, never a stripe. */
function foam(c: Ctx) {
  const r = rng(851);
  const edgePts: [number, number, number, number][] = [];
  const outer = (t: number): [number, number, number, number] => {
    // Round the rim's outer edge (screen), with its outward normal.
    const w = W + 2 * TOPW,
      h = H + 2 * TOPW + 2 * ZR;
    let s = t * 2 * (w + h);
    if (s < w) return [-TOPW + s, -ZR - TOPW - 1, 0, -1];
    s -= w;
    if (s < h) return [W + TOPW + 1, -ZR - TOPW + s, 1, 0];
    s -= h;
    if (s < w) return [W + TOPW - s, H + TOPW + ZR + 1, 0, 1];
    s -= w;
    return [-TOPW - 1, H + TOPW + ZR - s, -1, 0];
  };
  for (let i = 0; i < 520; i++) edgePts.push(outer(i / 520 + r() * 0.001));
  c.save();
  c.lineCap = "round";
  for (const [x, y, nx, ny] of edgePts) {
    const n = valueNoise(x / 60, y / 60, 852);
    if (n < 0.3) continue;
    const o = 2 + r() * 10 * n;
    ellipse(
      c,
      x + nx * o + (r() - 0.5) * 6,
      y + ny * o * K + (r() - 0.5) * 4,
      2 + r() * 5 * n,
      1.2 + r() * 2.2,
    );
    c.fillStyle = `rgba(232,250,244,${0.12 + n * 0.32 * r()})`;
    c.fill();
  }
  // A second lace line a little out, broken into short arcs.
  for (let i = 0; i < 160; i++) {
    const [x, y, nx, ny] = outer(r());
    const o = 14 + r() * 16;
    const l = 8 + r() * 26;
    const px = x + nx * o,
      py = y + ny * o * K;
    c.strokeStyle = `rgba(225,248,242,${0.1 + r() * 0.2})`;
    c.lineWidth = 1 + r() * 1.6;
    c.beginPath();
    c.moveTo(px - ny * l * 0.5, py - nx * l * 0.5 * K);
    c.quadraticCurveTo(
      px + nx * 4,
      py + ny * 3,
      px + ny * l * 0.5,
      py + nx * l * 0.5 * K,
    );
    c.stroke();
  }
  c.restore();
}

/** Surface sparkle and soft sun on the shallows nearest the light. */
function sparkle(c: Ctx) {
  const r = rng(871);
  c.save();
  c.globalCompositeOperation = "screen";
  for (let i = 0; i < 260; i++) {
    const x = -900 + r() * 3400,
      y = -800 + r() * 2500;
    const d = dOut(x, y);
    if (d < 75 || d > 900) continue;
    const lit = clamp01(1 - (x + y * 0.8 + 600) / 3200);
    if (r() > lit * 0.9) continue;
    c.save();
    c.translate(x, y);
    c.rotate(-0.3 + (r() - 0.5) * 0.3);
    blob(
      c,
      0,
      0,
      5 + r() * 9,
      1.4 + r() * 1.4,
      [240, 255, 250],
      0.25 + r() * 0.4,
    );
    c.restore();
  }
  c.restore();
}

function* world(c: Ctx) {
  seaFloor(c);
  farReef(c);
  const items = reefItems();
  ruinFloor(c, -680, 320, -200, 720, 461);
  ruinFloor(c, 1860, 300, 2260, 700, 462);
  yield;
  // A bed of coral rubble and darker sand under each bommie.
  for (const [px, py, R] of patches) {
    blob(c, px + 8, py + 6, R * 1.5, R * K * 1.4, [40, 76, 70], 0.25);
  }
  shadowLayer(
    c,
    (s) => {
      for (const it of items) it.shadow?.(s);
      rimShadow(s);
    },
    0.38,
    16,
    "3,30,46",
  );
  yield;
  // Shallow light lapping round the rim.
  c.save();
  c.globalCompositeOperation = "screen";
  c.strokeStyle = "rgba(160,240,220,0.07)";
  c.lineWidth = 50;
  c.beginPath();
  c.roundRect(
    -TOPW - 30,
    -ZR - TOPW - 30,
    W + 2 * TOPW + 60,
    H + 2 * TOPW + ZR + 60,
    60,
  );
  c.stroke();
  c.restore();
  // The reef's pieces in two stages (StagedPaint), in the same order.
  for (const [i, it] of items.entries()) {
    if (i === items.length >> 1) yield;
    it.draw(c);
  }
  rim(c);
  yield;
  // The water's veil thickens with depth, softening the far reef into blue.
  const { x, y, width, height } = WORLD;
  texture(c, x, y, width, height, 16, (wx, wy) => {
    const d = dOut(wx, wy);
    if (d < 70) return [0, 0, 0, 0];
    const D = depthAt(wx, wy);
    const col = ramp(WATERS, D);
    return [
      col[0],
      col[1],
      col[2],
      255 * clamp01(0.06 + 0.6 * Math.pow(D, 1.15)) * smooth(70, 130, d),
    ];
  });
  // Caustics on the shallows, fish in the water above.
  causticNet(
    c,
    x,
    y,
    x + width,
    y + height,
    44,
    881,
    (wx, wy) => {
      const d = dOut(wx, wy);
      if (d < 70) return 0;
      return (
        0.15 *
        (1 - depthAt(wx, wy)) ** 2 *
        (0.3 + 0.7 * valueNoise(wx / 260, wy / 220, 882))
      );
    },
    2.6,
  );
  shadowLayer(c, (s) => life(s, true), 0.3, 10, "3,30,46");
  life(c, false);
  foam(c);
  sparkle(c);
  grade(c, -1000, -900, 3600, 2700, [230, 255, 245], [5, 40, 70], 0.25);
  // Fade to the camera's background at the world's border.
  vignette(c, x, y, width, height, W / 2, H / 2, 950, 2100, EDGE, 0.7);
  for (const [rx, ry, rw, rh, gx0, gy0, gx1, gy1] of [
    [x, y, width, 160, 0, y, 0, y + 160],
    [x, y + height - 160, width, 160, 0, y + height, 0, y + height - 160],
    [x, y, 160, height, x, 0, x + 160, 0],
    [x + width - 160, y, 160, height, x + width, 0, x + width - 160, 0],
  ] as const) {
    const g = c.createLinearGradient(gx0, gy0, gx1, gy1);
    g.addColorStop(0, css(EDGE, 1));
    g.addColorStop(1, css(EDGE, 0));
    c.fillStyle = g;
    c.fillRect(rx, ry, rw, rh);
  }
}

function* paint(c: Ctx, part: Part) {
  if (part === "court") yield* court(c);
  else yield* world(c);
}

export const lagoon: WorldPainter = { paint, edge: css(EDGE) };
