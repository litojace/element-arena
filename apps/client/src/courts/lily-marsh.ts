import type { CourtLayout, Hazard } from "@arena/shared";
import type { CourtArt } from "./types";
import { type Afloat, pondSwell } from "./pond-swell";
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
  blob,
  texture,
  speckle,
  grade,
  vignette,
  leaf,
  moss,
  layer,
  clamp01,
} from "./kit";

/**
 * Lily Marsh (the tide-pools court): a firm marsh meadow at golden hour.
 * Short grass and clover with a worn trail and mossy stepping stones; two
 * clear lily ponds (the hazards at rest) with lotus flowers and reeds on
 * their far rims. Mossy hollow logs and stone frogs on lily-pad plinths are
 * the cover. Behind, a bank of earth and roots under weeping willows and
 * misty water; in front, the meadow drops to shallow water; marsh water and
 * reed beds all round.
 *
 * Everything round the court (stands, beyond, apron, surround) is painted in
 * world coordinates by shared functions, so the strips meet without seams.
 */

// ── palette ──
const GRASS: RGB[] = [
  hex("#4a6329"),
  hex("#617f35"),
  hex("#7c983f"),
  hex("#9aae4e"),
  hex("#bec168"),
];
const LUSH: RGB[] = [
  hex("#2f4520"),
  hex("#43602a"),
  hex("#5c7d33"),
  hex("#7c9a40"),
];
const EARTH: RGB[] = [
  hex("#2a2015"),
  hex("#3f311f"),
  hex("#574429"),
  hex("#735c38"),
  hex("#8e7650"),
];
const TRAIL: RGB = hex("#a29c62");
const WATER: RGB[] = [
  hex("#173431"),
  hex("#21463f"),
  hex("#2e5b51"),
  hex("#3f6f5e"),
  hex("#5a8670"),
];
const POND_DEEP: RGB = hex("#175a60"),
  POND_SHALLOW: RGB = hex("#6aa88c");
const BOTTOM: RGB[] = [
  hex("#4b4630"),
  hex("#6a6344"),
  hex("#8b815c"),
  hex("#a49a72"),
];
const SKY: RGB = [255, 214, 150];
const BARK: RGB[] = [
  hex("#2a1b0f"),
  hex("#43301d"),
  hex("#5f4429"),
  hex("#7f5f3a"),
  hex("#a3814f"),
];
const STONE: RGB[] = [
  hex("#4f5747"),
  hex("#6d7763"),
  hex("#8f9a82"),
  hex("#b3bca1"),
  hex("#cdd3ba"),
];
/** The frogs' carved stone: greyer and mossier than the stepping stones. */
const FROG: RGB[] = [
  hex("#4c5444"),
  hex("#6c745c"),
  hex("#8f9878"),
  hex("#b2b894"),
  hex("#d6d6b0"),
];
const MOSS = ["#56762b", "#6a8c33", "#83a641", "#47631f"];
const LEAVES = ["#4f8a3a", "#62a046", "#3d7130", "#79b351", "#2f5a26"];
const REED = ["#5e7a30", "#7a9440", "#93a84c", "#4a6326", "#b0b45c"];
const PADS: RGB[] = [
  hex("#2f6a2c"),
  hex("#45883a"),
  hex("#68a64a"),
  hex("#8cc062"),
];
const LOTUS = ["#fde3ea", "#f8b9ca", "#ee8eaa", "#d9668a"];
const WILLOW = [
  "#c3c460",
  "#a2b44c",
  "#82a03f",
  "#628434",
  "#486a2b",
  "#34522a",
];

const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

// ── what each block is, from its footprint ──
type Piece = "log" | "logEnd" | "frog";
function pieceOf(f: Rect): Piece {
  if (f.w >= f.h * 1.8) return "log";
  if (f.h >= f.w * 1.35) return "logEnd";
  return "frog";
}
/** How tall a piece's front face stands (its top face fills the rest of the footprint). */
function heightOf(f: Rect): number {
  const p = pieceOf(f);
  return p === "log"
    ? Math.round(Math.min(48, f.h * 0.62))
    : p === "logEnd"
      ? Math.round(Math.min(f.w * 0.8, f.h * 0.6))
      : f.h;
}

// ───────────────────────────── floor ─────────────────────────────

/** The worn trail's middle line, weaving between the ponds. */
const trailY = (x: number) =>
  450 + 105 * Math.sin(x / 250 + 0.55) + 18 * Math.sin(x / 97 + 1.3);
/** Where boardwalks cross damp dips in the trail (x from, x to). */
const BOARDWALKS: readonly [number, number][] = [
  [236, 372],
  [1226, 1352],
];

type Pond = { x: number; y: number; r: number };
/**
 * A pond's water is a true circle of its hazard's radius (not squashed by the
 * camera): the rules slow and splash anyone inside that circle, and the surge
 * warning is drawn as one.
 */
const PY = 1;
const poolsOf = (layout: CourtLayout) =>
  layout.hazards.filter((h: Hazard) => h.kind === "pool");
const pondsOf = (layout: CourtLayout): Pond[] =>
  poolsOf(layout).map((h) => ({ x: h.x, y: h.y, r: h.radius }));
/** A point's distance from a pond's middle, in pond radii (1 = the water's edge). */
const pondD = (p: Pond, x: number, y: number) =>
  Math.hypot((x - p.x) / p.r, (y - p.y) / (p.r * PY));
const nearPond = (ponds: Pond[], x: number, y: number, d: number) =>
  ponds.some((p) => pondD(p, x, y) < d);

function meadow(c: Ctx, ponds: Pond[]) {
  // The broad tones (patches, clover, the trail, damp earth) are soft: worked out coarse.
  texture(c, 0, 0, W, H, 6, (x, y) => {
    const n = fbm(x / 300, y / 210, 3, 2);
    const m = valueNoise(x / 42, y / 30, 5);
    let t = 0.5 + (n - 0.5) * 0.6 + (m - 0.5) * 0.22;
    // A little damper and darker toward the far bank.
    t -= smooth(160, 30, y) * 0.12;
    let col = ramp(GRASS, t);
    // Broad patches: sun-dried straw here, deep lush grass there.
    const patch = valueNoise(x / 190, y / 150, 15);
    col = mix(col, hex("#b2a65c"), clamp01((patch - 0.56) * 3.2) * 0.3);
    col = mix(col, hex("#4f6e2c"), clamp01((0.44 - patch) * 3.2) * 0.3);
    // Clover patches: cooler, rounder greens.
    const cl = clamp01((valueNoise(x / 70, y / 52, 11) - 0.64) * 5);
    if (cl > 0) col = mix(col, hex("#4f7d3c"), cl * 0.28);
    // The worn trail: dry, paler grass.
    const dt = Math.abs(y - trailY(x)) / 20;
    if (dt < 1.5) {
      const w =
        smooth(1.5, 0.3, dt) * (0.55 + 0.45 * valueNoise(x / 26, y / 18, 13));
      col = mix(col, TRAIL, w * 0.36);
    }
    // Damp dips under the boardwalks.
    for (const [b0, b1] of BOARDWALKS)
      if (x > b0 - 20 && x < b1 + 20 && dt < 1.6) {
        const w =
          smooth(1.6, 0.6, dt) *
          smooth(b0 - 20, b0 + 10, x) *
          smooth(b1 + 20, b1 - 10, x);
        col = mix(col, ramp(EARTH, 0.4), w * 0.75);
      }
    // Damp earth round the ponds.
    for (const p of ponds) {
      const d = pondD(p, x, y);
      if (d < 1.75) {
        const w = smooth(1.75, 1.02, d);
        col = mix(col, ramp(EARTH, 0.42), w * w * 0.8);
      }
    }
    return col;
  });
  // Blades and flecks: fine light and dark over it.
  texture(c, 0, 0, W, H, 2, (x, y) => {
    const v =
      (valueNoise(x / 1.7, y / 4.4, 7) - 0.5) * 0.3 +
      (valueNoise(x / 5.5, y / 4, 9) - 0.5) * 0.14;
    return v > 0
      ? [226, 222, 132, Math.min(255, v * 330)]
      : [26, 38, 12, Math.min(255, -v * 380)];
  });
}

/** Tufts, clover, flowers and leaves; sparse in the middle so the fight reads. */
function meadowDetails(c: Ctx, ponds: Pond[], blocks: readonly Rect[]) {
  const r = rng(23);
  const calm = (x: number, y: number) =>
    clamp01((Math.hypot((x - 800) / 1.3, y - 450) - 120) / 380);
  const inBlock = (x: number, y: number) =>
    blocks.some(
      (f) =>
        x > f.x - 4 && x < f.x + f.w + 4 && y > f.y - 4 && y < f.y + f.h + 4,
    );
  // Grass tufts: blades batched by colour.
  const blades: Path2D[] = [new Path2D(), new Path2D(), new Path2D()];
  const tips = new Path2D();
  for (let i = 0; i < 1100; i++) {
    const x = 6 + r() * (W - 12),
      y = 26 + r() * (H - 30);
    if (
      r() > 0.25 + 0.75 * calm(x, y) ||
      nearPond(ponds, x, y, 1.12) ||
      inBlock(x, y)
    )
      continue;
    const n = 3 + Math.floor(r() * 4),
      h = 3 + r() * 4.5;
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + ((k + 0.5) / n - 0.5) * 1.5 + (r() - 0.5) * 0.4,
        bh = h * (0.6 + r() * 0.6);
      const bx = x + (r() - 0.5) * 2;
      const ex = bx + Math.cos(a) * bh,
        ey = y + Math.sin(a) * bh;
      const p = blades[Math.floor(r() * 3)];
      p.moveTo(bx, y);
      p.quadraticCurveTo(bx + Math.cos(a) * bh * 0.3, y - bh * 0.7, ex, ey);
      if (r() < 0.3) {
        tips.moveTo(bx + (ex - bx) * 0.7, y + (ey - y) * 0.7);
        tips.lineTo(ex, ey);
      }
    }
  }
  c.lineCap = "round";
  c.lineWidth = 1;
  ["rgba(52,68,26,0.6)", "rgba(96,120,46,0.7)", "rgba(140,156,66,0.7)"].forEach(
    (s, k) => {
      c.strokeStyle = s;
      c.stroke(blades[k]);
    },
  );
  c.strokeStyle = "rgba(226,214,130,0.45)";
  c.stroke(tips);
  // Clover: three round leaflets.
  const clover = [new Path2D(), new Path2D()];
  for (let i = 0; i < 340; i++) {
    const x = 10 + r() * (W - 20),
      y = 30 + r() * (H - 40);
    if (
      r() > 0.35 + 0.65 * calm(x, y) ||
      nearPond(ponds, x, y, 1.15) ||
      inBlock(x, y)
    )
      continue;
    if (valueNoise(x / 70, y / 52, 11) < 0.5) continue;
    const p = clover[i % 2];
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + r();
      const lx = x + Math.cos(a) * 1.6,
        ly = y + Math.sin(a) * 1.6 * K;
      p.moveTo(lx + 1.5, ly);
      p.ellipse(lx, ly, 1.5, 1.2, 0, 0, Math.PI * 2);
    }
  }
  c.fillStyle = "rgba(60,104,50,0.85)";
  c.fill(clover[0]);
  c.fillStyle = "rgba(88,134,62,0.85)";
  c.fill(clover[1]);
  // Fallen willow leaves.
  for (let i = 0; i < 70; i++) {
    const x = 20 + r() * (W - 40),
      y = 30 + r() * (H - 50);
    if (r() > calm(x, y) || nearPond(ponds, x, y, 1.1) || inBlock(x, y))
      continue;
    leaf(
      c,
      x,
      y,
      r() * 6.28,
      5 + r() * 3,
      1.1,
      r() < 0.5 ? "rgba(200,184,90,0.7)" : "rgba(170,170,70,0.7)",
      undefined,
      0.2,
    );
  }
  // Small flowers: daisies and buttercups, kept off the middle.
  for (let i = 0; i < 160; i++) {
    const x = 20 + r() * (W - 40),
      y = 34 + r() * (H - 50);
    if (r() > calm(x, y) * 0.9 || nearPond(ponds, x, y, 1.2) || inBlock(x, y))
      continue;
    const daisy = r() < 0.55;
    ellipse(c, x + 0.6, y + 0.8, 2.4, 1.4);
    c.fillStyle = "rgba(20,30,10,0.25)";
    c.fill();
    if (daisy) {
      c.fillStyle = "#f6f1e0";
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        ellipse(c, x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.0, 1.1, 0.8);
        c.fill();
      }
      ellipse(c, x, y, 0.9, 0.7);
      c.fillStyle = "#f2c443";
      c.fill();
    } else {
      ellipse(c, x, y, 1.6, 1.2);
      c.fillStyle = "#f4cf3e";
      c.fill();
      ellipse(c, x - 0.5, y - 0.4, 0.6, 0.4);
      c.fillStyle = "rgba(255,250,210,0.8)";
      c.fill();
    }
  }
}

