import type { CourtLayout } from "@arena/shared";
import type { CourtArt, Draw, Prepare } from "./types";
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
  ellipse,
  poly,
  shadowLayer,
  boxShadow,
  contact,
  glow,
  texture,
  texelStages,
  drawTexels,
  finish,
  type Texels,
  speckle,
  grade,
  vignette,
  leaf,
  drum,
  layer,
  moss,
  clamp01,
} from "./kit";

/**
 * Bamboo Dojo (the Classic court): a polished plank deck in a bamboo
 * garden. Gold-leaf folding screens, stone lanterns and planters of dwarf
 * bamboo are the cover; the hall's shoji wall and tiled roof stand behind,
 * a raked gravel garden in front, the grove all round.
 */

// ── palette ──
const WOOD: RGB[] = [
  hex("#8a5530"),
  hex("#a86c3c"),
  hex("#c08450"),
  hex("#d29c63"),
  hex("#e0b47c"),
];
const LACQUER = "#24140c",
  LACQUER_LIT = "#4a2c1a",
  TIMBER = "#3d2717",
  TIMBER_LIT = "#6a4428";
const PAPER = hex("#f4ead2"),
  PAPER_SHADE = hex("#d9c7a0");
const GOLD: RGB[] = [hex("#b98a34"), hex("#d6ab4e"), hex("#ecc970")];
const STONE: [string, string] = ["#a7aa9b", "#6c7064"],
  STONE_TOP = "#c3c5b6";
const MOSS = ["#5b7a2e", "#6f8f37", "#86a645", "#4a6626"];
const LEAVES = ["#4f8a3a", "#62a046", "#3d7130", "#79b351", "#2f5a26"];
const GRAVEL: RGB[] = [hex("#cfc9b8"), hex("#e3ddcc"), hex("#f1ece0")];
const WARM: RGB = [255, 196, 120];

const PLANK = 30;

// ── what each block is, from its footprint ──
type Piece = "screen" | "lantern" | "planter";
function pieceOf(f: Rect): Piece {
  if (f.w >= f.h * 2) return "screen";
  if (f.h >= f.w * 1.6) return "planter";
  return "lantern";
}
/** How tall a piece's front face stands (its top face fills the rest of the footprint). */
function heightOf(f: Rect): number {
  const p = pieceOf(f);
  return p === "screen"
    ? Math.min(56, f.h - 4)
    : p === "planter"
      ? Math.min(32, Math.round(f.h * 0.28))
      : f.h;
}

// ───────────────────────────── floor ─────────────────────────────

/** The boards' pure work over frames (Prepare): their grain's texels in two parts. */
function* preparePlanks(): Prepare {
  const r = rng(11);
  const rows: { joints: number[]; tone: number[] }[] = [];
  for (let y = 0; y < H; y += PLANK) {
    const joints = [-r() * 320];
    while (joints[joints.length - 1] < W)
      joints.push(joints[joints.length - 1] + 230 + r() * 280);
    rows.push({ joints, tone: joints.map(() => r()) });
  }
  const grain = yield* texelStages(0, 0, W, H, 2, 2, (x, y) => {
    const j = Math.min(rows.length - 1, Math.floor(y / PLANK)),
      v = (y - j * PLANK) / PLANK;
    const row = rows[j];
    let k = 0;
    while (k + 1 < row.joints.length && row.joints[k + 1] <= x) k++;
    const seg = j * 31 + k;
    const u = x - row.joints[k];
    // Long streaks along the board, slow growth rings, fine pores.
    const streak = valueNoise(u / 150 + seg * 7.1, y / 2.4, 5);
    const ring =
      0.5 +
      0.5 *
        Math.sin(
          y * 0.6 + valueNoise(u / 210, y / 36 + seg, 9) * 16 + seg * 2.3,
        );
    const pore = valueNoise(x / 7, y / 1.3, 13);
    const patch = fbm(x / 420, y / 260, 21, 3);
    let t =
      0.16 +
      row.tone[k] * 0.56 +
      (streak - 0.5) * 0.36 +
      (ring - 0.5) * 0.14 +
      (pore - 0.5) * 0.1 +
      (patch - 0.5) * 0.25;
    // Each board's edges are eased off, so they catch less light.
    const edge = Math.min(v, 1 - v);
    if (edge < 0.1) t -= (0.1 - edge) * 2.2;
    return ramp(WOOD, t);
  });
  return (c) => drawPlanks(c, rows, grain);
}
function drawPlanks(
  c: Ctx,
  rows: { joints: number[]; tone: number[] }[],
  grain: Texels,
) {
  drawTexels(c, grain);
  // Seams between boards: a dark gap, the next board's lit edge below it.
  c.fillStyle = "rgba(42,22,10,0.62)";
  for (let y = PLANK; y < H; y += PLANK) c.fillRect(0, y - 0.6, W, 1.3);
  c.fillStyle = "rgba(255,226,182,0.16)";
  for (let y = PLANK; y < H; y += PLANK) c.fillRect(0, y + 0.8, W, 1);
  // Butt joints and their pegs.
  rows.forEach((row, j) => {
    const y = j * PLANK;
    for (const x of row.joints.slice(1)) {
      if (x <= 2 || x >= W - 2) continue;
      c.fillStyle = "rgba(42,22,10,0.55)";
      c.fillRect(x - 0.6, y + 1, 1.3, PLANK - 1.5);
      c.fillStyle = "rgba(255,226,182,0.14)";
      c.fillRect(x + 0.8, y + 1, 1, PLANK - 1.5);
      for (const dx of [-9, 9])
        for (const dy of [0.3, 0.7]) {
          ellipse(c, x + dx, y + PLANK * dy, 1.8, 1.4);
          c.fillStyle = "rgba(60,32,14,0.5)";
          c.fill();
        }
    }
  });
}