/** A flat mossy stone set in the grass (stepping stones and strays). */
function flatStone(c: Ctx, r: () => number, x: number, y: number, s: number) {
  const pts: [number, number][] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.3,
      k = 0.82 + r() * 0.26;
    pts.push([x + Math.cos(a) * s * k, y + Math.sin(a) * s * K * 0.85 * k]);
  }
  // Sunk in the turf: a dark rim on its lower right, a lit lip on its upper left.
  c.save();
  c.translate(1.2, 1.4);
  poly(c, pts);
  c.fillStyle = "rgba(24,30,14,0.45)";
  c.fill();
  c.restore();
  poly(c, pts);
  const g = c.createLinearGradient(x - s, y - s * K, x + s, y + s * K);
  g.addColorStop(0, css(STONE[3]));
  g.addColorStop(0.55, css(STONE[2]));
  g.addColorStop(1, css(STONE[1]));
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  speckle(
    c,
    r,
    x - s,
    y - s * K,
    s * 2,
    s * K * 2,
    Math.round(s * s * 0.5),
    "rgba(255,255,235,0.3)",
    "rgba(40,46,30,0.3)",
    1,
  );
  // Moss creeping in from the edge.
  for (let i = 0; i < 6; i++) {
    const a = r() * Math.PI * 2;
    ellipse(
      c,
      x + Math.cos(a) * s * 0.9,
      y + Math.sin(a) * s * K * 0.8,
      2 + r() * s * 0.25,
      1.4 + r() * 2,
    );
    c.fillStyle = MOSS[i % 4];
    c.globalAlpha = 0.8;
    c.fill();
    c.globalAlpha = 1;
  }
  c.restore();
  c.strokeStyle = "rgba(255,250,225,0.35)";
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(x, y, s * 0.92, s * K * 0.78, 0, Math.PI * 1.05, Math.PI * 1.65);
  c.stroke();
}

function stones(c: Ctx, ponds: Pond[], blocks: readonly Rect[]) {
  const r = rng(51);
  const clear = (x: number, y: number, s: number) =>
    !nearPond(ponds, x, y, 1.3) &&
    !blocks.some(
      (f) =>
        x > f.x - s && x < f.x + f.w + s && y > f.y - s && y < f.y + f.h + s,
    );
  // Stepping stones along the trail, not in the middle.
  for (let x = 60 + r() * 30; x < W - 40; x += 62 + r() * 26) {
    if (
      Math.abs(x - 800) < 210 ||
      BOARDWALKS.some(([b0, b1]) => x > b0 - 30 && x < b1 + 30)
    )
      continue;
    const y = trailY(x) + (r() - 0.5) * 12;
    const s = 13 + r() * 6;
    if (clear(x, y, s + 6)) flatStone(c, r, x, y, s);
  }
  // A few strays.
  for (const [x, y, s] of [
    [140, 150, 12],
    [1450, 760, 13],
    [330, 790, 9],
    [1270, 130, 10],
    [1520, 250, 8],
    [90, 640, 9],
  ] as const)
    if (clear(x, y, s + 6)) flatStone(c, r, x, y, s);
}

/** Weathered planks laid across the trail's damp dips. */
function boardwalks(c: Ctx, ponds: Pond[], blocks: readonly Rect[]) {
  const r = rng(57);
  for (const [b0, b1] of BOARDWALKS) {
    for (let x = b0; x < b1; x += 10.2) {
      const y = trailY(x);
      if (nearPond(ponds, x, y, 1.35)) continue;
      if (
        blocks.some(
          (f) =>
            x > f.x - 12 &&
            x < f.x + f.w + 12 &&
            y > f.y - 30 &&
            y < f.y + f.h + 30,
        )
      )
        continue;
      const dy = (trailY(x + 1) - trailY(x - 1)) / 2;
      const tl = Math.hypot(1, dy);
      const tx = 1 / tl,
        ty = dy / tl;
      // Across the path, on the ground (squashed by the camera).
      const half = 25 + (r() - 0.5) * 4,
        ax = -ty * half,
        ay = tx * half * K;
      const wd = 4.6;
      const jog = (r() - 0.5) * 3;
      const pts: [number, number][] = [
        [x - tx * wd + ax + jog, y - ty * wd + ay],
        [x + tx * wd + ax + jog, y + ty * wd + ay],
        [x + tx * wd - ax, y + ty * wd - ay],
        [x - tx * wd - ax, y - ty * wd - ay],
      ];
      c.save();
      c.translate(1.5, 2);
      poly(c, pts);
      c.fillStyle = "rgba(20,16,8,0.45)";
      c.fill();
      c.restore();
      poly(c, pts);
      const tone = r();
      const g = c.createLinearGradient(
        x - wd,
        y - half * K,
        x + wd,
        y + half * K,
      );
      g.addColorStop(0, css(mix(hex("#b59a72"), hex("#9a8462"), tone)));
      g.addColorStop(1, css(mix(hex("#7c6548"), hex("#6a5a44"), tone)));
      c.fillStyle = g;
      c.fill();
      c.save();
      c.clip();
      // Grain along the plank, and moss in its cracks.
      c.strokeStyle = "rgba(60,44,26,0.45)";
      c.lineWidth = 0.5;
      c.beginPath();
      for (let k = 0; k < 3; k++) {
        const o = (k - 1) * 2.6 + (r() - 0.5);
        c.moveTo(x + tx * o + ax, y + ty * o + ay);
        c.lineTo(x + tx * o - ax, y + ty * o - ay);
      }
      c.stroke();
      if (r() < 0.5)
        mossSpots(c, r, x - 4, y + half * K * (r() - 0.5), 8, 4, 2, 2);
      c.restore();
      // Its sunlit left edge.
      c.strokeStyle = "rgba(255,240,210,0.4)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(pts[0][0] + 0.4, pts[0][1]);
      c.lineTo(pts[3][0] + 0.4, pts[3][1]);
      c.stroke();
      // Two nails at each end.
      c.fillStyle = "rgba(40,34,30,0.7)";
      for (const e of [0.78, -0.78]) {
        ellipse(c, x + ax * e, y + ay * e, 0.8, 0.6);
        c.fill();
      }
    }
  }
}

// ── the ponds ──

function lilyPad(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  notch: number,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, K);
  const path = () => {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, s, notch + 0.2, notch + Math.PI * 2 - 0.2);
    c.closePath();
  };
  // Its shadow on the water, below and to the right.
  c.save();
  c.translate(s * 0.12, s * 0.2);
  path();
  c.fillStyle = "rgba(10,30,26,0.35)";
  c.fill();
  c.restore();
  path();
  const g = c.createLinearGradient(-s, -s, s, s);
  const tone = r() * 0.4;
  g.addColorStop(0, css(mix(PADS[3], PADS[2], tone)));
  g.addColorStop(0.55, css(mix(PADS[2], PADS[1], tone)));
  g.addColorStop(1, css(mix(PADS[1], PADS[0], tone)));
  c.fillStyle = g;
  c.fill();
  // Veins from the middle.
  c.strokeStyle = "rgba(200,230,140,0.3)";
  c.lineWidth = 0.8;
  c.beginPath();
  for (let k = 1; k < 9; k++) {
    const a = notch + 0.2 + (k / 9) * (Math.PI * 2 - 0.4);
    c.moveTo(0, 0);
    c.lineTo(Math.cos(a) * s * 0.92, Math.sin(a) * s * 0.92);
  }
  c.stroke();
  // A lit rim on its upper left, a darker one where it curls.
  c.lineWidth = 1.2;
  c.strokeStyle = "rgba(220,240,160,0.5)";
  c.beginPath();
  c.arc(0, 0, s - 0.6, Math.PI * 0.95, Math.PI * 1.6);
  c.stroke();
  c.strokeStyle = "rgba(20,50,20,0.5)";
  c.beginPath();
  c.arc(0, 0, s - 0.6, Math.PI * 0.1, Math.PI * 0.7);
  c.stroke();
  c.restore();
}

/** A pink lotus: a cup of petals on its pad, a golden heart. */
function lotus(c: Ctx, x: number, y: number, s: number) {
  ellipse(c, x + s * 0.5, y + s * 0.25, s * 1.1, s * 0.45);
  c.fillStyle = "rgba(10,30,20,0.3)";
  c.fill();
  // Back petals, then the side petals, then the front ones.
  const petal = (a: number, l: number, w: number, fill: string) =>
    leaf(c, x, y, a, l, w, fill, "rgba(255,255,255,0.35)", 0.04);
  for (const [a, k] of [
    [-Math.PI / 2 - 0.35, 0],
    [-Math.PI / 2 + 0.35, 0],
    [-Math.PI / 2, 1],
  ] as const)
    petal(a, s * 1.25, s * 0.42, LOTUS[k + 1]);
  for (const a of [Math.PI + 0.25, -0.25, Math.PI + 0.7, -0.7])
    petal(a, s * 1.05, s * 0.38, LOTUS[2]);
  for (const a of [-Math.PI / 2 - 0.85, -Math.PI / 2 + 0.85])
    petal(a, s * 1.1, s * 0.4, LOTUS[1]);
  ellipse(c, x, y - s * 0.3, s * 0.38, s * 0.24);
  c.fillStyle = "#f5c443";
  c.fill();
  ellipse(c, x - s * 0.1, y - s * 0.36, s * 0.16, s * 0.1);
  c.fillStyle = "#fff0a0";
  c.fill();
  for (const a of [Math.PI * 0.62, Math.PI * 0.38, Math.PI / 2])
    petal(a - Math.PI, s * 0.7, s * 0.34, LOTUS[0]);
  glow(c, x, y - s * 0.3, s * 2, s * 1.2, [255, 190, 210], 0.18);
}

/** Slender reed blades (and cattails) rising from (x, y). */
function reedClump(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  h: number,
  n: number,
  cattails = 0,
) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 0.9,
      l = h * (0.55 + r() * 0.5);
    const bx = x + (r() - 0.5) * 7;
    leaf(
      c,
      bx,
      y,
      a,
      l,
      1.5 + r() * 0.8,
      REED[i % REED.length],
      undefined,
      0.08 + r() * 0.08,
    );
  }
  for (let i = 0; i < cattails; i++) {
    const bx = x + (r() - 0.5) * 8,
      th = h * (0.9 + r() * 0.35),
      lean = (r() - 0.5) * 5;
    c.strokeStyle = "#6c7f36";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(bx, y);
    c.quadraticCurveTo(bx + lean * 0.3, y - th * 0.5, bx + lean, y - th);
    c.stroke();
    const hx = bx + lean * 0.9,
      hy = y - th * 0.82;
    c.save();
    c.translate(hx, hy);
    c.rotate(lean * 0.03);
    const g = c.createLinearGradient(-2.5, 0, 2.5, 0);
    g.addColorStop(0, "#8a5a32");
    g.addColorStop(0.5, "#6a3f22");
    g.addColorStop(1, "#3e2412");
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(-2.4, -6, 4.8, 12, 2.4);
    c.fill();
    c.fillStyle = "rgba(255,220,170,0.35)";
    c.fillRect(-1.6, -4.5, 1, 8);
    c.restore();
  }
}

/**
 * What lies in and round pond `index`, by its own numbers: the painter
 * draws it, and the moving water passes round its pads (afloatOn).
 */
function pondParts({ x, y, r: R }: Pond, index: number) {
  const r = rng(140 + index * 31),
    Ry = R * PY;
  const pebbles = Array.from({ length: 26 }, () => {
    const a = r() * Math.PI * 2,
      d = R + 3 + r() * 10,
      s = 0.8 + r() * 1.8;
    return {
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d * PY,
      s,
      pale: r() < 0.5,
    };
  });
  const reflections = Array.from({ length: 26 }, () => {
    const a = Math.PI * (1.18 + r() * 0.64);
    return {
      x: x + Math.cos(a) * R * 0.98,
      y: y + Math.sin(a) * Ry + 4,
      wide: 1 + r() * 1.5,
      dx: (r() - 0.5) * 3,
      dy: 6 + r() * 12,
    };
  });
  // Lily pads, mostly toward the rim: x, y and size.
  const pads: [number, number, number][] = [];
  for (let i = 0; i < 40 && pads.length < 9; i++) {
    const a = r() * Math.PI * 2,
      d = 0.45 + r() * 0.42,
      s = 8 + r() * 9;
    const px = x + Math.cos(a) * R * d,
      py = y + Math.sin(a) * Ry * d;
    if (
      pads.some(
        ([qx, qy, qs]) => Math.hypot(qx - px, (qy - py) / K) < qs + s + 2,
      )
    )
      continue;
    if (Math.hypot((px - x) / (R - s - 3), (py - y) / (Ry - s * K - 3)) > 1)
      continue;
    pads.push([px, py, s]);
  }
  pads.sort((a, b) => a[1] - b[1]);
  const big = [...pads].sort((a, b) => b[2] - a[2]);
  return {
    r,
    pebbles,
    reflections,
    pads,
    /** The biggest pads carry a lotus. */
    lotuses: big
      .slice(0, index % 2 ? 1 : 2)
      .map(([px, py, s]) => ({ x: px, y: py - 1, s: Math.min(9, s * 0.62) })),
    /** The next one, a bud on its stem. */
    bud: big[2],
  };
}
/** What floats on a pond, with a little room for its edge and its flowers. */
function afloatOn(p: Pond, index: number): Afloat[] {
  const { pads, lotuses, bud } = pondParts(p, index);
  return [
    ...pads.map(([x, y, s]) => ({
      x: x + 0.6,
      y: y + 1,
      rx: s + 2.5,
      ry: s * K + 3,
    })),
    ...lotuses.map(({ x, y, s }) => ({
      x,
      y: y - s * 0.4,
      rx: s * 1.6,
      ry: s * 1.5,
    })),
    ...(bud ? [{ x: bud[0] + 4, y: bud[1] - 8, rx: 5, ry: 10 }] : []),
  ];
}

function pondWater(c: Ctx, p: Pond, index: number) {
  const { r, pebbles, reflections, pads, lotuses, bud } = pondParts(p, index);
  const { x, y, r: R } = p;
  const Ry = R * PY;
  // The mud ring round the water, fading into the damp earth.
  c.save();
  c.translate(x, y);
  c.scale(1, PY);
  const mud = c.createRadialGradient(0, 0, R - 2, 0, 0, R + 20);
  mud.addColorStop(0, "rgba(48,37,22,0.95)");
  mud.addColorStop(0.3, "rgba(58,45,27,0.8)");
  mud.addColorStop(1, "rgba(66,52,32,0)");
  c.fillStyle = mud;
  c.beginPath();
  c.arc(0, 0, R + 20, 0, Math.PI * 2);
  c.fill();
  c.restore();
  // Pebbles and footprints of birds in the mud.
  for (const { x: px, y: py, s, pale } of pebbles) {
    ellipse(c, px, py, s, s * 0.7);
    c.fillStyle = pale ? "rgba(190,180,150,0.7)" : "rgba(120,110,90,0.7)";
    c.fill();
  }
  // The water, exactly on the pond's radius.
  c.save();
  ellipse(c, x, y, R, Ry);
  c.clip();
  texture(c, x - R, y - Ry, R * 2, Ry * 2, 2, (wx, wy) => {
    const d = Math.hypot((wx - x) / R, (wy - y) / Ry);
    const depth = clamp01(1 - d * d);
    // The bottom: silt, sand and pebbles, clearest in the shallows.
    const b =
      valueNoise(wx / 9, wy / 7, 300 + index) * 0.6 +
      valueNoise(wx / 2.5, wy / 2, 310 + index) * 0.4;
    const pebble = clamp01(
      (valueNoise(wx / 3.2, wy / 2.4, 330 + index) - 0.7) * 6,
    );
    const bottom = mix(
      ramp(BOTTOM, b * 0.9 + (1 - depth) * 0.25),
      BOTTOM[3],
      pebble * 0.6,
    );
    const tint = mix(POND_SHALLOW, POND_DEEP, Math.pow(depth, 0.8));
    let col = mix(bottom, tint, 0.45 + depth * 0.45);
    // Sunlight netting the shallows, soft ripples catching the sky.
    const net = Math.abs(valueNoise(wx / 7, wy / 5, 340 + index) - 0.5);
    col = mix(
      col,
      [230, 240, 190],
      clamp01((0.05 - net) * 14) * (1 - depth) * 0.35,
    );
    const rip = valueNoise(wx / 24, wy / 4.5, 320 + index);
    col = mix(col, SKY, clamp01((rip - 0.62) * 2.2) * 0.22);
    return col;
  });
  // The far bank's lip shades the water under it.
  const lip = c.createLinearGradient(0, y - Ry, 0, y - Ry + 18);
  lip.addColorStop(0, "rgba(22,30,18,0.7)");
  lip.addColorStop(0.35, "rgba(22,30,18,0.25)");
  lip.addColorStop(1, "rgba(22,30,18,0)");
  c.fillStyle = lip;
  c.fillRect(x - R, y - Ry, R * 2, 18);
  // A thin band of the bank's wall shows inside the far edge.
  c.beginPath();
  c.ellipse(x, y, R, Ry, 0, 0, Math.PI * 2);
  c.ellipse(x, y + 4, R * 1.01, Ry, 0, 0, Math.PI * 2);
  c.fillStyle = "rgba(52,40,24,0.7)";
  c.fill("evenodd");
  // Reflections of the rim's reeds hanging into the water.
  c.strokeStyle = "rgba(18,40,24,0.28)";
  c.lineCap = "round";
  for (const { x: rx, y: ry, wide, dx, dy } of reflections) {
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(rx, ry);
    c.lineTo(rx + dx, ry + dy);
    c.stroke();
  }
  // Sky in the water: a soft warm sheen and a pale streak of cloud.
  c.save();
  c.globalCompositeOperation = "screen";
  blob(
    c,
    x + R * 0.18,
    y + Ry * 0.12,
    R * 0.75,
    Ry * 0.55,
    [255, 210, 150],
    0.28,
  );
  c.translate(x - R * 0.1, y + Ry * 0.25);
  c.rotate(-0.12);
  blob(c, 0, 0, R * 0.55, 5, [255, 240, 220], 0.3);
  c.restore();
  // Ripple rings.
  c.lineWidth = 1;
  const rings: [number, number][] = [
    [x - R * 0.35, y + Ry * 0.25],
    [x + R * 0.4, y - Ry * 0.2],
  ];
  rings.forEach(([rx, ry], k) => {
    for (let j = 0; j < 3; j++) {
      const rr = 6 + j * 7 + k * 2;
      c.strokeStyle = `rgba(230,245,230,${0.32 - j * 0.09})`;
      c.beginPath();
      c.ellipse(rx, ry, rr, rr * K, 0, Math.PI * 0.9, Math.PI * 2.1);
      c.stroke();
    }
  });
  // Lily pads; a lotus or two.
  for (const [px, py, s] of pads) lilyPad(c, r, px, py, s, r() * Math.PI * 2);
  c.restore();
  // The waterline itself: a dark wet line, a bright one on the near side.
  c.strokeStyle = "rgba(30,24,14,0.6)";
  c.lineWidth = 1.4;
  ellipse(c, x, y, R, Ry);
  c.stroke();
  c.strokeStyle = "rgba(220,240,220,0.18)";
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(x, y, R - 1.5, Ry - 1.2, 0, Math.PI * 0.25, Math.PI * 0.75);
  c.stroke();
  for (const l of lotuses) lotus(c, l.x, l.y, l.s);
  // A bud on its own stem.
  if (bud) {
    const [bx, by] = [bud[0] + 3, bud[1] - 1];
    c.strokeStyle = "#5f8a3a";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(bx, by);
    c.lineTo(bx + 1, by - 7);
    c.stroke();
    leaf(
      c,
      bx + 1,
      by - 6,
      -Math.PI / 2,
      8,
      2.6,
      LOTUS[2],
      "rgba(255,255,255,0.4)",
      0.02,
    );
  }
}

/** Reeds, cattails and a few rocks on a pond's rim: reeds on its far side only, so the edge stays readable. */
function pondRim(c: Ctx, p: Pond, index: number, shadow = false) {
  const r = rng(170 + index * 13);
  const { x, y, r: R } = p;
  const spots: [number, number, number, number, number][] = [];
  const n = Math.max(8, Math.round(R / 10));
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1.12 + (i / (n - 1)) * 0.76) + (r() - 0.5) * 0.12;
    const d = R + 7 + r() * 6;
    const h = 18 + r() * 14;
    spots.push([
      x + Math.cos(a) * d,
      y + Math.sin(a) * d * PY,
      h,
      6 + Math.floor(r() * 6),
      i % 4 === 1 ? 2 : 0,
    ]);
  }
  if (shadow) {
    c.lineCap = "round";
    for (const [sx, sy, h] of spots) {
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(sx - 3, sy);
      c.lineTo(sx + SUN.x * h, sy + SUN.y * h);
      c.stroke();
    }
    return;
  }
  // Rocks on the near rim, low enough not to hide the edge.
  for (const a of [0.3, 0.62, 0.8].map((t) => Math.PI * t + index)) {
    const s = 5 + r() * 4;
    const rx = x + Math.cos(a) * (R + 9),
      ry = y + Math.abs(Math.sin(a)) * (R + 9) * PY;
    ellipse(c, rx + 1.5, ry + 1.5, s, s * 0.55);
    c.fillStyle = "rgba(20,24,12,0.4)";
    c.fill();
    ellipse(c, rx, ry, s, s * 0.6);
    const g = c.createLinearGradient(rx - s, ry - s, rx + s, ry + s);
    g.addColorStop(0, css(STONE[3]));
    g.addColorStop(1, css(STONE[1]));
    c.fillStyle = g;
    c.fill();
    ellipse(c, rx - s * 0.2, ry - s * 0.3, s * 0.5, s * 0.22);
    c.fillStyle = MOSS[2];
    c.fill();
  }
  for (const [sx, sy, h, k, cat] of spots) reedClump(c, r, sx, sy, h, k, cat);
}

/** The ground shadow each piece casts (into one blurred layer). */
function pieceShadow(s: Ctx, f: Rect) {
  const p = pieceOf(f),
    z = heightOf(f);
  if (p === "log") {
    const dx = SUN.x * z * 0.85,
      dy = SUN.y * z * 0.85;
    s.beginPath();
    s.roundRect(
      f.x + 8 + dx * 0.5,
      f.y + z - 4 + dy * 0.5,
      f.w - 12 + dx * 0.5,
      f.h - z + 4 + dy * 0.5,
      14,
    );
    s.fill();
  } else if (p === "logEnd")
    boxShadow(
      s,
      { x: f.x + 6, y: f.y + z, w: f.w - 10, h: f.h - z - 2 },
      z * 0.9,
    );
  else {
    boxShadow(
      s,
      { x: f.x + 2, y: f.y + SLAB, w: f.w - 4, h: f.h - SLAB },
      SLAB,
    );
    const F = frogFrame(f);
    for (let t = 0; t <= 1.001; t += 0.25) {
      const h = (F.base - F.top) * t;
      ellipse(
        s,
        F.cx + SUN.x * (h + SLAB),
        F.base + SUN.y * (h + SLAB),
        24 * F.sx * (1 - t * 0.35),
        9 * F.sx,
      );
      s.fill();
    }
  }
}

/** Soft golden light and low mist over the meadow. */
function light(c: Ctx, ponds: Pond[]) {
  c.save();
  c.globalCompositeOperation = "soft-light";
  const g = c.createRadialGradient(380, 120, 60, 520, 260, 1100);
  g.addColorStop(0, "rgba(255,220,150,0.6)");
  g.addColorStop(1, "rgba(255,220,150,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
  // Mist lying low along the far bank and over the water.
  c.save();
  c.globalCompositeOperation = "screen";
  const m = c.createLinearGradient(0, WALL_FOOT, 0, 150);
  m.addColorStop(0, "rgba(255,236,200,0.2)");
  m.addColorStop(1, "rgba(255,236,200,0)");
  c.fillStyle = m;
  c.fillRect(0, WALL_FOOT, W, 140);
  for (const p of ponds)
    blob(
      c,
      p.x - p.r * 0.2,
      p.y - p.r * PY * 0.1,
      p.r * 1.35,
      p.r * PY * 1.1,
      [255, 238, 210],
      0.12,
    );
  c.restore();
}

/** The meadow's edges where it drops to the water: longer grass at the lip. */
function edges(c: Ctx) {
  const r = rng(9);
  for (const [x0, y0, w, h] of [
    [0, 0, 12, H],
    [W - 12, 0, 12, H],
    [0, H - 10, W, 10],
  ] as const) {
    const g =
      w < h
        ? c.createLinearGradient(x0 ? x0 : x0 + w, 0, x0 ? x0 + w : x0, 0)
        : c.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, "rgba(30,40,16,0)");
    g.addColorStop(1, "rgba(30,40,16,0.35)");
    c.fillStyle = g;
    c.fillRect(x0, y0, w, h);
  }
  // Long grass leaning over the lip.
  const p = [new Path2D(), new Path2D()];
  const blade = (x: number, y: number, dx: number, dy: number, k: number) => {
    p[k].moveTo(x, y);
    p[k].quadraticCurveTo(x + dx * 0.5, y + dy * 0.6 - 2, x + dx, y + dy);
  };
  for (let y = 30; y < H; y += 2.5) {
    blade(4 + r() * 6, y, -5 - r() * 5, -3 + r() * 4, Math.floor(r() * 2));
    blade(W - 4 - r() * 6, y, 5 + r() * 5, -3 + r() * 4, Math.floor(r() * 2));
  }
  for (let x = 0; x < W; x += 2.5)
    blade(
      x,
      H - 5 - r() * 6,
      (r() - 0.5) * 6,
      5 + r() * 4,
      Math.floor(r() * 2),
    );
  c.lineWidth = 1.1;
  c.lineCap = "round";
  c.strokeStyle = "#5c7a2e";
  c.stroke(p[0]);
  c.strokeStyle = "#86a142";
  c.stroke(p[1]);
}