/** Polish: a soft sheen where the light lands, and years of feet across the middle. */
function polish(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "soft-light";
  const g = c.createRadialGradient(560, 300, 40, 700, 420, 900);
  g.addColorStop(0, "rgba(255,240,210,0.5)");
  g.addColorStop(1, "rgba(255,240,210,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
  // Scuffs: faint dull arcs where feet turn.
  const r = rng(77);
  c.lineCap = "round";
  for (let i = 0; i < 220; i++) {
    const x = 120 + r() * (W - 240),
      y = 70 + r() * (H - 140),
      rad = 6 + r() * 14,
      a = r() * 6.28;
    c.strokeStyle =
      r() < 0.6 ? "rgba(70,40,20,0.06)" : "rgba(255,236,200,0.06)";
    c.lineWidth = 0.8 + r() * 1.6;
    c.beginPath();
    c.ellipse(x, y, rad, rad * K, 0, a, a + 0.6 + r() * 0.8);
    c.stroke();
  }
}

/** Border boards along the sides (laid across the deck's planks) and the ink circle in the middle. */
function markings(c: Ctx) {
  const r = rng(41);
  // Border boards: a band of planks running front to back at each side.
  for (const x0 of [14, W - 14 - 3 * 26]) {
    let y = -r() * 200;
    for (let k = 0; k < 3; k++) {
      const x = x0 + k * 26;
      y = -r() * 200;
      while (y < H) {
        const len = 160 + r() * 200;
        texture(
          c,
          x,
          Math.max(0, y),
          26,
          Math.min(H, y + len) - Math.max(0, y),
          2,
          (wx, wy) => {
            const streak = valueNoise(wx / 2.2 + k * 9, (wy - y) / 140, 31 + k);
            const t =
              0.3 +
              r() * 0.04 +
              (streak - 0.5) * 0.4 +
              (fbm(wx / 300, wy / 200, 7, 2) - 0.5) * 0.25;
            return ramp(WOOD, t - 0.06);
          },
        );
        c.fillStyle = "rgba(42,22,10,0.6)";
        c.fillRect(x, Math.max(0, y + len - 0.6), 26, 1.3);
        y += len;
      }
      c.fillStyle = "rgba(42,22,10,0.6)";
      c.fillRect(x - 0.6, 0, 1.3, H);
      c.fillStyle = "rgba(255,226,182,0.14)";
      c.fillRect(x + 0.8, 0, 1, H);
    }
  }
  // Ensō: one brush stroke round the middle, heavy where it lands, dry where it lifts.
  const cx = 800,
    cy = 450,
    R = 138;
  const start = -2.35,
    sweep = Math.PI * 1.84;
  const at = (t: number, off = 0) => {
    const a = start + sweep * t;
    const wob = 1 + (valueNoise(t * 7, 2, 3) - 0.5) * 0.05;
    return [
      cx + Math.cos(a) * (R * wob + off),
      cy + Math.sin(a) * (R * wob + off) * K,
    ] as const;
  };
  // Heavy where the brush lands, tapering as it lifts.
  const widthAt = (t: number) =>
    9 + 18 * Math.pow(1 - t, 0.8) * Math.min(1, 0.35 + t * 9);
  layer(
    c,
    (l) => {
      l.lineCap = "round";
      l.strokeStyle = "#1c100a";
      const N = 220;
      for (let i = 0; i < N; i++) {
        const t0 = i / N,
          t1 = (i + 1) / N;
        const [x0, y0] = at(t0),
          [x1, y1] = at(t1);
        l.lineWidth =
          widthAt(t0) *
          (0.85 + 0.3 * Math.abs(Math.sin(start + sweep * t0)) * (1 - K));
        l.beginPath();
        l.moveTo(x0, y0);
        l.lineTo(x1, y1);
        l.stroke();
      }
      // Dry brush: bristle gaps along the stroke, more toward its end.
      l.globalCompositeOperation = "destination-out";
      for (let b = 0; b < 4; b++) {
        const off = (b - 1.5) * 4 + (r() - 0.5),
          from = 0.72 + r() * 0.2;
        l.lineWidth = 0.8 + r() * 1.4;
        l.beginPath();
        for (let t = from; t <= 1.001; t += 0.01) {
          const [x, y] = at(t, off * (widthAt(t) / 24));
          t === from ? l.moveTo(x, y) : l.lineTo(x, y);
        }
        l.stroke();
      }
      // The stroke's frayed tail.
      for (let i = 0; i < 40; i++) {
        const t = 0.9 + r() * 0.1;
        const [x, y] = at(t, (r() - 0.5) * widthAt(t));
        l.fillRect(x, y, 2 + r() * 4, 1.2);
      }
    },
    0.36,
  );
  // A red seal beside it.
  c.save();
  c.translate(cx + R * 0.9, cy + R * K * 0.84);
  c.fillStyle = "rgba(170,40,30,0.45)";
  c.fillRect(-11, -8, 22, 16);
  c.strokeStyle = "rgba(255,236,210,0.4)";
  c.lineWidth = 1.4;
  c.strokeRect(-7, -5, 14, 10);
  c.beginPath();
  c.moveTo(-3, -5);
  c.lineTo(-3, 5);
  c.moveTo(3, -5);
  c.lineTo(3, 5);
  c.stroke();
  c.restore();
}

/** Light through the hall's shoji: soft slanted panes with the lattice's shadow in them. */
function shafts(c: Ctx) {
  // Soft light is broad: painted small, blurred, and laid on stretched.
  const q = 0.25;
  const cv = document.createElement("canvas");
  cv.width = W * q;
  cv.height = H * q;
  const l = cv.getContext("2d")!;
  l.filter = "blur(1.5px)";
  l.scale(q, q);
  for (const [x0, w] of [
    [60, 120],
    [420, 150],
    [860, 120],
    [1230, 140],
  ] as const) {
    const top = WALL_FOOT,
      run = 300,
      bottom = H - 40;
    l.save();
    poly(l, [
      [x0, top],
      [x0 + w, top],
      [x0 + w + run, bottom],
      [x0 + run, bottom],
    ]);
    l.clip();
    const g = l.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, "rgba(255,230,180,1)");
    g.addColorStop(0.75, "rgba(255,230,180,0.35)");
    g.addColorStop(1, "rgba(255,230,180,0)");
    l.fillStyle = g;
    l.fillRect(x0, top, w + run, bottom);
    // Lattice bars cut out of the light.
    l.globalCompositeOperation = "destination-out";
    l.strokeStyle = "rgba(0,0,0,0.6)";
    l.lineWidth = 5;
    for (let k = 1; k < 4; k++) {
      const f = k / 4;
      l.beginPath();
      l.moveTo(x0 + w * f, top);
      l.lineTo(x0 + w * f + run, bottom);
      l.stroke();
    }
    for (let y = top + 80; y < bottom; y += 120) {
      const s = ((y - top) / (bottom - top)) * run;
      l.beginPath();
      l.moveTo(x0 + s, y);
      l.lineTo(x0 + s + w, y);
      l.stroke();
    }
    l.restore();
  }
  c.save();
  c.globalAlpha = 0.11;
  c.globalCompositeOperation = "lighter";
  c.imageSmoothingQuality = "high";
  c.drawImage(cv, 0, 0, W, H);
  c.restore();
  cv.width = cv.height = 0;
}

/** The ground shadow each piece casts (into one blurred layer). */
function pieceShadow(s: Ctx, f: Rect) {
  const p = pieceOf(f),
    z = heightOf(f);
  if (p === "screen")
    boxShadow(s, { x: f.x + 2, y: f.y + f.h - 6, w: f.w - 4, h: 6 }, z);
  else if (p === "planter")
    boxShadow(s, { x: f.x, y: f.y + z, w: f.w, h: f.h - z }, z);
  else {
    // The slab, then the lantern on it: post, firebox and roof at their heights.
    const L = lanternFrame(f);
    boxShadow(s, { x: f.x, y: f.y + SLAB, w: f.w, h: f.h - SLAB }, SLAB);
    const up = (h: number): [number, number] => [
      L.cx + SUN.x * h,
      L.base + SUN.y * h,
    ];
    s.save();
    s.lineCap = "round";
    s.lineWidth = 16 * L.sx;
    s.beginPath();
    s.moveTo(...up(SLAB));
    s.lineTo(...up(L.base - L.eave + SLAB));
    s.stroke();
    const [rx, ry] = up(L.base - L.eave + SLAB + 6);
    ellipse(s, rx, ry, 36 * L.sx, 30 * L.sx * K);
    s.fill();
    s.restore();
  }
}

/**
 * The floor's pure work over frames (Prepare): the boards' grain. Painted in
 * one go the floor was about 1 s at a 6x CPU throttle.
 */
function* prepareFloor(layout: CourtLayout): Prepare {
  const planks = yield* preparePlanks();
  return (c) => drawFloor(c, layout, planks);
}
function drawFloor(c: Ctx, layout: CourtLayout, planks: Draw) {
  planks(c);
  polish(c);
  markings(c);
  const pieces = layout.obstacles;
  shadowLayer(c, (s) => {
    for (const f of pieces) pieceShadow(s, f);
    // The hall's wall along the back.
    s.fillRect(0, 0, W, WALL_FOOT + SUN.y * 110 + 4);
  });
  // Contact shade along every piece's front foot.
  for (const f of pieces) {
    const p = pieceOf(f);
    if (p === "lantern") continue;
    contact(c, f.x + 2, f.y + f.h - 1, f.w - 4, 8, 0.35);
  }
  shafts(c);
  // The lanterns' warm pools.
  for (const f of pieces)
    if (pieceOf(f) === "lantern")
      glow(c, f.x + f.w / 2, f.y + f.h * 0.6, 130, 130 * K, WARM, 0.16);
  // The wall's foot: a dark lacquered skirting board.
  const sk = c.createLinearGradient(0, 0, 0, WALL_FOOT);
  sk.addColorStop(0, TIMBER);
  sk.addColorStop(1, LACQUER);
  c.fillStyle = sk;
  c.fillRect(0, 0, W, WALL_FOOT);
  c.fillStyle = "rgba(255,220,170,0.22)";
  c.fillRect(0, 2, W, 1.5);
  c.fillStyle = "rgba(0,0,0,0.5)";
  c.fillRect(0, WALL_FOOT - 2, W, 2);
  contact(c, 0, WALL_FOOT, W, 26, 0.32);
  // Sills along the sides and the front edge.
  sills(c);
  grade(c, 0, 0, W, H, [255, 226, 180], [60, 30, 20], 0.22);
  vignette(c, 0, 0, W, H, W / 2, H / 2, 520, 1000, [40, 20, 10], 0.28);
}

function sills(c: Ctx) {
  const r = rng(5);
  for (const [x, y, w, h, across] of [
    [0, 0, 14, H, false],
    [W - 14, 0, 14, H, false],
    [0, H - 12, W, 12, true],
  ] as const) {
    const g = across
      ? c.createLinearGradient(0, y, 0, y + h)
      : c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, TIMBER_LIT);
    g.addColorStop(1, TIMBER);
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    c.fillStyle = "rgba(255,226,180,0.25)";
    if (across) c.fillRect(x, y, w, 1.5);
    else c.fillRect(x + (x ? 1 : w - 2.5), y, 1.5, h);
    // grain
    c.fillStyle = "rgba(20,10,4,0.25)";
    for (let i = 0; i < (across ? 120 : 60); i++)
      across
        ? c.fillRect(x + r() * w, y + 2 + r() * (h - 3), 20 + r() * 40, 0.8)
        : c.fillRect(x + 2 + r() * (w - 4), y + r() * h, 0.8, 20 + r() * 40);
  }
  contact(c, 14, 0, 0, 0, 0);
}

// ───────────────────────────── blocks ─────────────────────────────

/** A two-panel-pair folding screen: black lacquer frame, gold leaf, painted bamboo. */
function screen(c: Ctx, f: Rect, index: number) {
  const r = rng(300 + index);
  const z = heightOf(f),
    top = f.y + f.h - z,
    bottom = f.y + f.h;
  const n = Math.max(2, Math.round(f.w / 50)),
    pw = f.w / n;
  // Top face: the frame's top rails, zigzagging as the panels fold.
  for (let i = 0; i < n; i++) {
    const x = f.x + i * pw,
      lift = i % 2 ? 1.5 : 0;
    c.fillStyle = LACQUER;
    c.fillRect(x, f.y + lift, pw, top - f.y + 1);
    c.fillStyle = "rgba(255,220,170,0.35)";
    c.fillRect(x + 1, f.y + lift, pw - 2, 1);
  }
  // Painting area per panel; odd panels fold away from the sun.
  const inset = 3,
    brocade = 3;
  const py0 = top + inset + brocade,
    py1 = bottom - 10 - brocade;
  for (let i = 0; i < n; i++) {
    const x = f.x + i * pw,
      away = i % 2 === 1;
    // Frame
    c.fillStyle = away ? LACQUER : LACQUER_LIT;
    c.fillRect(x, top, pw, z);
    // Brocade border
    c.fillStyle = away ? "#20304a" : "#2c4266";
    c.fillRect(
      x + inset,
      top + inset,
      pw - inset * 2,
      py1 - top - inset + brocade,
    );
    c.fillStyle = "rgba(220,190,110,0.5)";
    for (let k = 0; k < pw / 5; k++) {
      c.fillRect(x + inset + 1 + k * 5, top + inset + 1.5, 1.5, 1);
      c.fillRect(x + inset + 3 + k * 5, py1 + 1.5, 1.5, 1);
    }
    // Gold leaf: squares, each its own sheen.
    const gx0 = x + inset + 1.5,
      gw = pw - inset * 2 - 3;
    for (let gy = py0; gy < py1; gy += 9)
      for (let gx = gx0; gx < gx0 + gw; gx += 9) {
        const t =
          0.35 +
          r() * 0.35 +
          (1 - (gy - py0) / (py1 - py0)) * 0.25 -
          (away ? 0.32 : 0);
        c.fillStyle = css(ramp(GOLD, t));
        c.fillRect(gx, gy, Math.min(9, gx0 + gw - gx), Math.min(9, py1 - gy));
      }
    c.fillStyle = away ? "rgba(60,30,10,0.12)" : "rgba(255,250,220,0.1)";
    c.fillRect(gx0, py0, gw, py1 - py0);
    // Kick panel at the foot.
    c.fillStyle = away ? "#2a170d" : "#3a2214";
    c.fillRect(x + inset, bottom - 10, pw - inset * 2, 7);
    // Brass corner fittings.
    c.fillStyle = "#c79a45";
    for (const [cx, cy] of [
      [x + 1, top + 1],
      [x + pw - 4, top + 1],
      [x + 1, bottom - 5],
      [x + pw - 4, bottom - 5],
    ])
      c.fillRect(cx, cy, 3, 3);
    // Hinge shadow at the fold.
    if (i > 0) {
      c.fillStyle = "rgba(0,0,0,0.45)";
      c.fillRect(x - 0.5, top, 1.5, z);
    }
  }
  // The painting: bamboo culms and leaves running across the panels.
  c.save();
  c.beginPath();
  for (let i = 0; i < n; i++)
    c.rect(f.x + i * pw + inset + 1.5, py0, pw - inset * 2 - 3, py1 - py0);
  c.clip();
  const culms = Math.max(2, Math.round(f.w / 60));
  for (let k = 0; k < culms; k++) {
    const x = f.x + (k + 0.5 + (r() - 0.5) * 0.5) * (f.w / culms),
      lean = (r() - 0.5) * 6,
      wd = 3 + r() * 2;
    c.strokeStyle = k % 2 ? "rgba(46,84,48,0.9)" : "rgba(66,112,58,0.9)";
    c.lineWidth = wd;
    c.beginPath();
    c.moveTo(x, py1 + 2);
    c.lineTo(x + lean, py0 - 2);
    c.stroke();
    // Nodes
    c.strokeStyle = "rgba(24,46,26,0.9)";
    c.lineWidth = 1;
    for (let y = py1 - 6 - r() * 6; y > py0; y -= 11 + r() * 5) {
      const lx = x + lean * ((py1 - y) / (py1 - py0));
      c.beginPath();
      c.moveTo(lx - wd / 2 - 0.5, y);
      c.lineTo(lx + wd / 2 + 0.5, y);
      c.stroke();
    }
    // Leaf sprays toward the top.
    for (let s = 0; s < 3; s++) {
      const ly = py0 + 4 + r() * (py1 - py0) * 0.5,
        lx = x + lean * ((py1 - ly) / (py1 - py0));
      for (let l = 0; l < 4; l++) {
        const a = (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 1.2 + 0.25;
        leaf(
          c,
          lx,
          ly,
          a,
          9 + r() * 6,
          1.6,
          r() < 0.5 ? "rgba(36,72,40,0.92)" : "rgba(58,104,54,0.92)",
        );
      }
    }
  }
  c.restore();
  // Contact with the floor.
  c.fillStyle = "rgba(20,10,4,0.6)";
  c.fillRect(f.x, bottom - 1.5, f.w, 1.5);
}

/** How high a lantern's stone slab stands. */
const SLAB = 8;
/** Where a lantern's parts sit in its footprint (the post takes any spare height). */
function lanternFrame(f: Rect) {
  const sx = f.w / 80,
    cx = f.x + f.w / 2,
    by = f.y + f.h;
  // It stands toward the slab's front, so its roof reaches the footprint's back.
  const base = by - SLAB - 7;
  const apex = f.y + 4;
  const finial = 4,
    roof = 16,
    box = 14,
    deck = 5,
    plinth = 9;
  const post = Math.max(6, base - apex - finial - roof - box - deck - plinth);
  const plinthTop = base - plinth,
    postTop = plinthTop - post,
    deckTop = postTop - deck,
    boxTop = deckTop - box,
    eave = boxTop - 1;
  return { sx, cx, by, base, plinthTop, postTop, deckTop, boxTop, eave, apex };
}

/** A stone lantern (tōrō) on a mossy granite slab: plinth, post, platform, lit firebox, curved roof, finial. */
function lantern(c: Ctx, f: Rect, index: number) {
  const r = rng(500 + index);
  const { sx, cx, by, base, plinthTop, postTop, deckTop, boxTop, eave, apex } =
    lanternFrame(f);
  // Slab: its top face fills the footprint, its front a low stone edge.
  const top = by - SLAB;
  c.beginPath();
  c.roundRect(f.x, f.y, f.w, top - f.y, 6);
  const sg = c.createLinearGradient(f.x, f.y, f.x + f.w, top);
  sg.addColorStop(0, "#7f8274");
  sg.addColorStop(1, "#5a5d51");
  c.fillStyle = sg;
  c.fill();
  c.save();
  c.clip();
  speckle(
    c,
    r,
    f.x,
    f.y,
    f.w,
    top - f.y,
    Math.round(f.w * f.h * 0.08),
    "rgba(255,255,240,0.25)",
    "rgba(40,44,36,0.25)",
  );
  // Moss creeping in from the edges, gravel in a raked ring round the lantern.
  for (let i = 0; i < 14; i++) {
    const t = r() * Math.PI * 2;
    const mx = cx + Math.cos(t) * f.w * 0.52,
      my = (f.y + top) / 2 + Math.sin(t) * (top - f.y) * 0.55;
    moss(c, r, mx, my, 5 + r() * 8, MOSS);
  }
  c.strokeStyle = "rgba(60,62,54,0.3)";
  c.lineWidth = 1;
  for (let k = 0; k < 3; k++) {
    ellipse(c, cx, base - 2, 22 * sx + k * 6, (22 * sx + k * 6) * K * 0.8);
    c.stroke();
  }
  c.restore();
  c.fillStyle = "rgba(255,255,240,0.35)";
  c.fillRect(f.x + 4, f.y + 0.5, f.w - 8, 1);
  const fg = c.createLinearGradient(0, top, 0, by);
  fg.addColorStop(0, "#56584d");
  fg.addColorStop(1, "#3c3e35");
  c.fillStyle = fg;
  c.beginPath();
  c.roundRect(f.x, top - 2, f.w, SLAB + 2, [0, 0, 4, 4]);
  c.fill();
  c.fillStyle = "rgba(255,255,240,0.3)";
  c.fillRect(f.x + 3, top - 2, f.w - 6, 1);
  // Lantern: plinth, post (with a carved band), platform.
  c.fillStyle = "rgba(20,22,16,0.4)";
  ellipse(c, cx, base, 26 * sx, 7 * sx);
  c.fill();
  drum(c, cx, plinthTop, base - 2, 24 * sx, 7 * sx, STONE, STONE_TOP);
  drum(c, cx, plinthTop - 3, plinthTop, 15 * sx, 4.5 * sx, STONE, "#b9bcad");
  drum(c, cx, postTop, plinthTop - 3, 9 * sx, 3 * sx, STONE, "#b3b6a7");
  if (postTop < plinthTop - 14) {
    c.fillStyle = "rgba(40,44,36,0.35)";
    c.fillRect(cx - 9 * sx, (postTop + plinthTop) / 2 - 1, 18 * sx, 2);
  }
  drum(c, cx, deckTop, postTop, 22 * sx, 6 * sx, STONE, STONE_TOP);
  // Firebox: a block with a lit window, split by a mullion.
  const bw = 15 * sx;
  const g = c.createLinearGradient(cx - bw, 0, cx + bw, 0);
  g.addColorStop(0, STONE[0]);
  g.addColorStop(1, STONE[1]);
  c.fillStyle = g;
  c.fillRect(cx - bw, boxTop, bw * 2, deckTop - boxTop);
  const win = c.createLinearGradient(0, boxTop + 3, 0, deckTop - 2);
  win.addColorStop(0, "#fff0b8");
  win.addColorStop(1, "#ff9d3a");
  c.fillStyle = win;
  c.fillRect(cx - bw * 0.55, boxTop + 3, bw * 1.1, deckTop - boxTop - 5);
  c.fillStyle = "rgba(60,40,20,0.7)";
  c.fillRect(cx - 0.75, boxTop + 3, 1.5, deckTop - boxTop - 5);
  // Roof: a wide curved cap with upturned corners; its slope lit from the left.
  const rw = 38 * sx;
  const eaveLine = (c2: Ctx, dy: number) => {
    c2.quadraticCurveTo(cx - rw * 0.6, eave + 3 + dy, cx, eave + 3 + dy);
    c2.quadraticCurveTo(
      cx + rw * 0.6,
      eave + 3 + dy,
      cx + rw + 2,
      eave - 3 + dy,
    );
  };
  c.beginPath();
  c.moveTo(cx - rw - 2, eave - 3);
  eaveLine(c, 0);
  c.lineTo(cx + rw * 0.55, eave - 9);
  c.quadraticCurveTo(cx + 8, apex + 6, cx, apex + 4);
  c.quadraticCurveTo(cx - 8, apex + 6, cx - rw * 0.55, eave - 9);
  c.closePath();
  const rg = c.createLinearGradient(cx - rw, apex, cx + rw, eave);
  rg.addColorStop(0, "#d1d3c4");
  rg.addColorStop(0.45, "#a5a898");
  rg.addColorStop(1, "#5f6358");
  c.fillStyle = rg;
  c.fill();
  // The eave's thickness, dark beneath.
  c.beginPath();
  c.moveTo(cx - rw - 2, eave - 3);
  eaveLine(c, 0);
  c.lineTo(cx + rw + 2, eave);
  c.quadraticCurveTo(cx + rw * 0.6, eave + 6, cx, eave + 6);
  c.quadraticCurveTo(cx - rw * 0.6, eave + 6, cx - rw - 2, eave);
  c.closePath();
  c.fillStyle = "#4a4d44";
  c.fill();
  // Ridges toward the apex.
  c.strokeStyle = "rgba(255,255,240,0.3)";
  c.lineWidth = 1;
  for (const d of [-0.55, 0, 0.55]) {
    c.beginPath();
    c.moveTo(cx + rw * d * 1.05, eave + (d ? -1 : 2.5));
    c.quadraticCurveTo(cx + rw * d * 0.4, eave - 8, cx, apex + 5);
    c.stroke();
  }
  // Finial.
  ellipse(c, cx, apex + 3, 4 * sx, 3.2);
  c.fillStyle = "#9da091";
  c.fill();
  ellipse(c, cx - 1, apex + 2, 1.6, 1.2);
  c.fillStyle = "rgba(255,255,240,0.6)";
  c.fill();
  c.beginPath();
  c.moveTo(cx - 2, apex + 1);
  c.lineTo(cx, apex - 3);
  c.lineTo(cx + 2, apex + 1);
  c.fill();
  // Moss and lichen where rain sits on the roof and plinth.
  for (let i = 0; i < 24; i++) {
    const t = r();
    const [mx, my] =
      i < 14
        ? [cx + (r() - 0.6) * rw * 1.4, eave - 2 - r() * 6]
        : [cx + (r() - 0.6) * 40 * sx, plinthTop + (r() - 0.5) * 5];
    ellipse(c, mx, my, 1.2 + t * 2.4, 0.8 + t * 1.2);
    c.fillStyle = MOSS[i % MOSS.length];
    c.globalAlpha = 0.75;
    c.fill();
    c.globalAlpha = 1;
  }
  // The flame's glow on its own stone.
  glow(c, cx, (boxTop + deckTop) / 2, 26 * sx, 20, WARM, 0.55);
}

/** A long cedar planter of dwarf bamboo, moss and river pebbles. */
function planter(c: Ctx, f: Rect, index: number) {
  const r = rng(700 + index);
  const z = heightOf(f),
    front = f.y + f.h - z,
    bottom = f.y + f.h;
  const rim = 5;
  // Top face: the rim and the soil inside it.
  c.fillStyle = "#7a5130";
  c.fillRect(f.x, f.y, f.w, front - f.y + 1);
  c.fillStyle = "rgba(255,226,180,0.35)";
  c.fillRect(f.x, f.y, f.w, 1.2);
  c.fillRect(f.x, f.y, 1.2, front - f.y);
  const sx0 = f.x + rim,
    sy0 = f.y + rim * 0.8,
    sw = f.w - rim * 2,
    sh = front - f.y - rim * 1.4;
  const soil = c.createLinearGradient(0, sy0, 0, sy0 + sh);
  soil.addColorStop(0, "#2e2016");
  soil.addColorStop(1, "#4a3424");
  c.fillStyle = soil;
  c.fillRect(sx0, sy0, sw, sh);
  // The far rim's shadow on the soil.
  c.fillStyle = "rgba(0,0,0,0.35)";
  c.fillRect(sx0, sy0, sw, 3);
  c.fillRect(sx0, sy0, 2.5, sh);
  // Moss cushions and pebbles.
  for (let i = 0; i < 16; i++)
    moss(
      c,
      r,
      sx0 + 4 + r() * (sw - 8),
      sy0 + 5 + r() * (sh - 8),
      7 + r() * 8,
      MOSS,
    );
  for (let i = 0; i < 14; i++) {
    const x = sx0 + 2 + r() * (sw - 4),
      y = sy0 + 4 + r() * (sh - 6),
      s = 1.6 + r() * 2;
    ellipse(c, x + 0.6, y + 0.8, s, s * 0.7);
    c.fillStyle = "rgba(0,0,0,0.35)";
    c.fill();
    ellipse(c, x, y, s, s * 0.7);
    c.fillStyle = r() < 0.5 ? "#e9e4d6" : "#c9c3b2";
    c.fill();
  }
  // Clumps of dwarf bamboo, back to front so nearer leaves overlap.
  const clumps = Math.max(2, Math.round(sh / 22));
  for (let k = 0; k < clumps; k++) {
    const by = sy0 + 22 + (k / Math.max(1, clumps - 1)) * (sh - 26),
      bx = f.x + f.w / 2 + (r() - 0.5) * sw * 0.4;
    // Stems
    c.strokeStyle = "#5c7a33";
    c.lineWidth = 1;
    for (let s = 0; s < 4; s++) {
      c.beginPath();
      c.moveTo(bx + (s - 1.5) * 2, by);
      c.lineTo(bx + (s - 1.5) * 4 + (r() - 0.5) * 3, by - 12 - r() * 6);
      c.stroke();
    }
    for (let l = 0; l < 14; l++) {
      const a = -Math.PI / 2 + (r() - 0.5) * 2.6,
        len = 9 + r() * 8;
      const ox = bx + (r() - 0.5) * 8,
        oy = by - 6 - r() * 10;
      leaf(c, ox + 0.8, oy + 1.2, a, len, 2.2, "rgba(10,20,6,0.25)");
      leaf(
        c,
        ox,
        oy,
        a,
        len,
        2.2,
        LEAVES[(l + k) % LEAVES.length],
        "rgba(220,240,170,0.35)",
      );
    }
  }
  // Front face: cedar boards, iron corner straps.
  for (let b = 0; b < 3; b++) {
    const y = front + (b * z) / 3,
      bh = z / 3;
    const g = c.createLinearGradient(0, y, 0, y + bh);
    g.addColorStop(0, b ? "#8c5d36" : "#9a6a40");
    g.addColorStop(1, "#6a4426");
    c.fillStyle = g;
    c.fillRect(f.x, y, f.w, bh);
    c.fillStyle = "rgba(30,16,6,0.5)";
    c.fillRect(f.x, y + bh - 1, f.w, 1);
    c.fillStyle = "rgba(30,16,6,0.18)";
    for (let i = 0; i < 6; i++) {
      const gx = f.x + 4 + r() * (f.w - 8);
      c.fillRect(
        gx,
        y + 2 + r() * (bh - 4),
        Math.min(8 + r() * 14, f.x + f.w - 4 - gx),
        0.7,
      );
    }
  }
  c.fillStyle = "rgba(255,226,180,0.3)";
  c.fillRect(f.x, front, f.w, 1.2);
  c.fillStyle = "#2b2a2a";
  c.fillRect(f.x, front, 4, z);
  c.fillRect(f.x + f.w - 4, front, 4, z);
  c.fillStyle = "#8d8a84";
  for (const x of [f.x + 2, f.x + f.w - 2])
    for (const y of [front + 5, bottom - 6]) {
      ellipse(c, x, y, 1.1, 1.1);
      c.fill();
    }
  const ao = c.createLinearGradient(0, front, 0, bottom);
  ao.addColorStop(0, "rgba(0,0,0,0)");
  ao.addColorStop(1, "rgba(20,10,4,0.35)");
  c.fillStyle = ao;
  c.fillRect(f.x, front, f.w, z);
}

function block(c: Ctx, f: Rect, index: number) {
  const p = pieceOf(f);
  if (p === "screen") screen(c, f, index);
  else if (p === "planter") planter(c, f, index);
  else lantern(c, f, index);
}

// ───────────────────────────── round the court ─────────────────────────────

const STANDS_H = 96;

/** The hall's front behind the court: shoji doors between dark posts, a scroll, racks, lanterns. */
function stands(c: Ctx) {
  const r = rng(91);
  const S = STANDS_H;
  // Inside under the eaves: dark above, the floor's light bouncing up below.
  const back = c.createLinearGradient(0, 0, 0, S);
  back.addColorStop(0, "#1c120b");
  back.addColorStop(1, "#3a2516");
  c.fillStyle = back;
  c.fillRect(0, 0, W, S);
  const lintel = 18,
    sill = S - 16;
  // Transom: carved openwork waves against the dark.
  c.fillStyle = "#2b1a0f";
  c.fillRect(0, 0, W, lintel - 6);
  c.strokeStyle = "rgba(205,160,100,0.45)";
  c.lineWidth = 1.2;
  for (let x = 0; x < W; x += 24) {
    c.beginPath();
    c.arc(x + 12, 10, 8, Math.PI, 0);
    c.arc(x + 12, 10, 4, 0, Math.PI, true);
    c.stroke();
  }
  // Lintel beam.
  const lb = c.createLinearGradient(0, lintel - 6, 0, lintel);
  lb.addColorStop(0, TIMBER_LIT);
  lb.addColorStop(1, TIMBER);
  c.fillStyle = lb;
  c.fillRect(0, lintel - 6, W, 6);
  // Bays between posts.
  const bay = 200;
  for (let b = 0; b < W / bay; b++) {
    const x0 = b * bay + 8,
      x1 = (b + 1) * bay - 8;
    const middle = b === 3 || b === 4;
    if (middle) continue;
    // Shoji: glowing paper in a fine lattice.
    const pg = c.createLinearGradient(0, lintel, 0, sill);
    pg.addColorStop(0, css(mix(PAPER, PAPER_SHADE, 0.35)));
    pg.addColorStop(1, css(PAPER));
    c.fillStyle = pg;
    c.fillRect(x0, lintel, x1 - x0, sill - lintel);
    glow(
      c,
      (x0 + x1) / 2,
      (lintel + sill) / 2,
      (x1 - x0) * 0.6,
      40,
      [255, 230, 180],
      0.25,
    );
    c.strokeStyle = "rgba(70,44,24,0.75)";
    c.lineWidth = 1.2;
    for (let x = x0 + 15; x < x1; x += 15) {
      c.beginPath();
      c.moveTo(x, lintel);
      c.lineTo(x, sill);
      c.stroke();
    }
    for (let y = lintel + 13; y < sill; y += 13) {
      c.beginPath();
      c.moveTo(x0, y);
      c.lineTo(x1, y);
      c.stroke();
    }
    // Where two doors meet, and their frames.
    c.fillStyle = TIMBER;
    c.fillRect(x0, lintel, 3, sill - lintel);
    c.fillRect(x1 - 3, lintel, 3, sill - lintel);
    c.fillRect((x0 + x1) / 2 - 1.5, lintel, 3, sill - lintel);
    // Bokken racks before some bays.
    if (b === 1 || b === 6) {
      c.fillStyle = "#2a190e";
      c.fillRect(x0 + 30, 34, 4, sill - 34);
      c.fillRect(x1 - 34, 34, 4, sill - 34);
      for (let k = 0; k < 4; k++) {
        const y = 38 + k * 9;
        c.fillStyle = k % 2 ? "#c9a476" : "#b38d5c";
        c.fillRect(x0 + 24, y, x1 - x0 - 48, 3.5);
        c.fillStyle = "rgba(255,240,210,0.35)";
        c.fillRect(x0 + 24, y, x1 - x0 - 48, 1);
        c.fillStyle = "#3a2a1c";
        c.fillRect(x0 + 24 + (k % 2 ? 0 : x1 - x0 - 70), y - 0.5, 22, 4.5);
      }
    }
  }
  // The alcove in the middle: a hanging scroll, an ikebana vase, a lantern each side.
  const ax0 = 3 * bay + 8,
    ax1 = 5 * bay - 8;
  c.fillStyle = "#4a3a2a";
  c.fillRect(ax0, lintel, ax1 - ax0, sill - lintel);
  const plaster = c.createLinearGradient(0, lintel, 0, sill);
  plaster.addColorStop(0, "#8e7a5c");
  plaster.addColorStop(1, "#b39e7c");
  c.fillStyle = plaster;
  c.fillRect(ax0 + 6, lintel, ax1 - ax0 - 12, sill - lintel);
  speckle(
    c,
    r,
    ax0 + 6,
    lintel,
    ax1 - ax0 - 12,
    sill - lintel,
    500,
    "rgba(255,240,210,0.15)",
    "rgba(60,40,20,0.15)",
  );
  // Scroll
  const sx = 800;
  c.fillStyle = "rgba(0,0,0,0.3)";
  c.fillRect(sx - 20, lintel + 6, 44, sill - lintel - 4);
  c.fillStyle = "#3b5a4a";
  c.fillRect(sx - 22, lintel + 2, 44, sill - lintel - 6);
  c.fillStyle = "#f2e8cf";
  c.fillRect(sx - 15, lintel + 10, 30, sill - lintel - 24);
  c.fillStyle = "#2a1a10";
  c.fillRect(sx - 25, lintel + 1, 50, 3);
  c.fillRect(sx - 25, sill - 6, 50, 4);
  // Calligraphy: a few confident strokes.
  c.strokeStyle = "rgba(20,12,8,0.9)";
  c.lineCap = "round";
  for (const [x0, y0, x1, y1, w] of [
    [-6, 4, 6, 6, 3],
    [0, 3, 0, 20, 3.2],
    [-8, 12, 8, 12, 2.4],
    [-5, 22, 5, 30, 3],
    [5, 22, -3, 34, 2.6],
    [-7, 40, 7, 38, 2.8],
  ]) {
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(sx + x0, lintel + 14 + y0);
    c.lineTo(sx + x1, lintel + 14 + y1);
    c.stroke();
  }
  c.fillStyle = "rgba(170,40,30,0.85)";
  c.fillRect(sx + 6, sill - 22, 5, 5);
  // Ikebana: a low vase with a bamboo sprig and a red camellia.
  c.fillStyle = "#1e2a2a";
  ellipse(c, 700, sill - 6, 16, 5);
  c.fill();
  c.fillRect(686, sill - 14, 28, 8);
  for (let i = 0; i < 6; i++)
    leaf(
      c,
      700,
      sill - 14,
      -Math.PI / 2 + (i - 2.5) * 0.35,
      18 + (i % 3) * 6,
      2.2,
      LEAVES[i % 5],
    );
  ellipse(c, 708, sill - 26, 4, 3.4);
  c.fillStyle = "#c2302b";
  c.fill();
  // Red paper lanterns hanging from the lintel at the bays' posts.
  for (const x of [400, 600, 1000, 1200]) {
    c.strokeStyle = "#1a100a";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x, lintel);
    c.lineTo(x, lintel + 8);
    c.stroke();
    const lg = c.createLinearGradient(x - 10, 0, x + 10, 0);
    lg.addColorStop(0, "#ff7a50");
    lg.addColorStop(0.5, "#e8452f");
    lg.addColorStop(1, "#9a2418");
    c.fillStyle = lg;
    ellipse(c, x, lintel + 20, 10, 12);
    c.fill();
    c.strokeStyle = "rgba(80,20,10,0.5)";
    for (let k = -2; k <= 2; k++) {
      c.beginPath();
      c.ellipse(x, lintel + 20, 10, 12 - Math.abs(k) * 0.2, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x - 10, lintel + 20 + k * 4);
      c.lineTo(x + 10, lintel + 20 + k * 4);
      c.stroke();
    }
    c.fillStyle = "#1a100a";
    c.fillRect(x - 5, lintel + 7, 10, 2.5);
    c.fillRect(x - 5, lintel + 31, 10, 2.5);
    glow(c, x, lintel + 20, 30, 26, [255, 140, 80], 0.35);
  }
  // Posts.
  for (let x = 0; x <= W; x += bay) {
    const pg = c.createLinearGradient(x - 8, 0, x + 8, 0);
    pg.addColorStop(0, TIMBER_LIT);
    pg.addColorStop(0.4, TIMBER);
    pg.addColorStop(1, LACQUER);
    c.fillStyle = pg;
    c.fillRect(x - 8, lintel - 6, 16, S - lintel + 6);
  }
  // Wainscot: dark vertical boards at the foot of the wall.
  for (let x = 0; x < W; x += 22) {
    c.fillStyle = x % 44 ? "#2e1c10" : "#352013";
    c.fillRect(x, sill, 22, S - sill);
    c.fillStyle = "rgba(255,220,170,0.08)";
    c.fillRect(x, sill, 1, S - sill);
  }
  c.fillStyle = TIMBER_LIT;
  c.fillRect(0, sill - 3, W, 3);
  // The eaves' shadow along the top.
  const eaves = c.createLinearGradient(0, 0, 0, 30);
  eaves.addColorStop(0, "rgba(8,4,2,0.6)");
  eaves.addColorStop(1, "rgba(8,4,2,0)");
  c.fillStyle = eaves;
  c.fillRect(0, 0, W, 30);
}