function floor(c: Ctx, layout: CourtLayout) {
  const ponds = pondsOf(layout);
  const blocks = layout.obstacles;
  meadow(c, ponds);
  meadowDetails(c, ponds, blocks);
  stones(c, ponds, blocks);
  boardwalks(c, ponds, blocks);
  ponds.forEach((p, i) => pondWater(c, p, i));
  shadowLayer(
    c,
    (s) => {
      for (const f of blocks) pieceShadow(s, f);
      ponds.forEach((p, i) => pondRim(s, p, i, true));
      // The far bank.
      s.fillRect(0, 0, W, WALL_FOOT + SUN.y * 80 + 4);
    },
    0.36,
    undefined,
    "34,28,40",
  );
  // Contact shade along every piece's front foot.
  for (const f of blocks) {
    if (pieceOf(f) === "frog")
      contact(c, f.x + 4, f.y + f.h - 1, f.w - 8, 6, 0.32, "30,24,20");
    else contact(c, f.x + 10, f.y + f.h - 2, f.w - 20, 8, 0.38, "30,24,20");
  }
  ponds.forEach((p, i) => pondRim(c, p, i));
  light(c, ponds);
  edges(c);
  grade(c, 0, 0, W, H, [255, 214, 150], [40, 50, 70], 0.2);
  vignette(c, 0, 0, W, H, W / 2, H / 2, 560, 1050, [24, 30, 20], 0.24);
  // The far bank's foot, after the grade so it meets the stands exactly.
  bankFace(c, 0, W, 0, WALL_FOOT + 2, true);
  contact(c, 0, WALL_FOOT - 3, W, 22, 0.3, "30,24,20");
}

// ───────────────────────────── blocks ─────────────────────────────

/** Bark: furrows along the trunk, plates between them (u along the log, v across it, world px). */
function barkTone(u: number, v: number, seed: number) {
  const furrow = valueNoise(u / 22, v / 2.6, seed);
  const plate = valueNoise(u / 7, v / 4, seed + 3);
  const crack =
    Math.abs(valueNoise(u / 30, v / 1.4, seed + 5) - 0.5) < 0.05 ? -0.25 : 0;
  return (furrow - 0.5) * 0.5 + (plate - 0.5) * 0.25 + crack;
}

/** A frond of fern from (x, y) toward angle a. */
function fern(
  c: Ctx,
  x: number,
  y: number,
  a: number,
  l: number,
  fill: string,
) {
  const n = 7;
  const ex = x + Math.cos(a) * l,
    ey = y + Math.sin(a) * l;
  const bow = (t: number) => l * 0.15 * 4 * t * (1 - t);
  c.strokeStyle = fill;
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(
    (x + ex) / 2 + Math.sin(a) * l * 0.3,
    (y + ey) / 2 - Math.cos(a) * l * 0.3,
    ex,
    ey,
  );
  c.stroke();
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const px = x + (ex - x) * t + Math.sin(a) * bow(t),
      py = y + (ey - y) * t - Math.cos(a) * bow(t);
    const ll = l * 0.32 * (1 - t * 0.7);
    leaf(c, px, py, a - 1.1, ll, ll * 0.28, fill, undefined, 0.05);
    leaf(c, px, py, a + 1.1, ll, ll * 0.28, fill, undefined, -0.05);
  }
}

function mushroom(c: Ctx, x: number, y: number, s: number, red: boolean) {
  c.fillStyle = "#efe3c8";
  c.beginPath();
  c.roundRect(x - s * 0.22, y - s * 0.9, s * 0.44, s * 0.9, s * 0.15);
  c.fill();
  c.fillStyle = "rgba(120,90,60,0.35)";
  c.fillRect(x + s * 0.05, y - s * 0.9, s * 0.17, s * 0.9);
  c.beginPath();
  c.ellipse(x, y - s * 0.85, s * 0.62, s * 0.5, 0, Math.PI, 0);
  c.closePath();
  const g = c.createLinearGradient(
    x - s * 0.6,
    y - s * 1.3,
    x + s * 0.6,
    y - s * 0.8,
  );
  g.addColorStop(0, red ? "#f07a5a" : "#d8a865");
  g.addColorStop(1, red ? "#b8382c" : "#9a6a3a");
  c.fillStyle = g;
  c.fill();
  if (red) {
    c.fillStyle = "#fff6e6";
    for (const [dx, dy] of [
      [-0.3, -1.05],
      [0.12, -1.18],
      [0.35, -0.98],
    ]) {
      ellipse(c, x + dx * s, y + dy * s, s * 0.09, s * 0.07);
      c.fill();
    }
  } else {
    ellipse(c, x - s * 0.22, y - s * 1.1, s * 0.18, s * 0.08);
    c.fillStyle = "rgba(255,240,200,0.5)";
    c.fill();
  }
}

/** A cut end: bark rim, growth rings, and the hollow inside (lit 0..1). */
function cutEnd(
  c: Ctx,
  r: () => number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  lit: number,
) {
  ellipse(c, cx, cy, rx, ry);
  c.fillStyle = css(BARK[1]);
  c.fill();
  const bark = Math.max(2.2, Math.min(rx, ry) * 0.12);
  const rx1 = rx - bark,
    ry1 = ry - bark;
  ellipse(c, cx, cy, rx1, ry1);
  const g = c.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
  g.addColorStop(0, css(mix(hex("#e9cd98"), hex("#c79c62"), 1 - lit)));
  g.addColorStop(1, css(mix(hex("#c39a62"), hex("#8f6a40"), 1 - lit)));
  c.fillStyle = g;
  c.fill();
  // Rings.
  c.lineWidth = 0.8;
  const hollow = 0.5;
  for (let k = 0.95; k > hollow; k -= 0.07 + r() * 0.04) {
    c.strokeStyle =
      r() < 0.5 ? "rgba(120,80,40,0.45)" : "rgba(150,105,60,0.35)";
    c.beginPath();
    c.ellipse(cx + (r() - 0.5) * 0.6, cy, rx1 * k, ry1 * k, 0, 0, Math.PI * 2);
    c.stroke();
  }
  // A radial crack.
  c.strokeStyle = "rgba(80,50,26,0.55)";
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(cx + rx1 * hollow * 0.95, cy - ry1 * 0.1);
  c.lineTo(cx + rx1 * 0.92, cy - ry1 * 0.32);
  c.stroke();
  // The hollow: dark and soft, moss on its lower lip.
  ellipse(c, cx, cy, rx1 * hollow, ry1 * hollow);
  const h = c.createRadialGradient(
    cx + rx1 * 0.1,
    cy + ry1 * 0.05,
    0,
    cx,
    cy,
    Math.max(rx1, ry1) * hollow,
  );
  h.addColorStop(0, "#120a05");
  h.addColorStop(0.7, "#24160b");
  h.addColorStop(1, "#4a3220");
  c.fillStyle = h;
  c.fill();
  c.strokeStyle = "rgba(255,230,180,0.35)";
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(
    cx,
    cy,
    rx1 * hollow,
    ry1 * hollow,
    0,
    Math.PI * 0.1,
    Math.PI * 0.9,
  );
  c.stroke();
  for (let i = 0; i < 5; i++) {
    ellipse(
      c,
      cx + (r() - 0.5) * rx1 * 0.7,
      cy + ry1 * hollow * (0.85 + r() * 0.15),
      1.5 + r() * 2,
      1 + r(),
    );
    c.fillStyle = MOSS[i % 4];
    c.fill();
  }
}

/** Moss spots, lit on their upper left. */
function mossSpots(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  w: number,
  h: number,
  n: number,
  size: number,
) {
  for (let i = 0; i < n; i++) {
    const mx = x + r() * w,
      my = y + r() * h,
      s = size * (0.5 + r());
    ellipse(c, mx + s * 0.2, my + s * 0.25, s, s * 0.6);
    c.fillStyle = "rgba(20,28,10,0.25)";
    c.fill();
    ellipse(c, mx, my, s, s * 0.6);
    c.fillStyle = MOSS[i % 4];
    c.fill();
    ellipse(c, mx - s * 0.3, my - s * 0.2, s * 0.45, s * 0.25);
    c.fillStyle = "rgba(210,236,140,0.35)";
    c.fill();
  }
}

/** A big mossy hollow log lying left to right: its cut end on the left, ferns and mushrooms on top. */
function log(c: Ctx, f: Rect, index: number) {
  const r = rng(400 + index * 7);
  const z = heightOf(f);
  const top = f.y,
    bottom = f.y + f.h;
  const ry = f.h / 2,
    cy = f.y + ry;
  const ex = Math.max(8, Math.round(f.h * 0.19));
  const x0 = f.x + ex,
    x1 = f.x + f.w - ex * 0.8;
  const body = () => {
    c.beginPath();
    c.moveTo(x0, top);
    c.lineTo(x1, top);
    c.ellipse(x1, cy, ex * 0.8, ry, 0, -Math.PI / 2, Math.PI / 2);
    c.lineTo(x0, bottom);
    c.closePath();
  };
  // Bark, shaded round the trunk: lit along its top, dark beneath.
  c.save();
  body();
  c.clip();
  const seed = 410 + index;
  texture(c, f.x, top, f.w, f.h, 1, (wx, wy) => {
    const v = (wy - top) / f.h;
    // Round the trunk: the silhouette's top rolls away, the sun lands just below it, the belly is in shade.
    const shade =
      v < 0.22
        ? 0.62 + v * 1.4
        : 0.93 - Math.pow((v - 0.22) / 0.78, 1.1) * 0.85;
    return ramp(BARK, shade + barkTone(wx, wy, seed) * 0.8);
  });
  // Where the top face turns into the front: a soft highlight along the log.
  const tl = top + (f.h - z) * 0.55;
  const hl = c.createLinearGradient(0, tl - 6, 0, tl + 6);
  hl.addColorStop(0, "rgba(255,220,160,0)");
  hl.addColorStop(0.5, "rgba(255,220,160,0.16)");
  hl.addColorStop(1, "rgba(255,220,160,0)");
  c.fillStyle = hl;
  c.fillRect(f.x, tl - 6, f.w, 12);
  // Golden light along its back.
  c.save();
  c.globalCompositeOperation = "soft-light";
  const sun = c.createLinearGradient(0, top, 0, top + f.h * 0.45);
  sun.addColorStop(0, "rgba(255,210,140,0.7)");
  sun.addColorStop(1, "rgba(255,210,140,0)");
  c.fillStyle = sun;
  c.fillRect(f.x, top, f.w, f.h * 0.45);
  c.restore();
  // Cushions of moss over the top, spilling down the side in places.
  for (let i = 0; i < Math.round(f.w / 16); i++) {
    const mx = x0 + 4 + r() * (x1 - x0 - 12),
      my = top + 4 + r() * (f.h - z) * 0.7;
    moss(c, r, mx, my, 7 + r() * 7, MOSS);
  }
  for (let i = 0; i < 4; i++)
    moss(
      c,
      r,
      x0 + 10 + r() * (x1 - x0) * 0.5,
      top + (f.h - z) * 0.8 + r() * 10,
      5 + r() * 4,
      MOSS,
    );
  // Shade under the belly and against the ground.
  const ao = c.createLinearGradient(0, bottom - z * 0.45, 0, bottom);
  ao.addColorStop(0, "rgba(16,10,4,0)");
  ao.addColorStop(1, "rgba(16,10,4,0.55)");
  c.fillStyle = ao;
  c.fillRect(f.x, bottom - z * 0.45, f.w, z * 0.45);
  // The far end rounds away from the sun.
  const endShade = c.createLinearGradient(x1 - ex * 2, 0, x1 + ex, 0);
  endShade.addColorStop(0, "rgba(16,10,4,0)");
  endShade.addColorStop(1, "rgba(16,10,4,0.45)");
  c.fillStyle = endShade;
  c.fillRect(x1 - ex * 2, top, ex * 3, f.h);
  // A stack of shelf fungus on its side, toward the far end.
  const bx = x0 + (x1 - x0) * 0.82,
    byy = bottom - z * 0.62;
  for (const [dx, dy, w] of [
    [-5, -4, 7],
    [4, -1, 8],
    [-1, 4, 9],
    [7, 7, 6],
  ] as const) {
    c.beginPath();
    c.ellipse(
      bx + dx,
      byy + dy,
      w,
      w * 0.42,
      0,
      Math.PI * 1.02,
      Math.PI * 1.98,
      true,
    );
    c.closePath();
    c.fillStyle = "rgba(20,12,6,0.35)";
    c.save();
    c.translate(0.8, 1.2);
    c.fill();
    c.restore();
    const fg = c.createLinearGradient(0, byy + dy - 2, 0, byy + dy + w * 0.45);
    fg.addColorStop(0, "#f1cf8e");
    fg.addColorStop(0.5, "#d49a55");
    fg.addColorStop(1, "#8e5a2e");
    c.fillStyle = fg;
    c.fill();
    c.strokeStyle = "rgba(255,240,200,0.6)";
    c.lineWidth = 0.7;
    c.beginPath();
    c.ellipse(
      bx + dx,
      byy + dy,
      w - 1,
      w * 0.42 - 1,
      0,
      Math.PI * 0.15,
      Math.PI * 0.85,
    );
    c.stroke();
  }
  c.restore();
  body();
  c.strokeStyle = "rgba(20,12,6,0.55)";
  c.lineWidth = 1;
  c.stroke();
  // The cut end, facing the sun.
  cutEnd(c, r, x0, cy, ex, ry, 1);
  // Ferns and mushrooms on top.
  const fx = x0 + (x1 - x0) * 0.3;
  fern(c, fx, top + 9, -Math.PI - 0.15, 20, "#4c7a30");
  fern(c, fx, top + 9, -Math.PI / 2 - 0.75, 22, "#5d8f38");
  fern(c, fx + 2, top + 10, -Math.PI / 2 + 0.1, 19, "#78a845");
  fern(c, fx + 3, top + 10, -0.35, 18, "#5d8f38");
  mushroom(c, x0 + (x1 - x0) * 0.72, top + 10, 8, true);
  mushroom(c, x0 + (x1 - x0) * 0.78, top + 12, 6, true);
  mushroom(c, x0 + (x1 - x0) * 0.67, top + 13, 5, false);
  // Tiny ivy leaves hanging over the front.
  for (let i = 0; i < 7; i++) {
    const lx = x0 + 8 + r() * (x1 - x0 - 16);
    leaf(
      c,
      lx,
      tl + r() * 4,
      Math.PI / 2 + (r() - 0.5) * 0.8,
      5 + r() * 3,
      1.8,
      LEAVES[i % 5],
    );
  }
  // Grass growing up against its foot.
  for (let i = 0; i < 16; i++) {
    const gx = f.x + 4 + r() * (f.w - 8);
    leaf(
      c,
      gx,
      bottom + 1,
      -Math.PI / 2 + (r() - 0.5) * 1.1,
      5 + r() * 5,
      1.1,
      REED[i % 4],
      undefined,
      0.1,
    );
  }
}