const BEYOND_H = 192;

/** The hall's tiled roof seen from above, the grove's crowns and a sliver of sky behind. */
function beyond(c: Ctx) {
  const B = BEYOND_H;
  const r = rng(61);
  // Sky and grove at the very back.
  const sky = c.createLinearGradient(0, 0, 0, 60);
  sky.addColorStop(0, "#a9cfe0");
  sky.addColorStop(1, "#d8ead9");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, 60);
  for (let i = 0; i < 260; i++) {
    const x = r() * W,
      y = 6 + r() * 60,
      s = 10 + r() * 22;
    ellipse(c, x, y, s, s * 0.7);
    c.fillStyle = LEAVES[i % LEAVES.length];
    c.globalAlpha = 0.85;
    c.fill();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 120; i++) {
    const x = r() * W,
      y = 4 + r() * 60;
    leaf(c, x, y, r() * 6.28, 8 + r() * 8, 2, "rgba(150,200,110,0.6)");
  }
  // Roof: from the ridge at y ≈ 64 down to the eave at the bottom.
  const ridge = 62,
    eave = B - 14;
  const tile = c.createLinearGradient(0, ridge, 0, eave);
  tile.addColorStop(0, "#56606a");
  tile.addColorStop(1, "#3c444c");
  c.fillStyle = tile;
  c.fillRect(0, ridge, W, eave - ridge);
  // Rows of round tiles running down the slope, lit on their left.
  for (let x = 0; x < W; x += 14) {
    const tone = 0.85 + r() * 0.3;
    const g = c.createLinearGradient(x, 0, x + 10, 0);
    g.addColorStop(0, css(mix(hex("#9aa4ad"), [0, 0, 0], 1 - tone)));
    g.addColorStop(0.5, css(mix(hex("#66717b"), [0, 0, 0], 1 - tone)));
    g.addColorStop(1, "#343a41");
    c.fillStyle = g;
    c.fillRect(x + 2, ridge + 6, 9, eave - ridge - 6);
    // Each tile's lap: a dark lip and a lit back.
    for (let y = ridge + 14; y < eave; y += 12) {
      c.fillStyle = "rgba(0,0,0,0.38)";
      c.fillRect(x + 2, y, 9, 1.4);
      c.fillStyle = "rgba(230,240,250,0.12)";
      c.fillRect(x + 3, y + 1.4, 4, 1);
    }
  }
  // Sun across the slope (brighter to the left and toward the eave).
  c.save();
  c.globalCompositeOperation = "soft-light";
  const sun = c.createLinearGradient(0, ridge, W * 0.6, eave);
  sun.addColorStop(0, "rgba(255,240,210,0.5)");
  sun.addColorStop(1, "rgba(255,240,210,0)");
  c.fillStyle = sun;
  c.fillRect(0, ridge, W, eave - ridge);
  c.restore();
  // Ridge beam with its end tiles.
  c.fillStyle = "#2f363c";
  c.fillRect(0, ridge - 6, W, 12);
  c.fillStyle = "rgba(255,255,255,0.18)";
  c.fillRect(0, ridge - 6, W, 2);
  for (let x = 0; x < W; x += 40) {
    c.fillStyle = "#3d454c";
    c.fillRect(x, ridge - 4, 38, 8);
  }
  // Eave: round tile ends in a row, a white plaster band beneath.
  for (let x = 0; x < W; x += 14) {
    ellipse(c, x + 6.5, eave, 6.5, 6);
    c.fillStyle = "#3a4249";
    c.fill();
    ellipse(c, x + 6, eave - 0.5, 4, 3.6);
    c.strokeStyle = "rgba(200,210,220,0.4)";
    c.lineWidth = 1;
    c.stroke();
  }
  c.fillStyle = "#e9e1cf";
  c.fillRect(0, eave + 6, W, 4);
  c.fillStyle = "#1c120b";
  c.fillRect(0, eave + 10, W, B - eave - 10);
  // Moss and lichen in the tiles' joints, and a few fallen leaves on the slope.
  for (let i = 0; i < 160; i++) {
    const x = r() * W,
      y = ridge + 8 + r() * (eave - ridge - 12);
    ellipse(c, x, y, 2 + r() * 3, 1.2);
    c.fillStyle = r() < 0.5 ? "rgba(120,150,70,0.45)" : "rgba(200,190,140,0.3)";
    c.fill();
  }
  for (let i = 0; i < 40; i++)
    leaf(
      c,
      r() * W,
      ridge + 10 + r() * (eave - ridge - 20),
      r() * 6.28,
      7,
      1.6,
      "rgba(196,170,90,0.85)",
    );
  // Shade from the grove on the roof's upper part.
  const shade = c.createLinearGradient(0, ridge, 0, ridge + 50);
  shade.addColorStop(0, "rgba(10,20,10,0.35)");
  shade.addColorStop(1, "rgba(10,20,10,0)");
  c.fillStyle = shade;
  c.fillRect(0, ridge, W, 50);
}

const APRON_H = 96;

/** In front: the deck's edge, a stepping stone, and the raked gravel garden. */
function apron(c: Ctx) {
  const A = APRON_H;
  const r = rng(33);
  gravel(c, 0, 0, W, A, 0, 900);
  // Rocks with raked rings round them, and moss at their feet.
  for (const [x, y, s] of [
    [240, 66, 22],
    [1340, 62, 26],
    [1410, 78, 12],
  ] as const) {
    c.strokeStyle = "rgba(120,110,90,0.35)";
    c.lineWidth = 1.2;
    for (let k = 1; k < 4; k++) {
      ellipse(c, x, y + 2, s + k * 9, (s + k * 9) * K);
      c.stroke();
    }
    rock(c, r, x, y, s);
  }
  // The deck's front: its nosing, then its shaded skirting.
  const top = 0;
  c.fillStyle = TIMBER_LIT;
  c.fillRect(0, top, W, 6);
  c.fillStyle = "rgba(255,226,180,0.3)";
  c.fillRect(0, top, W, 1.2);
  const sk = c.createLinearGradient(0, 6, 0, 30);
  sk.addColorStop(0, "#2e1c10");
  sk.addColorStop(1, "#1a0f08");
  c.fillStyle = sk;
  c.fillRect(0, 6, W, 24);
  for (let x = 40; x < W; x += 160) {
    c.fillStyle = "#3a2414";
    c.fillRect(x - 6, 6, 12, 26);
    c.fillStyle = "rgba(255,226,180,0.15)";
    c.fillRect(x - 6, 6, 2, 26);
  }
  contact(c, 0, 30, W, 14, 0.4);
  // The step: a long flat stone before the deck.
  rock(c, r, 800, 58, 34, 0.25);
}