/** A log lying front to back: its cut end faces the camera. */
function logEnd(c: Ctx, f: Rect, index: number) {
  const r = rng(450 + index * 7);
  const z = heightOf(f);
  const cx = f.x + f.w / 2,
    rx = f.w / 2;
  const capRy = Math.max(6, Math.round(z * 0.16));
  const faceCy = f.y + f.h - z / 2,
    faceRy = z / 2;
  const backCy = f.y + capRy;
  c.save();
  c.beginPath();
  c.moveTo(f.x, backCy);
  c.ellipse(cx, backCy, rx, capRy, 0, Math.PI, 0);
  c.lineTo(f.x + f.w, faceCy);
  c.lineTo(f.x, faceCy);
  c.closePath();
  c.clip();
  const seed = 460 + index;
  texture(c, f.x, f.y, f.w, faceCy - f.y, 1, (wx, wy) => {
    const u = (wx - f.x) / f.w;
    const shade = 0.8 - Math.pow(Math.abs(u - 0.32) / 0.68, 1.5) * 0.6;
    return ramp(BARK, shade + barkTone(wy, wx, seed) * 0.9);
  });
  for (let i = 0; i < Math.round(f.h / 14); i++)
    moss(
      c,
      r,
      f.x + rx * 0.35 + r() * rx * 1.1,
      f.y + capRy + 4 + r() * (faceCy - faceRy - f.y - capRy - 4),
      6 + r() * 7,
      MOSS,
    );
  c.restore();
  c.strokeStyle = "rgba(20,12,6,0.55)";
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(cx, backCy, rx, capRy, 0, Math.PI, 0);
  c.moveTo(f.x + 0.5, backCy);
  c.lineTo(f.x + 0.5, faceCy);
  c.moveTo(f.x + f.w - 0.5, backCy);
  c.lineTo(f.x + f.w - 0.5, faceCy);
  c.stroke();
  // The cut face toward the camera (a little shaded: the sun comes from the side).
  cutEnd(c, r, cx, faceCy, rx, faceRy, 0.7);
  const ao = c.createLinearGradient(0, faceCy, 0, f.y + f.h);
  ao.addColorStop(0, "rgba(16,10,4,0)");
  ao.addColorStop(1, "rgba(16,10,4,0.3)");
  c.fillStyle = ao;
  ellipse(c, cx, faceCy, rx, faceRy);
  c.fill();
  // Ferns and mushrooms on top.
  fern(c, cx - rx * 0.3, f.y + capRy + 12, -Math.PI / 2 - 0.5, 18, "#5d8f38");
  fern(c, cx - rx * 0.2, f.y + capRy + 13, -Math.PI / 2 + 0.4, 15, "#78a845");
  mushroom(c, cx + rx * 0.35, f.y + capRy + 26, 8, true);
  mushroom(c, cx + rx * 0.5, f.y + capRy + 28, 5.5, false);
  for (let i = 0; i < 12; i++) {
    const gx = f.x + 6 + r() * (f.w - 12);
    leaf(
      c,
      gx,
      f.y + f.h + 1,
      -Math.PI / 2 + (r() - 0.5) * 1.1,
      5 + r() * 5,
      1.1,
      REED[i % 4],
      undefined,
      0.1,
    );
  }
}

/** How high a frog's stone plinth stands. */
const SLAB = 9;
/** Where a frog sits on its plinth (it rises to the footprint's back). */
function frogFrame(f: Rect) {
  const sx = Math.min(f.w / 80, (f.h - SLAB) / 61);
  const cx = f.x + f.w / 2;
  const base = f.y + f.h - SLAB - 6 * sx;
  const top = f.y + 3;
  return { sx, cx, base, top };
}

/** A chubby stone frog asleep on a stone lily-pad plinth, moss on its head and back. */
function frog(c: Ctx, f: Rect, index: number) {
  const r = rng(600 + index * 5);
  const by = f.y + f.h,
    slabTop = by - SLAB;
  // The plinth: a carved stone lily pad, its top face filling the footprint.
  c.beginPath();
  c.roundRect(f.x, f.y, f.w, slabTop - f.y + 2, Math.min(18, f.w * 0.22));
  const sg = c.createLinearGradient(f.x, f.y, f.x + f.w, slabTop);
  sg.addColorStop(0, "#7b8a6c");
  sg.addColorStop(1, "#4a5741");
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
    slabTop - f.y,
    Math.round(f.w * f.h * 0.07),
    "rgba(255,255,235,0.22)",
    "rgba(30,36,24,0.25)",
  );
  // Carved veins from the middle and the pad's notch at the front.
  const pcx = f.x + f.w / 2,
    pcy = (f.y + slabTop) / 2 + 4;
  for (const [dx, col, lw] of [
    [0, "rgba(40,48,32,0.4)", 1.2],
    [-1, "rgba(230,240,210,0.18)", 0.8],
  ] as const) {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = Math.PI * 0.62 + (k / 9) * Math.PI * 1.76;
      c.moveTo(pcx + dx, pcy + dx);
      c.lineTo(pcx + dx + Math.cos(a) * f.w, pcy + dx + Math.sin(a) * f.h);
    }
    c.stroke();
  }
  poly(c, [
    [pcx, pcy],
    [pcx - 7, slabTop + 2],
    [pcx + 7, slabTop + 2],
  ]);
  c.fillStyle = "rgba(30,36,22,0.55)";
  c.fill();
  mossSpots(c, r, f.x, f.y, f.w, 10, 6, 4);
  mossSpots(c, r, f.x, f.y, 10, slabTop - f.y, 3, 3.5);
  mossSpots(c, r, f.x + f.w - 10, f.y, 10, slabTop - f.y, 3, 3.5);
  c.restore();
  c.fillStyle = "rgba(255,255,235,0.35)";
  c.fillRect(f.x + 10, f.y + 0.6, f.w - 20, 1);
  // The plinth's front edge.
  const fg = c.createLinearGradient(0, slabTop, 0, by);
  fg.addColorStop(0, "#4a5640");
  fg.addColorStop(1, "#2c3426");
  c.fillStyle = fg;
  c.beginPath();
  c.roundRect(f.x, slabTop - 2, f.w, SLAB + 2, [0, 0, 6, 6]);
  c.fill();
  c.fillStyle = "rgba(255,255,235,0.3)";
  c.fillRect(f.x + 6, slabTop - 2, f.w - 12, 1);
  poly(c, [
    [pcx - 7, slabTop - 2],
    [pcx + 7, slabTop - 2],
    [pcx + 4, by - 2],
    [pcx - 4, by - 2],
  ]);
  c.fillStyle = "rgba(20,26,14,0.45)";
  c.fill();

  // The frog.
  const { sx, cx, base, top } = frogFrame(f);
  const s = (v: number) => v * sx;
  const stone = (x0: number, y0: number, x1: number, y1: number, k = 0) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, css(mix(FROG[4], FROG[2], 0.35 + k * 0.5)));
    g.addColorStop(0.45, css(mix(FROG[2], FROG[1], 0.2 + k * 0.5)));
    g.addColorStop(1, css(mix(FROG[1], FROG[0], 0.5 + k * 0.5)));
    return g;
  };
  ellipse(c, cx + s(2), base + s(1), s(30), s(7));
  c.fillStyle = "rgba(20,24,14,0.45)";
  c.fill();
  const u = (base - top) / 51;
  const Y = (v: number) => base - v * u;
  // Hind legs: round haunches at its sides.
  for (const d of [-1, 1]) {
    ellipse(c, cx + d * s(21), Y(9), s(12), 9 * u);
    c.fillStyle = stone(
      cx + d * s(21) - s(12),
      Y(18),
      cx + d * s(21) + s(12),
      Y(0),
      d > 0 ? 0.35 : 0,
    );
    c.fill();
  }
  // Body.
  ellipse(c, cx, Y(17), s(24), 17 * u);
  c.fillStyle = stone(cx - s(24), Y(34), cx + s(24), Y(0));
  c.fill();
  // Belly.
  ellipse(c, cx, Y(13), s(14), 11 * u);
  c.fillStyle = "rgba(225,230,200,0.35)";
  c.fill();
  // Head.
  ellipse(c, cx, Y(31), s(21), 13 * u);
  c.fillStyle = stone(cx - s(21), Y(44), cx + s(21), Y(18));
  c.fill();
  // Eye bumps, asleep.
  for (const d of [-1, 1]) {
    const ex = cx + d * s(11.5),
      ey = Y(42);
    ellipse(c, ex, ey, s(7.5), 7.5 * u);
    c.fillStyle = stone(
      ex - s(7.5),
      ey - 7.5 * u,
      ex + s(7.5),
      ey + 7.5 * u,
      d > 0 ? 0.25 : 0,
    );
    c.fill();
    c.strokeStyle = "rgba(40,46,34,0.85)";
    c.lineWidth = Math.max(1, s(1.4));
    c.lineCap = "round";
    c.beginPath();
    c.arc(ex, ey - s(0.5), s(3.6), Math.PI * 0.15, Math.PI * 0.85);
    c.stroke();
  }
  // A wide, content smile and two nostrils.
  c.strokeStyle = "rgba(40,46,34,0.8)";
  c.lineWidth = Math.max(1, s(1.3));
  c.beginPath();
  c.moveTo(cx - s(13), Y(29));
  c.quadraticCurveTo(cx, Y(22), cx + s(13), Y(29));
  c.stroke();
  c.fillStyle = "rgba(40,46,34,0.7)";
  for (const d of [-1, 1]) {
    ellipse(c, cx + d * s(3), Y(33), s(0.9), 0.7 * u);
    c.fill();
  }
  // Rosy lichen on its cheeks.
  for (const d of [-1, 1]) {
    ellipse(c, cx + d * s(15), Y(28), s(3.4), 2.2 * u);
    c.fillStyle = "rgba(236,150,140,0.35)";
    c.fill();
  }
  // Front feet with round toes.
  for (const d of [-1, 1]) {
    const fx = cx + d * s(9);
    ellipse(c, fx, Y(2), s(6), 3.2 * u);
    c.fillStyle = stone(fx - s(6), Y(5), fx + s(6), Y(-1), 0.2);
    c.fill();
    for (let k = -1; k <= 1; k++) {
      ellipse(c, fx + k * s(3.4), Y(0.8), s(1.7), 1.4 * u);
      c.fillStyle = css(FROG[3]);
      c.fill();
    }
  }
  // Where the light catches it, and a crack where it is worn.
  c.strokeStyle = "rgba(255,255,240,0.45)";
  c.lineWidth = 1.2;
  c.beginPath();
  c.ellipse(cx, Y(31), s(19.5), 11.5 * u, 0, Math.PI * 1.02, Math.PI * 1.22);
  c.stroke();
  c.beginPath();
  c.ellipse(cx, Y(17), s(22.5), 15.5 * u, 0, Math.PI * 0.92, Math.PI * 1.12);
  c.stroke();
  c.strokeStyle = "rgba(40,46,30,0.4)";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(cx + s(16), Y(14));
  c.lineTo(cx + s(19), Y(9));
  c.lineTo(cx + s(17), Y(5));
  c.stroke();
  // Moss on its head and back, lichen speckles.
  // (on the crown between its eyes, and over its shoulders: never on its face)
  for (let i = 0; i < 14; i++) {
    const crown = i < 6;
    const mx = crown
        ? cx + (r() - 0.5) * s(10)
        : cx + (r() < 0.5 ? -1 : 1) * s(19 + r() * 6),
      my = crown ? Y(42.5) + (r() - 0.5) * 3 * u : Y(13) + (r() - 0.5) * 6 * u;
    ellipse(c, mx, my, s(1.4 + r() * 2), (0.9 + r() * 1) * u);
    c.fillStyle = MOSS[i % 4];
    c.fill();
  }
  for (const d of [-1, 1])
    mossSpots(c, r, cx + d * s(21) - s(6), Y(15), s(10), 4 * u, 2, s(2.2));
  speckle(
    c,
    r,
    cx - s(22),
    Y(22),
    s(44),
    20 * u,
    30,
    "rgba(230,230,160,0.4)",
    "rgba(50,56,40,0.3)",
    0.9,
  );
  // A little leaf hat.
  leaf(
    c,
    cx - s(2),
    Y(43.5),
    -Math.PI / 2 - 0.5,
    s(10),
    s(3.2),
    "#6aa346",
    "rgba(220,240,170,0.6)",
    0.1,
  );
  // Ferns at the plinth's back corners.
  fern(c, f.x + 6, f.y + 10, -Math.PI / 2 - 0.9, 13, "#5d8f38");
  fern(c, f.x + f.w - 6, f.y + 10, -Math.PI / 2 + 0.9, 12, "#4c7a30");
}