function rock(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  flat = 0.7,
) {
  shadowLayer(c, (sh) => {
    ellipse(sh, x + SUN.x * s * flat, y + 3, s * 1.05, s * K * 0.8);
    sh.fill();
  });
  const pts: [number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2,
      k = 0.8 + r() * 0.3;
    pts.push([
      x + Math.cos(a) * s * k,
      y + Math.sin(a) * s * K * k - (Math.sin(a) < 0 ? s * flat * 0.6 : 0),
    ]);
  }
  poly(c, pts);
  const g = c.createLinearGradient(x - s, y - s, x + s, y + s * 0.5);
  g.addColorStop(0, "#b9b6a8");
  g.addColorStop(0.5, "#86857a");
  g.addColorStop(1, "#4c4c45");
  c.fillStyle = g;
  c.fill();
  for (let i = 0; i < 8; i++) {
    ellipse(
      c,
      x + (r() - 0.5) * s,
      y + s * 0.2 * K + (r() - 0.2) * s * 0.3,
      2 + r() * 4,
      1.4 + r() * 2,
    );
    c.fillStyle = MOSS[i % 4];
    c.fill();
  }
}

/**
 * Raked white gravel at a world spot: grains, and furrows that follow the
 * deck's edge (its sides, and its front at y 900), mitred at the corners. The
 * apron and the surround both paint it from world coordinates, so the gravel
 * runs on without a seam.
 */
function gravelAt(x: number, y: number): RGB {
  const d = Math.max(-x, x - W, y - H);
  const furrow =
    0.5 + 0.5 * Math.sin(d * 0.75 + valueNoise(x / 200, y / 200, 4) * 2);
  const grain = valueNoise(x / 1.8, y / 1.6, 8);
  return ramp(GRAVEL, 0.35 + (furrow - 0.5) * 0.4 + (grain - 0.5) * 0.5);
}
/** Raked gravel over a rect (wx0, wy0: world x and y of the rect's corner). */
function gravel(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  wx0: number,
  wy0: number,
) {
  texture(c, x0, y0, w, h, 2, (x, y) => gravelAt(x - x0 + wx0, y - y0 + wy0));
}

/** The deck's outline grown by d (world px), corners rounded: where the gravel ends. */
function gravelEdge(c: Ctx, d: number, ox: number, oy: number) {
  c.beginPath();
  c.roundRect(-d + ox, -400 + oy, W + 2 * d, 400 + H + 96 + d, d * 0.9);
}

/** Everything round the court: raked gravel by the deck, an edging of stones, moss and the bamboo grove. */
/**
 * Round the court, its pure work over frames (Prepare): the moss's texels in
 * three parts, then the gravel's and the grove's shade. Painted in one go it
 * was 0.9–1.3 s at a 6x CPU throttle.
 */