function block(c: Ctx, f: Rect, index: number) {
  const p = pieceOf(f);
  if (p === "log") log(c, f, index);
  else if (p === "logEnd") logEnd(c, f, index);
  else frog(c, f, index);
}

// ───────────────────────────── round the court ─────────────────────────────
// All painted in world coordinates (each strip translates its canvas), so
// stands, beyond, apron and surround are one picture.

/** The far bank's back edge (meets the water) and its lip (where its earth face starts). */
const BANK_BACK = -106,
  BANK_LIP = -50;
const bankBack = (x: number) =>
  BANK_BACK + Math.sin(x / 83) * 3 + (valueNoise(x / 30, 1, 71) - 0.5) * 6;
const bankLip = (x: number) =>
  BANK_LIP + Math.sin(x / 61 + 1) * 2 + (valueNoise(x / 22, 2, 73) - 0.5) * 4;
/** Where the bank's earth face meets the meadow (on the floor, above WALL_FOOT). */
const bankFoot = (x: number) =>
  WALL_FOOT - 5 + (valueNoise(x / 26, 3, 75) - 0.5) * 6;
const HORIZON = -232;
/** The backdrop's texture cells are multiplied by this (coarser in the half-density surround). */
let backdropCell = 1;

/** Marsh water anywhere round the court: one colour function for the apron and the surround. */
function marshWater(x: number, y: number, far: number): RGB {
  const n = fbm(x / 380, y / 260, 41, 2);
  const rip = valueNoise(x / 70, y / 7, 43);
  let col = ramp(WATER, 0.5 + (n - 0.5) * 0.6 + (rip - 0.5) * 0.2);
  // Gold from the sky.
  const g = clamp01((valueNoise(x / 240, y / 80, 49) - 0.5) * 2.4);
  col = mix(col, [176, 160, 104], g * 0.32 + clamp01((rip - 0.7) * 3) * 0.2);
  // Reed beds, away from the court.
  if (far > 60) {
    const bed = reedBed(x, y, far);
    if (bed > 0) {
      const v = valueNoise(x / 7, y / 16, 55);
      col = mix(
        col,
        ramp(
          [hex("#2c3a1a"), hex("#4a5a26"), hex("#6f7a36"), hex("#9a9450")],
          v * 0.9 + 0.05,
        ),
        bed * 0.7,
      );
    }
  }
  return col;
}
const reedBed = (x: number, y: number, far: number) =>
  clamp01((fbm(x / 210, y / 160, 53, 3) - 0.55) * 7) *
  clamp01((far - 60) / 120);
const BANK_SHADE: RGB = hex("#1a2a1c");
/** How far a point lies outside the court and its apron (world px). */
const farFrom = (x: number, y: number) =>
  Math.hypot(Math.max(0, -x, x - W), Math.max(0, y - (H + APRON_H)));
/**
 * The water round the court as both the apron and the surround paint it
 * (world px): the marsh water, darkened where the banks are reflected in it.
 * One function of world position, so the strips' edges match exactly.
 */
function waterAround(x: number, y: number): RGB {
  const col = marshWater(x, y, farFrom(x, y));
  const out = x < 0 ? -x : x > W ? x - W : 0;
  // The far bank, the court's side banks, and its near bank (fading past the corners).
  let shade = smooth(40, 0, y) * 0.5;
  if (out > 0 && y < H + 20) shade = Math.max(shade, smooth(40, 14, out) * 0.4);
  if (y >= H) {
    const d = y - nearWaterline(Math.min(W, Math.max(0, x)));
    shade = Math.max(shade, smooth(26, 0, d) * 0.5 * smooth(40, 10, out));
  }
  return mix(col, BANK_SHADE, shade);
}

/** The earth face of the far bank in [x0, x1] × [y0, y1] (world): roots, stones, moss, grass over its lip. */
function bankFace(
  c: Ctx,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  onFloor = false,
) {
  const ya = Math.max(y0, BANK_LIP - 6),
    yb = Math.min(y1, WALL_FOOT + 2);
  if (yb <= ya) return;
  texture(
    c,
    x0,
    ya,
    x1 - x0,
    yb - ya,
    onFloor ? 1.5 : 1.5 * backdropCell,
    (x, y) => {
      if (y < bankLip(x)) return [0, 0, 0, 0];
      if (onFloor && y > bankFoot(x)) return [0, 0, 0, 0];
      const lip = bankLip(x);
      const v = (y - lip) / (WALL_FOOT - lip);
      const strata = valueNoise(x / 140, y / 5, 61);
      const grit = valueNoise(x / 2.2, y / 2, 63);
      const clump = fbm(x / 40, y / 16, 65, 2);
      let t =
        0.62 -
        v * 0.3 +
        (strata - 0.5) * 0.25 +
        (grit - 0.5) * 0.25 +
        (clump - 0.5) * 0.25;
      if (v < 0.14) t -= (0.14 - v) * 2.2;
      return ramp(EARTH, t);
    },
  );
  const r = rng(77);
  // Stones set in the earth.
  for (let x = -800 + r() * 40; x < 2400; x += 22 + r() * 40) {
    const y = BANK_LIP + 14 + r() * 50,
      s = 2.5 + r() * 4;
    const tone = r();
    if (x < x0 - 10 || x > x1 + 10 || y + s < ya || y - s > yb) continue;
    if (onFloor && y > bankFoot(x) - 2) continue;
    ellipse(c, x + 1, y + 1, s, s * 0.7);
    c.fillStyle = "rgba(10,8,4,0.45)";
    c.fill();
    ellipse(c, x, y, s, s * 0.7);
    c.fillStyle = css(mix(STONE[3], STONE[1], tone));
    c.fill();
    ellipse(c, x - s * 0.3, y - s * 0.3, s * 0.4, s * 0.25);
    c.fillStyle = "rgba(255,250,230,0.4)";
    c.fill();
  }
  // Roots from the lip, curling down; some reach the meadow.
  const r2 = rng(79);
  c.lineCap = "round";
  for (let x = -800 + r2() * 30; x < 2400; x += 18 + r2() * 34) {
    const len = 14 + r2() * 58,
      w = 1 + r2() * 2.4,
      sway = (r2() - 0.5) * 30,
      curl = (r2() - 0.5) * 16;
    if (x + Math.abs(sway) + 20 < x0 || x - Math.abs(sway) - 20 > x1) continue;
    const y = bankLip(x) + 2;
    if (y > yb || y + len < ya) continue;
    const end = onFloor ? Math.min(len, bankFoot(x) - y) : len;
    const path = (dx: number, dy: number) => {
      c.beginPath();
      c.moveTo(x + dx, y + dy);
      c.bezierCurveTo(
        x + sway * 0.3 + dx,
        y + len * 0.35 + dy,
        x + sway + dx,
        y + len * 0.6 + dy,
        x + sway + curl + dx,
        y + end + dy,
      );
    };
    path(1, 1);
    c.strokeStyle = "rgba(14,10,4,0.4)";
    c.lineWidth = w + 0.8;
    c.stroke();
    path(0, 0);
    c.strokeStyle = "#6a4a2c";
    c.lineWidth = w;
    c.stroke();
    path(-w * 0.25, 0);
    c.strokeStyle = "rgba(200,160,110,0.45)";
    c.lineWidth = Math.max(0.6, w * 0.35);
    c.stroke();
  }
  // Moss on the face.
  const r3 = rng(81);
  for (let i = 0; i < 260; i++) {
    const x = -800 + r3() * 3200,
      y = BANK_LIP + 4 + r3() * 40,
      s = 2 + r3() * 4;
    const col = MOSS[i % 4];
    if (x < x0 - 6 || x > x1 + 6 || y < ya - 4 || y > yb + 4) continue;
    ellipse(c, x, y, s, s * 0.55);
    c.fillStyle = col;
    c.globalAlpha = 0.75;
    c.fill();
    c.globalAlpha = 1;
  }
  // Grass hanging over the lip.
  if (ya < BANK_LIP + 16) {
    const r4 = rng(83);
    const p = [new Path2D(), new Path2D(), new Path2D()];
    for (let x = -800; x < 2400; x += 2.2) {
      const dx = (r4() - 0.5) * 5,
        l = 4 + r4() * 10,
        k = Math.floor(r4() * 3);
      if (x < x0 - 8 || x > x1 + 8) continue;
      const y = bankLip(x) - 1;
      p[k].moveTo(x, y - 2);
      p[k].quadraticCurveTo(x + dx * 0.4, y + l * 0.3, x + dx, y + l);
    }
    c.lineWidth = 1.1;
    ["#3f5a24", "#5d7a2e", "#86a142"].forEach((s, k) => {
      c.strokeStyle = s;
      c.stroke(p[k]);
    });
  }
  // Grass at its foot, on the meadow.
  if (onFloor) {
    const r5 = rng(85);
    const p = [new Path2D(), new Path2D()];
    for (let x = x0; x < x1; x += 2) {
      const y = bankFoot(x) + 1 + r5() * 3,
        l = 3 + r5() * 6;
      const k = Math.floor(r5() * 2);
      p[k].moveTo(x, y);
      p[k].quadraticCurveTo(x, y - l * 0.6, x + (r5() - 0.5) * 4, y - l);
    }
    c.lineWidth = 1;
    c.strokeStyle = "#4f6c28";
    c.stroke(p[0]);
    c.strokeStyle = "#7f9c3e";
    c.stroke(p[1]);
  }
}

type Willow = {
  x: number;
  base: number;
  lean: number;
  s: number;
  seed: number;
};
const WILLOWS: Willow[] = (() => {
  const r = rng(201);
  const out: Willow[] = [];
  for (const x of [-660, -270, 180, 690, 1210, 1830, 2220])
    out.push({
      x: x + (r() - 0.5) * 40,
      base: -72 + r() * 8,
      lean: (r() - 0.5) * 16,
      s: 0.85 + r() * 0.3,
      seed: 210 + out.length,
    });
  return out;
})();