function* prepareSurround(): Prepare {
  const SR = { x: -800, y: -288, w: 3200, h: 288 + 900 + 96 + 800 };
  // Local px from the surround's corner: world = local + (SR.x, SR.y).
  const ox = -SR.x,
    oy = -SR.y;
  const far = (x: number, y: number) =>
    Math.hypot(Math.max(0, -x, x - W), Math.max(0, y - (H + 96)));
  // Moss and leaf litter.
  const moss = yield* texelStages(0, 0, SR.w, SR.h, 6, 3, (lx, ly) => {
    const x = lx + SR.x,
      y = ly + SR.y;
    const n = fbm(x / 160, y / 160, 3, 3),
      fine = valueNoise(x / 9, y / 9, 5);
    const col = ramp(
      [hex("#2a3a17"), hex("#3e5424"), hex("#58702f"), hex("#6f8636")],
      n * 0.9 + (fine - 0.5) * 0.35,
    );
    // Litter: dry bamboo leaves in drifts.
    const litter = clamp01((valueNoise(x / 46, y / 46, 9) - 0.62) * 4) * fine;
    return mix(col, hex("#9a8550"), litter * 0.7);
  });
  yield;
  // Raked gravel in a band round the deck.
  const G = 74;
  const raked = (lx: number, ly: number) => gravelAt(lx + SR.x, ly + SR.y);
  // Only round the deck (the floor, stands and apron cover the rest).
  const bandH = oy + H + 96 + G + 4;
  // Each band reaches 8 px under the strips beside it, so their edges blend
  // into gravel, not moss.
  const gravel = [
    yield* texelStages(ox - G - 4, 0, G + 12, bandH, 2, 1, raked),
    yield* texelStages(ox + W - 8, 0, G + 12, bandH, 2, 1, raked),
    yield* texelStages(ox, oy + H + 96 - 8, W, G + 12, 2, 1, raked),
  ];
  // The grove darkens away from the court.
  const shade = yield* texelStages(0, 0, SR.w, SR.h, 8, 1, (lx, ly) => {
    const d = far(lx + SR.x, ly + SR.y);
    return [8, 14, 6, Math.round(clamp01((d - 200) / 560) * 0.66 * 255)];
  });
  return (c) => drawSurround(c, { SR, ox, oy, far, G, moss, gravel, shade });
}
/** Round the court: every canvas call, in one go. */
function drawSurround(
  c: Ctx,
  {
    SR,
    ox,
    oy,
    far,
    G,
    moss,
    gravel,
    shade,
  }: {
    SR: Rect;
    ox: number;
    oy: number;
    far: (x: number, y: number) => number;
    G: number;
    moss: Texels;
    gravel: Texels[];
    shade: Texels;
  },
) {
  const r = rng(17);
  drawTexels(c, moss);
  c.save();
  gravelEdge(c, G, ox, oy);
  c.clip();
  for (const t of gravel) drawTexels(c, t);
  c.restore();
  // Edging stones along the gravel's edge.
  const edge: [number, number][] = [];
  for (let y = SR.y + 10; y < H + 96; y += 13) edge.push([-G, y], [W + G, y]);
  for (let x = -G + 20; x < W + G - 20; x += 13) edge.push([x, H + 96 + G]);
  edge.push([-G + 8, H + 96 + G - 8], [W + G - 8, H + 96 + G - 8]);
  for (const [x, y] of edge) {
    const s = 6 + r() * 3;
    ellipse(c, x + ox + 1.5, y + oy + 2, s, s * 0.7);
    c.fillStyle = "rgba(10,14,6,0.45)";
    c.fill();
    ellipse(c, x + ox, y + oy, s, s * 0.7);
    const g = c.createLinearGradient(
      x + ox - s,
      y + oy - s,
      x + ox + s,
      y + oy + s,
    );
    g.addColorStop(0, "#a9a596");
    g.addColorStop(1, "#5a5a50");
    c.fillStyle = g;
    c.fill();
  }
  // Sasa ground cover beyond the stones.
  for (let i = 0; i < 1800; i++) {
    const x = SR.x + r() * SR.w,
      y = SR.y + r() * SR.h;
    const d = far(x, y);
    if (d < G + 14) continue;
    leaf(
      c,
      x + ox,
      y + oy,
      -Math.PI / 2 + (r() - 0.5) * 2.4,
      7 + r() * 7,
      2,
      LEAVES[i % LEAVES.length],
    );
  }
  // Bamboo culms, back to front.
  const culms: { x: number; y: number; h: number; w: number }[] = [];
  for (let i = 0; i < 900; i++) {
    const x = SR.x + r() * SR.w,
      y = SR.y + r() * SR.h;
    if (far(x, y) < G + 70) continue;
    culms.push({ x, y, h: 110 + r() * 140, w: 5 + r() * 6 });
  }
  culms.sort((a, b) => a.y - b.y);
  shadowLayer(
    c,
    (s) => {
      s.lineCap = "round";
      for (const k of culms) {
        s.lineWidth = k.w;
        s.beginPath();
        s.moveTo(k.x + ox, k.y + oy);
        s.lineTo(k.x + ox + SUN.x * 60, k.y + oy + SUN.y * 60 + 3);
        s.stroke();
      }
    },
    0.35,
    5,
  );
  for (const k of culms) {
    const x = k.x + ox,
      y = k.y + oy;
    const g = c.createLinearGradient(x - k.w / 2, 0, x + k.w / 2, 0);
    g.addColorStop(0, "#b5cc72");
    g.addColorStop(0.45, "#7aa046");
    g.addColorStop(1, "#3c5822");
    c.fillStyle = g;
    c.fillRect(x - k.w / 2, y - k.h, k.w, k.h);
    c.fillStyle = "rgba(30,50,20,0.75)";
    for (let ny = y - 16; ny > y - k.h; ny -= 24 + (k.w % 3) * 3) {
      c.fillRect(x - k.w / 2 - 0.6, ny, k.w + 1.2, 1.8);
      c.fillStyle = "rgba(230,240,190,0.4)";
      c.fillRect(x - k.w / 2, ny + 1.8, k.w * 0.45, 1);
      c.fillStyle = "rgba(30,50,20,0.75)";
    }
    // A crown of leaves, in two tones.
    for (let l = 0; l < 14; l++) {
      const a = Math.PI * (r() < 0.5 ? 0.92 : 0.08) + (r() - 0.5) * 1.1;
      leaf(
        c,
        x + (r() - 0.5) * 6,
        y - k.h + r() * 40,
        a,
        16 + r() * 14,
        3.2,
        l < 7 ? "#2f5a26" : LEAVES[l % LEAVES.length],
      );
    }
  }
  // Stone lanterns at the deck's front corners.
  for (const [x, y] of [
    [-38, H + 96 + 40],
    [W + 38, H + 96 + 40],
  ] as const)
    lantern(c, { x: x + ox - 30, y: y + oy - 60, w: 60, h: 60 }, x);
  drawTexels(c, shade);
}

export const BAMBOO_DOJO: CourtArt = {
  floor: (c, layout) => finish(prepareFloor(layout))(c),
  prepareFloor,
  block: (c, f, i) => block(c, f, i),
  stands,
  apron,
  beyond,
  surround: (c) => finish(prepareSurround())(c),
  prepareSurround,
};
export const DOJO_PIECE = { pieceOf, heightOf };