/** A weeping willow on the bank: trunk, a dark crown, curtains of golden-green strands. */
function willow(c: Ctx, w: Willow, ya: number, yb: number) {
  const r = rng(w.seed);
  const s = w.s;
  const crownY = w.base - 140 * s,
    crownX = w.x + w.lean;
  const rw = 110 * s;
  if (w.base + 10 < ya || crownY - 80 * s > yb) return;
  // Trunk, forking into limbs.
  const tw = 13 * s;
  const tg = c.createLinearGradient(w.x - tw, 0, w.x + tw, 0);
  tg.addColorStop(0, "#8a7556");
  tg.addColorStop(0.4, "#5e4c36");
  tg.addColorStop(1, "#2e241a");
  c.fillStyle = tg;
  c.beginPath();
  c.moveTo(w.x - tw, w.base);
  c.bezierCurveTo(
    w.x - tw * 0.6,
    w.base - 40 * s,
    crownX - tw * 0.5,
    crownY + 50 * s,
    crownX - tw * 0.4,
    crownY + 10 * s,
  );
  c.lineTo(crownX + tw * 0.4, crownY + 10 * s);
  c.bezierCurveTo(
    crownX + tw * 0.5,
    crownY + 50 * s,
    w.x + tw * 0.6,
    w.base - 40 * s,
    w.x + tw,
    w.base,
  );
  c.quadraticCurveTo(w.x, w.base + 4, w.x - tw, w.base);
  c.fill();
  c.strokeStyle = "rgba(30,20,12,0.45)";
  c.lineWidth = 1;
  for (let k = 0; k < 6; k++) {
    const dx = (r() - 0.5) * tw;
    c.beginPath();
    c.moveTo(w.x + dx, w.base - 4);
    c.quadraticCurveTo(
      w.x + dx * 0.6 + w.lean * 0.3,
      w.base - 50 * s,
      crownX + dx * 0.4,
      crownY + 30 * s,
    );
    c.stroke();
  }
  for (const d of [-1, 1]) {
    c.strokeStyle = "#4e3f2e";
    c.lineWidth = 5 * s;
    c.beginPath();
    c.moveTo(crownX, crownY + 30 * s);
    c.quadraticCurveTo(
      crownX + d * 30 * s,
      crownY + 4 * s,
      crownX + d * 70 * s,
      crownY - 6 * s,
    );
    c.stroke();
  }
  // Dark inner crown.
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1 + i / 8);
    ellipse(
      c,
      crownX + Math.cos(a) * rw * 0.6,
      crownY + Math.sin(a) * 40 * s + 20 * s,
      42 * s,
      30 * s,
    );
    c.fillStyle = i % 2 ? "#2f4a26" : "#3a5a2c";
    c.fill();
  }
  // Curtains of strands, back to front, lit on the left.
  c.lineCap = "round";
  const strands: {
    x: number;
    y: number;
    l: number;
    sway: number;
    k: number;
  }[] = [];
  for (let i = 0; i < 110; i++) {
    const t = r();
    const a = Math.PI * (1.02 + t * 0.96);
    const sx0 = crownX + Math.cos(a) * rw * (0.5 + r() * 0.5),
      sy0 = crownY + Math.sin(a) * 52 * s + r() * 20 * s;
    const l = (60 + r() * 70) * s * (0.6 + 0.4 * Math.sin(t * Math.PI));
    const k = Math.min(
      WILLOW.length - 1,
      Math.max(0, Math.round(t * 3.5 + r() * 2)),
    );
    strands.push({ x: sx0, y: sy0, l, sway: (r() - 0.5) * 8, k });
  }
  strands.sort((a, b) => b.k - a.k);
  for (const st of strands) {
    c.strokeStyle = WILLOW[st.k];
    c.lineWidth = 3.2 * s;
    c.beginPath();
    c.moveTo(st.x, st.y);
    c.quadraticCurveTo(
      st.x + st.sway,
      st.y + st.l * 0.5,
      st.x + st.sway * 0.6,
      st.y + st.l,
    );
    c.stroke();
    for (let j = 0; j < 3; j++) {
      const ly = st.y + st.l * (0.55 + j * 0.15);
      leaf(
        c,
        st.x + st.sway * 0.7,
        ly,
        Math.PI / 2 + (j % 2 ? 0.5 : -0.5),
        5 * s,
        1.3 * s,
        WILLOW[Math.max(0, st.k - 1)],
        undefined,
        0.1,
      );
    }
  }
  // Golden rim light on the crown's upper left.
  glow(
    c,
    crownX - rw * 0.45,
    crownY - 20 * s,
    rw * 0.6,
    40 * s,
    [255, 210, 120],
    0.22,
  );
}

function dragonfly(c: Ctx, x: number, y: number, body: string, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = "rgba(235,245,255,0.55)";
  for (const [dx, dy, rot] of [
    [-2, -2.5, -0.5],
    [2, -2.5, 0.5],
    [-2, 2.5, 0.5],
    [2, 2.5, -0.5],
  ]) {
    ellipse(c, dx * 1.4, dy, 3.6, 1.2, rot);
    c.fill();
  }
  c.strokeStyle = body;
  c.lineWidth = 1.3;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-6, 0);
  c.lineTo(4, 0);
  c.stroke();
  ellipse(c, 4.5, 0, 1.3, 1.3);
  c.fillStyle = body;
  c.fill();
  c.restore();
}

/** The scene behind the court (world y -288..0) for x in [x0, x1], only the part in [ya, yb]. */
function backdrop(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  const w = x1 - x0;
  // Warm sky, the low sun to the upper left, a far treeline in the haze.
  if (ya < HORIZON + 6) {
    const sky = c.createLinearGradient(0, -288, 0, HORIZON + 6);
    sky.addColorStop(0, "#f6c48e");
    sky.addColorStop(0.6, "#fbdcac");
    sky.addColorStop(1, "#fde9c4");
    c.fillStyle = sky;
    c.fillRect(x0, -288, w, HORIZON + 6 + 288);
    glow(c, 260, -292, 420, 70, [255, 236, 190], 0.6);
    const r = rng(221);
    for (let i = 0; i < 520; i++) {
      const x = -800 + r() * 3200,
        y = HORIZON - 2 - r() * 22,
        s = 8 + r() * 18,
        k = r();
      if (x < x0 - s || x > x1 + s) continue;
      ellipse(c, x, y, s, s * 0.8);
      c.fillStyle = css(
        mix(hex("#9fa577"), hex("#e6c999"), 0.15 + k * 0.35),
        0.9,
      );
      c.fill();
    }
    c.fillStyle = css(hex("#a7a87a"));
    c.fillRect(x0, HORIZON - 4, w, 6);
  }
  // Misty water reaching back.
  if (ya < BANK_BACK + 8 && yb > HORIZON) {
    const top = Math.max(ya, HORIZON),
      bot = Math.min(yb, BANK_BACK + 8);
    texture(c, x0, top, w, bot - top, 2 * backdropCell, (x, y) => {
      const v = (y - HORIZON) / (BANK_BACK - HORIZON);
      const shimmer = valueNoise(x / 70, y / 2.2, 231);
      const refl = valueNoise(x / 14, 1, 233);
      let col = mix(
        hex("#f0d6a4"),
        hex("#5d7b6a"),
        smooth(0, 1, v * 0.9 + 0.05),
      );
      // The treeline's reflection just under the horizon.
      col = mix(col, hex("#8a8e64"), smooth(0.28, 0, v) * (0.35 + refl * 0.35));
      col = mix(
        col,
        [255, 236, 196],
        clamp01((shimmer - 0.6) * 2.5) * (0.5 - v * 0.3),
      );
      return col;
    });
    // Mist lying on the water.
    c.save();
    c.globalCompositeOperation = "screen";
    for (const [y, h, a] of [
      [HORIZON + 8, 26, 0.45],
      [HORIZON + 60, 34, 0.25],
    ] as const) {
      const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
      g.addColorStop(0, "rgba(255,240,215,0)");
      g.addColorStop(0.5, `rgba(255,240,215,${a})`);
      g.addColorStop(1, "rgba(255,240,215,0)");
      c.fillStyle = g;
      c.fillRect(x0, y - h / 2, w, h);
    }
    c.restore();
    // Little islands of reeds and pads, far off.
    const r = rng(241);
    for (let i = 0; i < 40; i++) {
      const x = -800 + r() * 3200,
        y = HORIZON + 22 + r() * 80,
        s = 10 + r() * 22;
      const rr = rng(i * 17 + 3);
      if (x < x0 - s * 2 || x > x1 + s * 2) continue;
      const far = 1 - (y - HORIZON) / 120;
      const col = css(mix(hex("#4f5f30"), hex("#c8b58a"), far * 0.6), 0.85);
      c.strokeStyle = col;
      c.lineWidth = 1;
      c.beginPath();
      for (let k = 0; k < s; k++) {
        const bx = x + (rr() - 0.5) * s * 1.6;
        c.moveTo(bx, y);
        c.lineTo(bx + (rr() - 0.5) * 3, y - (4 + rr() * 9) * (1.2 - far * 0.6));
      }
      c.stroke();
      ellipse(c, x + s * 0.8, y + 2, s * 0.6, 1.6);
      c.fillStyle = css(mix(hex("#6a8a40"), hex("#d8c39a"), far * 0.5), 0.8);
      c.fill();
    }
  }
  // The bank's grassy top.
  if (ya < BANK_LIP + 4 && yb > BANK_BACK - 10) {
    const top = Math.max(ya, BANK_BACK - 10),
      bot = Math.min(yb, BANK_LIP + 4);
    texture(c, x0, top, w, bot - top, 1.5 * backdropCell, (x, y) => {
      if (y < bankBack(x)) return [0, 0, 0, 0];
      const blade = valueNoise(x / 1.7, y / 4, 251);
      const n = fbm(x / 120, y / 50, 253, 2);
      const t =
        0.5 +
        (n - 0.5) * 0.6 +
        (blade - 0.5) * 0.35 -
        smooth(BANK_BACK + 14, BANK_BACK, y) * 0.35;
      return ramp(LUSH, t);
    });
    // Its wet edge at the water.
    c.strokeStyle = "rgba(255,236,190,0.35)";
    c.lineWidth = 1;
    c.beginPath();
    for (let x = x0; x <= x1; x += 4) {
      const y = bankBack(x) - 1;
      x === x0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
    // Reeds and cattails along the water's edge.
    const r = rng(255);
    for (let x = -800 + r() * 20; x < 2400; x += 14 + r() * 26) {
      const dy = r(),
        h = 20 + r() * 22,
        n = 4 + Math.floor(r() * 6),
        cat = r() < 0.3 ? 1 + Math.floor(r() * 2) : 0;
      const y = bankBack(x) + 3 + dy * 6;
      if (x < x0 - 20 || x > x1 + 20 || y - h * 1.3 > yb || y < ya) continue;
      reedClump(c, rng(Math.floor(x * 7) + 9000), x, y, h, n, cat);
    }
  }
  // Willows on the bank.
  for (const wl of WILLOWS)
    if (wl.x + 140 > x0 && wl.x - 140 < x1) willow(c, wl, ya, yb);
  // Ferns, flowers and short reeds along the front of the bank top.
  if (ya < BANK_LIP + 2 && yb > BANK_LIP - 40) {
    const r = rng(261);
    for (let x = -800 + r() * 30; x < 2400; x += 26 + r() * 50) {
      const dy = r(),
        kind = r(),
        seed = Math.floor(x * 11) + 7000;
      if (x < x0 - 20 || x > x1 + 20) continue;
      const y = bankLip(x) - 3 - dy * 10;
      const rr = rng(seed);
      if (kind < 0.4) {
        for (let k = 0; k < 4; k++)
          fern(
            c,
            x,
            y,
            -Math.PI / 2 + (k - 1.5) * 0.55,
            12 + rr() * 8,
            LEAVES[k % 5],
          );
      } else if (kind < 0.7) {
        reedClump(c, rr, x, y, 14 + rr() * 10, 5);
      } else {
        // A clump of forget-me-nots or marsh marigolds.
        const col = kind < 0.85 ? "#9cc4f0" : "#f6cf3a";
        for (let k = 0; k < 6; k++) {
          const fx = x + (rr() - 0.5) * 14,
            fy = y - rr() * 8;
          leaf(c, fx, fy + 4, -Math.PI / 2 + (rr() - 0.5), 6, 1.4, "#5d8a34");
          ellipse(c, fx, fy, 1.8, 1.5);
          c.fillStyle = col;
          c.fill();
          ellipse(c, fx, fy, 0.6, 0.5);
          c.fillStyle = "#fff6c0";
          c.fill();
        }
      }
    }
  }
  // The bank's earth face down to the meadow.
  bankFace(c, x0, x1, ya, yb);
  // Fireflies and dragonflies: tiny glints.
  const r = rng(271);
  for (let i = 0; i < 70; i++) {
    const x = -800 + r() * 3200,
      y = HORIZON + 30 + r() * (BANK_LIP - HORIZON - 30);
    if (x < x0 || x > x1 || y < ya || y > yb) continue;
    glow(c, x, y, 5, 5, [255, 220, 120], 0.7);
    ellipse(c, x, y, 0.9, 0.9);
    c.fillStyle = "#fff6c8";
    c.fill();
  }
  for (let i = 0; i < 12; i++) {
    const x = -800 + r() * 3200,
      y = BANK_BACK - 20 + r() * 50,
      body = r() < 0.5 ? "#4fb8c8" : "#d86a5a",
      a = r() * 0.8 - 0.4;
    if (x < x0 || x > x1 || y < ya - 6 || y > yb + 6) continue;
    dragonfly(c, x, y, body, a);
  }
}

const STANDS_H = 96,
  BEYOND_H = 192,
  APRON_H = 96;

function stands(c: Ctx) {
  c.save();
  c.translate(0, STANDS_H);
  backdrop(c, 0, W, -STANDS_H, 0);
  c.restore();
}

function beyond(c: Ctx) {
  c.save();
  c.translate(0, STANDS_H + BEYOND_H);
  backdrop(c, 0, W, -STANDS_H - BEYOND_H, -STANDS_H);
  c.restore();
}

/** Where the near bank's front face meets the water. */
const nearWaterline = (x: number) =>
  H + 20 + Math.sin(x / 70) * 1.5 + (valueNoise(x / 24, 5, 91) - 0.5) * 4;

/** A cluster of lily pads (with a lotus now and then). */
function padCluster(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  n: number,
  flower: boolean,
) {
  const pads: [number, number, number][] = [];
  for (let i = 0; i < n; i++)
    pads.push([x + (r() - 0.5) * n * 9, y + (r() - 0.5) * n * 4, 6 + r() * 7]);
  pads.sort((a, b) => a[1] - b[1]);
  for (const [px, py, s] of pads) lilyPad(c, r, px, py, s, r() * 6.28);
  if (flower && pads.length) {
    const [px, py, s] = pads.reduce((a, b) => (b[2] > a[2] ? b : a));
    lotus(c, px, py - 1, Math.min(7, s * 0.6));
  }
}

/** A log floating half sunk in the water. */
function floatingLog(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  l: number,
  a: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  ellipse(c, 2, 4, l / 2 + 4, 7);
  c.fillStyle = "rgba(10,20,16,0.35)";
  c.fill();
  c.beginPath();
  c.roundRect(-l / 2, -5, l, 10, 5);
  const g = c.createLinearGradient(0, -5, 0, 5);
  g.addColorStop(0, "#8a6a44");
  g.addColorStop(0.5, "#5a412a");
  g.addColorStop(1, "#2e2116");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(30,20,10,0.5)";
  c.lineWidth = 0.7;
  for (let k = 0; k < 5; k++) {
    const sx = -l / 2 + 4 + r() * (l - 8);
    c.beginPath();
    c.moveTo(sx, -3);
    c.lineTo(sx + 6 + r() * 8, -2 + r() * 3);
    c.stroke();
  }
  ellipse(c, -l / 2 + 2, 0, 3, 5);
  c.fillStyle = "#c9a06a";
  c.fill();
  mossSpots(c, r, -l / 2 + 6, -5, l * 0.6, 4, 4, 2.4);
  c.strokeStyle = "rgba(220,240,220,0.4)";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(-l / 2, 5);
  c.lineTo(l / 2, 5);
  c.stroke();
  c.restore();
}

function apron(c: Ctx) {
  c.save();
  c.translate(0, -H);
  const y0 = H;
  // Water: first the surround's own, on the surround's texel grid (cell 6 from
  // world (-800, -6)) and a texel past every edge, so the strip's ends and
  // bottom are exactly the surround's colour; then the same water finer,
  // faded out toward those edges.
  texture(c, -8, y0 - 6, W + 20, APRON_H + 12, 6, waterAround);
  layer(c, (l) => {
    texture(l, 0, y0 + 10, W, APRON_H - 10, 2, waterAround);
    l.globalCompositeOperation = "destination-out";
    const fb = l.createLinearGradient(
      0,
      y0 + APRON_H - 22,
      0,
      y0 + APRON_H - 2,
    );
    fb.addColorStop(0, "rgba(0,0,0,0)");
    fb.addColorStop(1, "rgba(0,0,0,1)");
    l.fillStyle = fb;
    l.fillRect(0, y0 + APRON_H - 22, W, 22);
    for (const [xa, xb] of [
      [20, 2],
      [W - 20, W - 2],
    ]) {
      const fs = l.createLinearGradient(xa, 0, xb, 0);
      fs.addColorStop(0, "rgba(0,0,0,0)");
      fs.addColorStop(1, "rgba(0,0,0,1)");
      l.fillStyle = fs;
      l.fillRect(Math.min(xa, xb) - 2, y0, 22, APRON_H);
    }
  });
  // The bank's front face.
  texture(c, 0, y0, W, 26, 1.5, (x, y) => {
    const wl = nearWaterline(x);
    if (y > wl + 1) return [0, 0, 0, 0];
    const v = (y - y0) / (wl - y0);
    const strata = valueNoise(x / 120, y / 4, 93);
    const grit = valueNoise(x / 2.2, y / 2, 95);
    let t = 0.58 - v * 0.35 + (strata - 0.5) * 0.25 + (grit - 0.5) * 0.25;
    if (v < 0.25) t -= (0.25 - v) * 1.2;
    if (v > 0.85) t -= (v - 0.85) * 1.5;
    return ramp(EARTH, t);
  });
  const r = rng(301);
  // Roots and stones in the face.
  c.lineCap = "round";
  for (let x = r() * 30; x < W; x += 20 + r() * 40) {
    const len = 6 + r() * 12,
      sway = (r() - 0.5) * 12;
    c.strokeStyle = "#6a4a2c";
    c.lineWidth = 1 + r() * 1.6;
    c.beginPath();
    c.moveTo(x, y0 + 3);
    c.quadraticCurveTo(
      x + sway * 0.4,
      y0 + 3 + len * 0.6,
      x + sway,
      y0 + 3 + len,
    );
    c.stroke();
  }
  for (let x = r() * 40; x < W; x += 30 + r() * 50) {
    const y = y0 + 8 + r() * 8,
      s = 2 + r() * 3;
    ellipse(c, x, y, s, s * 0.7);
    c.fillStyle = css(mix(STONE[3], STONE[1], r()));
    c.fill();
  }
  // The waterline: wet earth, then a bright ripple.
  c.strokeStyle = "rgba(12,16,10,0.6)";
  c.lineWidth = 2;
  c.beginPath();
  for (let x = 0; x <= W; x += 4)
    x ? c.lineTo(x, nearWaterline(x)) : c.moveTo(x, nearWaterline(x));
  c.stroke();
  c.strokeStyle = "rgba(240,230,190,0.4)";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = 0; x <= W; x += 4) {
    const y = nearWaterline(x) + 3 + Math.sin(x / 9) * 0.6;
    x ? c.lineTo(x, y) : c.moveTo(x, y);
  }
  c.stroke();
  // Grass hanging over the meadow's lip.
  const p = [new Path2D(), new Path2D(), new Path2D()];
  for (let x = 0; x < W; x += 2) {
    const k = Math.floor(r() * 3),
      l = 3 + r() * 9,
      dx = (r() - 0.5) * 5;
    p[k].moveTo(x, y0 - 2);
    p[k].quadraticCurveTo(x + dx * 0.4, y0 + l * 0.4, x + dx, y0 + l);
  }
  c.lineWidth = 1.1;
  ["#3f5a24", "#5d7a2e", "#86a142"].forEach((s, k) => {
    c.strokeStyle = s;
    c.stroke(p[k]);
  });
  // In the water: pads, lotus, a floating log, reeds, dragonflies.
  for (const [x, n, fl] of [
    [120, 4, false],
    [430, 3, true],
    [690, 2, false],
    [980, 4, false],
    [1180, 3, true],
    [1500, 3, false],
  ] as const)
    padCluster(c, r, x, y0 + 52 + r() * 14, n, fl);
  floatingLog(c, r, 840, y0 + 62, 70, -0.06);
  for (const [x, h, n, cat] of [
    [36, 34, 8, 2],
    [300, 28, 6, 1],
    [560, 22, 5, 0],
    [1060, 30, 7, 2],
    [1340, 26, 6, 1],
    [1570, 34, 8, 2],
  ] as const) {
    const y = y0 + 40 + r() * 16;
    ellipse(c, x + 6, y + 1, 12, 3);
    c.fillStyle = "rgba(10,20,14,0.3)";
    c.fill();
    reedClump(c, r, x, y, h, n, cat);
    c.strokeStyle = "rgba(230,240,220,0.3)";
    c.lineWidth = 0.8;
    c.beginPath();
    c.ellipse(x, y + 1, 10, 2.6, 0, 0, Math.PI);
    c.stroke();
  }
  dragonfly(c, 760, y0 + 36, "#4fb8c8", 0.3);
  dragonfly(c, 1420, y0 + 30, "#d86a5a", -0.2);
  c.restore();
}

/** Everything round the court: the backdrop to the sides, the court's side banks, marsh water and reed beds. */
function surround(c: Ctx) {
  const SR = {
    x: -800,
    y: -STANDS_H - BEYOND_H,
    w: 3200,
    h: STANDS_H + BEYOND_H + H + APRON_H + 800,
  };
  const A = H + APRON_H; // the apron's bottom (world y)
  const bottom = SR.y + SR.h;
  c.save();
  c.translate(-SR.x, -SR.y);
  const far = (x: number, y: number) =>
    Math.hypot(Math.max(0, -x, x - W), Math.max(0, y - A));
  // Water everywhere below the back bank.
  texture(c, SR.x, -6, SR.w, bottom + 6, 6, waterAround);
  // The scene behind the court, to its sides.
  for (const [x0, x1] of [
    [SR.x, 0],
    [W, SR.x + SR.w],
  ] as const) {
    c.save();
    c.beginPath();
    // A few px into the court too (under the strips), so no soft edge shows at the join.
    const a = x0 < 0 ? x0 : x0 - 8,
      b = x0 < 0 ? x1 + 8 : x1;
    c.rect(a, SR.y, b - a, -SR.y);
    c.clip();
    backdropCell = 2.5;
    backdrop(c, a, b, SR.y, 0);
    backdropCell = 1;
    c.restore();
  }
  // Where the back bank meets the water beside the court.
  c.strokeStyle = "rgba(240,230,190,0.35)";
  c.lineWidth = 1.5;
  for (const [x0, x1] of [
    [SR.x, -20],
    [W + 20, SR.x + SR.w],
  ] as const) {
    c.beginPath();
    c.moveTo(x0, 3);
    c.lineTo(x1, 3);
    c.stroke();
  }
  // The court's side banks: grass at the lip, an earth slope, the waterline.
  const r = rng(331);
  for (const side of [-1, 1]) {
    const edge = side < 0 ? 0 : W;
    const out = (d: number) => edge + side * d;
    const wl = (y: number) => 18 + (valueNoise(y / 30, side, 341) - 0.5) * 6;
    texture(c, side < 0 ? -26 : W, 0, 26, H + 26, 1.5, (x, y) => {
      const d = Math.abs(x - edge);
      const l = wl(y);
      if (d > l + 1) return [0, 0, 0, 0];
      const grit = valueNoise(x / 2.2, y / 2, 343);
      const strata = valueNoise(x / 4, y / 60, 345);
      if (y > H) {
        // The front face turning the corner: its foot rises to meet the side's waterline.
        const q = clamp01(d / l);
        const foot = nearWaterline(edge) * (1 - q * q) + (H + 2) * q * q;
        if (y > foot + 0.5) return [0, 0, 0, 0];
        const v = (y - H) / Math.max(2, foot - H);
        return ramp(EARTH, 0.58 - v * 0.35 - q * 0.15 + (grit - 0.5) * 0.25);
      }
      if (d < 4) return ramp(GRASS, 0.35 + (grit - 0.5) * 0.4);
      return ramp(
        EARTH,
        0.55 - (d / l) * 0.35 + (grit - 0.5) * 0.25 + (strata - 0.5) * 0.2,
      );
    });
    // Grass leaning out over the slope.
    const p = new Path2D();
    for (let y = 2; y < H + 6; y += 2.4) {
      const x = out(1 + r() * 3);
      p.moveTo(x, y);
      p.quadraticCurveTo(
        x + side * 3,
        y - 1,
        x + side * (4 + r() * 6),
        y + (r() - 0.3) * 5,
      );
    }
    c.strokeStyle = "#5d7a2e";
    c.lineWidth = 1.6;
    c.stroke(p);
    // The waterline.
    c.strokeStyle = "rgba(240,230,190,0.35)";
    c.lineWidth = 1.5;
    c.beginPath();
    for (let y = 4; y <= H; y += 6) {
      const x = out(wl(y) + 2);
      y === 4 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.quadraticCurveTo(
      out(wl(H) + 2),
      nearWaterline(edge) + 3,
      out(-2),
      nearWaterline(edge) + 3,
    );
    c.stroke();
  }
  // Lily pads and floating logs round the court.
  const r2 = rng(351);
  for (let i = 0; i < 120; i++) {
    const x = SR.x + r2() * SR.w,
      y = 10 + r2() * (bottom - 10);
    const d = far(x, y);
    if (d < 40 || d > 700 || (x > -40 && x < W + 40 && y < A + 30)) continue;
    padCluster(c, r2, x, y, 2 + Math.floor(r2() * 4), r2() < 0.25);
  }
  for (const [x, y, l, a] of [
    [-180, 380, 90, 0.4],
    [1830, 640, 110, -0.3],
    [420, 1180, 80, 0.1],
    [1250, 1260, 100, -0.15],
    [-320, 1100, 70, 0.6],
  ] as const)
    floatingLog(c, r2, x, y, l, a);
  // Reeds and cattails on the beds and along the banks.
  const reeds: [number, number][] = [];
  for (let i = 0; i < 9000; i++) {
    const x = SR.x + r2() * SR.w,
      y = 20 + r2() * (bottom - 20);
    const d = far(x, y);
    const keep = r2();
    if (d < 46) continue;
    if (x > -50 && x < W + 50 && y < A + 46) continue;
    const fringe = d < 120 ? 0.18 : 0;
    if (keep > reedBed(x, y, d) * 0.9 + fringe) continue;
    reeds.push([x, y]);
  }
  reeds.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of reeds) {
    const rr = rng(Math.floor(x * 3 + y * 7) + 50000);
    reedClump(c, rr, x, y, 24 + rr() * 16, 5, rr() < 0.15 ? 1 : 0);
  }
  // Fireflies over the marsh.
  for (let i = 0; i < 90; i++) {
    const x = SR.x + r2() * SR.w,
      y = r2() * bottom;
    if (far(x, y) < 60) continue;
    glow(c, x, y, 8, 8, [255, 220, 120], 0.55);
  }
  // The marsh darkens away from the court.
  texture(c, SR.x, SR.y, SR.w, SR.h, 8, (x, y) => {
    const d = far(x, y);
    return [10, 18, 14, Math.round(clamp01((d - 220) / 560) * 0.7 * 255)];
  });
  c.restore();
}

export const LILY_MARSH: CourtArt = {
  floor,
  block: (c, f, i) => block(c, f, i),
  stands,
  apron,
  beyond,
  surround,
  water: (layout) => {
    const ponds = pondsOf(layout);
    return pondSwell(poolsOf(layout), (i) => afloatOn(ponds[i]!, i));
  },
};
export const MARSH_PIECE = { pieceOf, heightOf };
