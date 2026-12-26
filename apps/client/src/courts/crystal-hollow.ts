import type { CourtLayout } from "@arena/shared";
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
  contact,
  glow,
  blob,
  texture,
  speckle,
  grade,
  vignette,
  layer,
  clamp01,
} from "./kit";

/**
 * Crystal Hollow: a stone shelf deep in a cave, lit by crystals. The floor is
 * cool grey-violet cave rock: worn smooth on the paths between the start
 * areas and the middle, cracked, scattered with pebbles and crystal shards,
 * with puddles and soft pools of the crystals' coloured light. The cover is
 * crystal clusters growing out of rock (an X of them on the diagonals).
 * Behind, a low rock ledge with big glowing crystal formations and miners'
 * lanterns, a dark underground lake, far grottos glowing in the cave wall
 * and stalactites hanging from the dark; in front and all round, the shelf's
 * cliffs drop into the still underground lake, with crystal islands in it.
 *
 * Everything round the court (stands, beyond, apron, surround) is painted in
 * world coordinates by shared functions, so the strips meet without seams.
 */

// ── palette ──
type Hue = { deep: RGB; mid: RGB; light: RGB; core: RGB; glow: RGB };
const HUE = (
  deep: string,
  mid: string,
  light: string,
  core: string,
  g: RGB,
): Hue => ({
  deep: hex(deep),
  mid: hex(mid),
  light: hex(light),
  core: hex(core),
  glow: g,
});
const VIOLET = HUE("#2c1b5a", "#6c4cc6", "#b89dff", "#f1e9ff", [160, 112, 255]);
const TEAL = HUE("#0b3d4a", "#1f9eac", "#86eee6", "#e4fffb", [64, 224, 214]);
const AMBER = HUE("#5a2a0c", "#cf7f28", "#ffd488", "#fff4dc", [255, 176, 76]);
const BLUE = HUE("#16295f", "#3d66cc", "#9bbcff", "#e8f0ff", [96, 148, 255]);
const ORCHID = HUE("#46164c", "#a84aa0", "#f6a4e4", "#ffe9f8", [240, 112, 214]);
const HUES = [VIOLET, TEAL, AMBER, BLUE, ORCHID];
/** Each half-turn pair of blocks shares a hue (by the pair's place in the layout). */
const PAIR_HUE = [VIOLET, AMBER, TEAL];
const hueOfBlock = (index: number) =>
  PAIR_HUE[Math.floor(index / 2) % PAIR_HUE.length];

/** The court's floor rock: cool grey-violet, kept mid-toned so every fighter reads. */
const FLOOR: RGB[] = [
  hex("#3a354f"),
  hex("#4b4563"),
  hex("#5d5777"),
  hex("#706a8a"),
  hex("#847e9d"),
  hex("#9a94b0"),
];
/** Rock of the walls, ledges and cliffs (darker than the floor). */
const ROCK: RGB[] = [
  hex("#15121f"),
  hex("#221d31"),
  hex("#322c45"),
  hex("#454060"),
  hex("#5d5779"),
  hex("#7a7496"),
];
const LAKE: RGB[] = [
  hex("#080e1b"),
  hex("#0e1a2f"),
  hex("#152843"),
  hex("#1e3a58"),
  hex("#2d5a76"),
];
const HAZE: RGB = hex("#3b3563");
const WARM: RGB = [255, 190, 110];

const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

// ───────────────────────────── crystals ─────────────────────────────

/** One crystal: a six-sided prism seen from the front and a little above, with a pointed end. */
type Prism = {
  /** Where it grows out of the rock (world px). */
  x: number;
  y: number;
  /** Length of the body (to where the point starts) and of the point. */
  h: number;
  tip: number;
  w: number;
  /** Lean from upright (radians, + to the right). */
  lean: number;
  /** 0 lit, 1 in the shade of others. */
  shade: number;
  seed: number;
};

/**
 * Paint a prism. `haze` mixes it toward `hazeCol` (far away); `detail` 0
 * paints only its faces (tiny or far crystals).
 */
function prism(
  c: Ctx,
  p: Prism,
  hue: Hue,
  haze = 0,
  hazeCol: RGB = HAZE,
  detail = 1,
) {
  detail = Math.min(detail, cell > 1 ? 0 : 1);
  const r = rng(p.seed);
  const tone = (col: RGB) => {
    let k = p.shade ? mix(col, hue.deep, p.shade * 0.55) : col;
    if (haze) k = mix(k, hazeCol, haze);
    return k;
  };
  const { h, w } = p;
  const hw = w / 2;
  const x1 = -hw + w * (0.24 + r() * 0.1),
    x2 = hw - w * (0.2 + r() * 0.1);
  const dy = w * 0.16;
  const ax = (r() - 0.5) * w * 0.3,
    ay = -h - p.tip;
  const bot = 2;
  c.save();
  c.translate(p.x, p.y);
  c.rotate(p.lean);
  const face = (pts: [number, number][], g: CanvasGradient | string) => {
    poly(c, pts);
    c.fillStyle = g;
    c.fill();
  };
  const vg = (stops: [number, RGB][]) => {
    const g = c.createLinearGradient(0, bot, 0, ay);
    for (const [t, col] of stops) g.addColorStop(t, css(tone(col)));
    return g;
  };
  const L: [number, number] = [-hw, -h],
    FL: [number, number] = [x1, -h + dy],
    FR: [number, number] = [x2, -h + dy],
    R: [number, number] = [hw, -h],
    A: [number, number] = [ax, ay];
  // The body's three faces: lit left, glowing front, shaded right.
  face(
    [[-hw, bot], [x1, bot + dy * 0.4], FL, L],
    vg([
      [0, mix(hue.mid, hue.deep, 0.45)],
      [0.55, hue.light],
      [1, hue.core],
    ]),
  );
  face(
    [[x1, bot + dy * 0.4], [x2, bot + dy * 0.4], FR, FL],
    vg([
      [0, mix(hue.deep, hue.mid, 0.4)],
      [0.5, hue.mid],
      [1, hue.light],
    ]),
  );
  face(
    [[x2, bot + dy * 0.4], [hw, bot], R, FR],
    vg([
      [0, hue.deep],
      [0.7, mix(hue.deep, hue.mid, 0.6)],
      [1, hue.mid],
    ]),
  );
  // The point's facets.
  face([L, FL, A], css(tone(mix(hue.core, hue.light, 0.25))));
  face([FL, FR, A], css(tone(mix(hue.light, hue.mid, 0.25))));
  face([FR, R, A], css(tone(mix(hue.mid, hue.deep, 0.25))));
  const sil = () => poly(c, [[-hw, bot], L, A, R, [hw, bot]]);
  if (detail > 0 && w > 5) {
    c.save();
    sil();
    c.clip();
    // A glowing core along its axis.
    const fade = (1 - p.shade * 0.6) * (1 - haze);
    c.globalCompositeOperation = "lighter";
    c.save();
    c.translate(ax * 0.3, -h * 0.55);
    c.scale(1, (h * 0.55) / (w * 0.42));
    const g = c.createRadialGradient(0, 0, 0, 0, 0, w * 0.42);
    g.addColorStop(0, css(hue.core, 0.38 * fade));
    g.addColorStop(0.5, css(hue.glow, 0.2 * fade));
    g.addColorStop(1, css(hue.glow, 0));
    c.fillStyle = g;
    c.fillRect(-w, -w, w * 2, w * 2);
    c.restore();
    c.globalCompositeOperation = "source-over";
    // Growth bands across the faces, and a fracture or two inside.
    c.lineWidth = Math.max(0.5, w * 0.03);
    c.strokeStyle = css(hue.core, 0.16 * fade + 0.04);
    c.beginPath();
    const bands = 1 + Math.floor(r() * 3);
    for (let k = 0; k < bands; k++) {
      const y = -h * (0.2 + r() * 0.65);
      c.moveTo(-hw, y);
      c.lineTo(x1, y + dy * 0.5);
      c.lineTo(x2, y + dy * 0.5);
      c.lineTo(hw, y);
    }
    c.stroke();
    if (w > 9) {
      c.strokeStyle = css(hue.core, 0.32 * fade);
      c.lineWidth = Math.max(0.5, w * 0.025);
      c.beginPath();
      for (let k = 0; k < 2; k++) {
        const fx = x1 + r() * (x2 - x1),
          fy = -h * (0.25 + r() * 0.5);
        c.moveTo(fx, fy);
        c.lineTo(fx + (r() - 0.5) * w * 0.5, fy - w * (0.3 + r() * 0.5));
        c.lineTo(fx + (r() - 0.5) * w * 0.4, fy - w * (0.5 + r() * 0.6));
      }
      c.stroke();
      // Tiny inclusions.
      for (let k = 0; k < 3; k++) {
        ellipse(
          c,
          x1 + r() * (x2 - x1),
          -h * (0.1 + r() * 0.8),
          w * 0.03 + 0.3,
          w * 0.03 + 0.3,
        );
        c.fillStyle = css(hue.core, 0.45 * fade);
        c.fill();
      }
    }
    c.restore();
    // Ridges: the lit one, the shaded one.
    c.lineCap = "round";
    c.lineWidth = Math.max(0.6, w * 0.045);
    c.strokeStyle = css(tone(hue.core), 0.75);
    c.beginPath();
    c.moveTo(x1, bot);
    c.lineTo(FL[0], FL[1]);
    c.lineTo(ax, ay);
    c.moveTo(-hw + 0.4, -h * 0.2);
    c.lineTo(L[0] + 0.4, L[1]);
    c.lineTo(ax, ay + 0.6);
    c.stroke();
    c.strokeStyle = css(tone(hue.deep), 0.55);
    c.beginPath();
    c.moveTo(x2, bot);
    c.lineTo(FR[0], FR[1]);
    c.lineTo(ax, ay);
    c.moveTo(FL[0], FL[1]);
    c.lineTo(FR[0], FR[1]);
    c.stroke();
  }
  // A crisp dark edge, so the crystal reads against the rock.
  sil();
  c.strokeStyle = css(mix(tone(hue.deep), [8, 6, 16], 0.4), 0.7);
  c.lineWidth = Math.max(0.6, Math.min(1.4, w * 0.05));
  c.lineJoin = "round";
  c.stroke();
  c.restore();
}

/** Where a prism's point ends (world px). */
const tipOf = (p: Prism): [number, number] => [
  p.x + Math.sin(p.lean) * (p.h + p.tip),
  p.y - Math.cos(p.lean) * (p.h + p.tip),
];

/** A four-pointed glint. */
function glint(c: Ctx, x: number, y: number, s: number, col: RGB, a = 0.9) {
  glow(c, x, y, s * 1.4, s * 1.4, col, a * 0.5);
  c.fillStyle = css(mix(col, [255, 255, 255], 0.7), a);
  for (const [ux, uy] of [
    [1, 0],
    [0, 1],
  ]) {
    poly(c, [
      [x - ux * s, y - uy * s],
      [x + uy * s * 0.14, y + ux * s * 0.14],
      [x + ux * s, y + uy * s],
      [x - uy * s * 0.14, y - ux * s * 0.14],
    ]);
    c.fill();
  }
}

/** A small rough stone (lit on its upper left, a dark foot). */
function pebble(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  base: RGB,
  r: () => number,
) {
  ellipse(c, x + s * 0.35, y + s * 0.35, s * 1.05, s * 0.6);
  c.fillStyle = "rgba(10,8,18,0.4)";
  c.fill();
  const n = 6;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.5;
    const k = 0.75 + r() * 0.35;
    pts.push([x + Math.cos(a) * s * k, y + Math.sin(a) * s * 0.68 * k]);
  }
  poly(c, pts);
  const g = c.createLinearGradient(x - s, y - s, x + s, y + s);
  g.addColorStop(0, css(mix(base, [220, 214, 240], 0.35)));
  g.addColorStop(0.6, css(base));
  g.addColorStop(1, css(mix(base, [10, 8, 18], 0.45)));
  c.fillStyle = g;
  c.fill();
}

// ───────────────────────────── blocks ─────────────────────────────

/** How deep a block's rock base is (its ground part, at the front of the footprint). */
const baseDepthOf = (f: Rect) => Math.round(f.h * 0.42);

/** The crystals of one block, back to front (from its footprint and index only). */
function clusterOf(f: Rect, index: number): Prism[] {
  const r = rng(900 + index * 37);
  const by = f.y + f.h,
    bd = baseDepthOf(f),
    top = by - bd;
  const cx = f.x + f.w / 2;
  const m = index % 2 ? -1 : 1;
  const reach = f.y - 4 - r() * 5;
  const list: Prism[] = [];
  const add = (
    x: number,
    y: number,
    total: number,
    w: number,
    lean: number,
    shade: number,
  ) => {
    const tip = w * (0.7 + r() * 0.35);
    list.push({
      x,
      y,
      h: Math.max(2, total - tip),
      tip,
      w,
      lean,
      shade,
      seed: Math.floor(r() * 1e9),
    });
  };
  // Two slimmer crystals behind, in the others' shade.
  for (const d of [-1, 1]) {
    const x = cx + d * f.w * (0.17 + r() * 0.06);
    const y = top + 4;
    add(
      x,
      y,
      (y - reach) * (0.8 + r() * 0.12),
      f.w * 0.19,
      d * (0.1 + r() * 0.1),
      0.45,
    );
  }
  // The main crystal, nearly to the back edge.
  {
    const x = cx + m * f.w * 0.05,
      y = top + bd * 0.42;
    add(x, y, y - reach, f.w * (0.34 + r() * 0.05), m * (0.02 + r() * 0.06), 0);
  }
  // Two leaning out to the sides (filling the top corners).
  for (const d of [-1, 1]) {
    const x = cx + d * f.w * 0.29,
      y = by - bd * (0.42 + r() * 0.1);
    const lean = d * (0.36 + r() * 0.14);
    const total = (y - (f.y + f.h * 0.14)) / Math.cos(lean);
    add(x, y, total * (0.9 + r() * 0.1), f.w * (0.22 + r() * 0.04), lean, 0.1);
  }
  // Small ones at the front.
  const n = 2 + (index % 3 === 0 ? 1 : 0);
  for (let k = 0; k < n; k++) {
    const x = f.x + f.w * (0.2 + ((k + 0.5) / n) * 0.6) + (r() - 0.5) * 6;
    const y = by - 6 - r() * 4;
    add(
      x,
      y,
      f.h * (0.22 + r() * 0.14),
      Math.max(5, f.w * (0.11 + r() * 0.05)),
      (x < cx ? -1 : 1) * (0.25 + r() * 0.4),
      0,
    );
  }
  return list.sort((a, b) => a.y - b.y);
}

/** The rock a block's crystals grow from: its top fills the base, its front face ends on the footprint's front edge. */
function blockRock(c: Ctx, f: Rect, index: number, hue: Hue) {
  const r = rng(700 + index * 11);
  const by = f.y + f.h,
    bd = baseDepthOf(f),
    top = by - bd;
  const faceH = Math.max(7, Math.round(f.h * 0.13));
  const rim = by - faceH;
  // The top's outline: a rounded lump across the full width.
  const pts: [number, number][] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = f.x + t * f.w;
    const arch = Math.sin(t * Math.PI);
    const y =
      rim - (rim - top) * (0.35 + 0.65 * Math.pow(arch, 0.6)) + (r() - 0.5) * 3;
    pts.push([x, y]);
  }
  const front: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const x = f.x + f.w - (i / n) * f.w;
    front.push([x, rim + (r() - 0.5) * 2]);
  }
  // Top surface.
  poly(c, [...pts, ...front]);
  const tg = c.createLinearGradient(f.x, top, f.x + f.w, rim);
  tg.addColorStop(0, css(ROCK[5]));
  tg.addColorStop(0.5, css(ROCK[4]));
  tg.addColorStop(1, css(ROCK[3]));
  c.fillStyle = tg;
  c.fill();
  c.save();
  c.clip();
  speckle(
    c,
    r,
    f.x,
    top - 4,
    f.w,
    bd,
    Math.round(f.w * bd * 0.12),
    "rgba(220,214,245,0.25)",
    "rgba(12,10,22,0.3)",
    1,
  );
  // The crystals' light on the rock.
  glow(c, f.x + f.w / 2, rim - 2, f.w * 0.55, bd * 0.6, hue.glow, 0.3);
  c.restore();
  // Front face: darker strata down to the floor.
  poly(c, [
    ...front,
    [f.x, by - 1],
    [f.x + 2, by],
    [f.x + f.w - 2, by],
    [f.x + f.w, by - 1],
  ]);
  const fg = c.createLinearGradient(0, rim, 0, by);
  fg.addColorStop(0, css(ROCK[3]));
  fg.addColorStop(1, css(ROCK[1]));
  c.fillStyle = fg;
  c.fill();
  c.save();
  c.clip();
  c.strokeStyle = "rgba(12,10,22,0.45)";
  c.lineWidth = 0.8;
  c.beginPath();
  for (let k = 0; k < Math.round(f.w / 12); k++) {
    const x = f.x + r() * f.w,
      y = rim + 1 + r() * (faceH - 2);
    c.moveTo(x, y);
    c.lineTo(x + 3 + r() * 6, y + (r() - 0.5) * 2);
  }
  for (let k = 0; k < Math.round(f.w / 18); k++) {
    const x = f.x + 4 + r() * (f.w - 8);
    c.moveTo(x, rim + 1);
    c.lineTo(x + (r() - 0.5) * 3, by);
  }
  c.stroke();
  speckle(
    c,
    r,
    f.x,
    rim,
    f.w,
    faceH,
    Math.round(f.w * faceH * 0.15),
    "rgba(200,190,235,0.2)",
    "rgba(8,6,16,0.3)",
    0.9,
  );
  // Light on the left of the face, shade on the right.
  const sg = c.createLinearGradient(f.x, 0, f.x + f.w, 0);
  sg.addColorStop(0, "rgba(200,190,240,0.14)");
  sg.addColorStop(1, "rgba(8,6,18,0.25)");
  c.fillStyle = sg;
  c.fillRect(f.x, rim - 3, f.w, faceH + 3);
  c.restore();
  // The rim catches the light.
  c.strokeStyle = "rgba(210,200,245,0.45)";
  c.lineWidth = 1;
  c.beginPath();
  front.forEach(([x, y], i) =>
    i ? c.lineTo(x, y - 0.4) : c.moveTo(x, y - 0.4),
  );
  c.stroke();
  c.fillStyle = "rgba(6,4,12,0.6)";
  c.fillRect(f.x + 2, by - 1.2, f.w - 4, 1.2);
}

/** A glowing crystal seam along pts. */
function vein(c: Ctx, pts: [number, number][], hue: Hue, a = 1) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const [lw, al, col] of [
    [2.6, 0.5, hue.deep],
    [4.5, 0.16, hue.glow],
    [1.4, 0.75, hue.light],
    [0.5, 0.9, hue.core],
  ] as const) {
    c.strokeStyle = css(col, al * a);
    c.lineWidth = lw;
    c.beginPath();
    pts.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }
  c.restore();
}

/** A chunk of rock sitting with its foot on y: a lit top, a dark front, a crack. */
function rockChunk(c: Ctx, x: number, y: number, s: number, r: () => number) {
  const pts: [number, number][] = [];
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const k = 0.82 + r() * 0.3;
    pts.push([x + Math.cos(a) * s * k, y + Math.sin(a) * s * 1.05 * k]);
  }
  poly(c, pts);
  const g = c.createLinearGradient(x - s, y - s, x + s * 0.7, y);
  g.addColorStop(0, css(ROCK[5]));
  g.addColorStop(0.45, css(ROCK[3]));
  g.addColorStop(1, css(ROCK[1]));
  c.fillStyle = g;
  c.fill();
  // Its top face, lighter.
  ellipse(c, x - s * 0.15, y - s * 0.72, s * 0.62, s * 0.26);
  c.fillStyle = "rgba(190,180,230,0.22)";
  c.fill();
  c.strokeStyle = "rgba(10,8,20,0.5)";
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(x + s * 0.1, y - s * 0.8);
  c.lineTo(x + s * 0.25, y - s * 0.35);
  c.lineTo(x + s * 0.1, y);
  c.stroke();
  c.strokeStyle = "rgba(210,200,250,0.4)";
  c.beginPath();
  pts
    .slice(1, 5)
    .forEach(([px, py], i) =>
      i ? c.lineTo(px, py + 0.5) : c.moveTo(px + 0.4, py + 0.5),
    );
  c.stroke();
}

/** Glowing lichen dots (bioluminescent), in a little patch. */
function lichen(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  col: RGB,
  n: number,
) {
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r()) * s;
    const lx = x + Math.cos(a) * d,
      ly = y + Math.sin(a) * d * K;
    const rad = 0.6 + r() * 1.1;
    ellipse(c, lx, ly, rad, rad * 0.8);
    c.fillStyle = css(mix(col, [255, 255, 255], 0.35), 0.9);
    c.fill();
  }
  glow(c, x, y, s * 1.6, s * 1.6 * K, col, 0.22);
}

function block(c: Ctx, f: Rect, index: number) {
  const hue = hueOfBlock(index);
  const r = rng(500 + index * 7);
  blockRock(c, f, index, hue);
  const list = clusterOf(f, index);
  const by = f.y + f.h,
    rim = by - Math.max(7, Math.round(f.h * 0.13));
  for (const p of list) {
    prism(c, p, hue);
    // Rubble round its foot, where it breaks out of the rock.
    if (p.y < rim + 1)
      for (let k = 0; k < 3; k++)
        pebble(
          c,
          p.x + (r() - 0.5) * p.w * 1.1,
          p.y + 1 + r() * 2,
          1.2 + r() * 1.6,
          ROCK[4],
          r,
        );
  }
  // Chunks of the rock at its front corners, in front of the crystals' feet.
  for (const d of [-1, 1]) {
    const s = f.w * (0.1 + r() * 0.04);
    const x = d < 0 ? f.x + s * 0.9 : f.x + f.w - s * 0.9;
    rockChunk(c, x, by - 0.5, s, r);
  }
  if (f.w > 55)
    rockChunk(c, f.x + f.w * (0.4 + r() * 0.2), by - 0.5, f.w * 0.07, r);
  // Lichen on the rock's top.
  lichen(c, r, f.x + f.w * (0.15 + r() * 0.15), rim - 3, 4, TEAL.glow, 6);
  if (index % 2 === 0)
    lichen(c, r, f.x + f.w * (0.75 + r() * 0.1), rim - 2, 3, AMBER.glow, 4);
  // Glints on the tips of the main crystals.
  const main = list.reduce((a, b) => (b.h + b.tip > a.h + a.tip ? b : a));
  const [tx, ty] = tipOf(main);
  glint(c, tx - 1, ty + main.tip * 0.35, 4 + f.w * 0.05, hue.core);
  const side = list.filter((p) => Math.abs(p.lean) > 0.3)[0];
  if (side) {
    const [sx, sy] = tipOf(side);
    glint(c, sx, sy + side.tip * 0.5, 2.6, hue.core, 0.7);
  }
  // A soft halo of the crystals' light (inside the picture's room).
  glow(
    c,
    f.x + f.w / 2,
    f.y + f.h * 0.4,
    f.w * 0.5 + 10,
    f.h * 0.5 + 8,
    hue.glow,
    0.12,
  );
}

/** A block's ground shadow (into one blurred layer). */
function blockShadow(s: Ctx, f: Rect, index: number) {
  const bd = baseDepthOf(f),
    by = f.y + f.h;
  boxShadow(s, { x: f.x + 2, y: by - bd + 2, w: f.w - 4, h: bd - 2 }, 10);
  ellipse(s, f.x + f.w / 2 + 3, by - 1, f.w * 0.58, 6);
  s.fill();
  for (const p of clusterOf(f, index)) {
    const tot = p.h + p.tip;
    const up = Math.cos(p.lean) * tot;
    const tx = p.x + Math.sin(p.lean) * tot + SUN.x * up,
      ty = by - 2 + SUN.y * up;
    poly(s, [
      [p.x - p.w / 2, by - 3],
      [p.x + p.w / 2, by - 3],
      [tx + p.w * 0.12, ty],
      [tx - p.w * 0.12, ty],
    ]);
    s.fill();
  }
}

// ───────────────────────────── floor ─────────────────────────────

/** The worn paths' middle lines. */
const pathY = (x: number) =>
  450 + 22 * Math.sin(x / 170 + 0.6) + 8 * Math.sin(x / 61 + 2);
const pathX = (y: number) =>
  800 + 18 * Math.sin(y / 120 + 1.1) + 6 * Math.sin(y / 47);
/** Short trails from the corner start areas down to the main path. */
const TRAILS: [number, number, number, number][] = [
  [260, 250, 400, 440],
  [260, 650, 400, 462],
  [1340, 250, 1200, 440],
  [1340, 650, 1200, 462],
];
const segD = (x: number, y: number, s: [number, number, number, number]) => {
  const [ax, ay, bx, by] = s;
  const vx = bx - ax,
    vy = by - ay;
  const t = clamp01(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy));
  return Math.hypot(x - ax - vx * t, y - ay - vy * t);
};
/** The start areas' middles. */
const STARTS: readonly [number, number][] = [
  [250, 450],
  [1350, 450],
  [260, 250],
  [1340, 250],
  [260, 650],
  [1340, 650],
];
/** How worn the rock is (0..1): smoother and paler where the fighters walk. */
function worn(x: number, y: number) {
  const dh = Math.abs(y - pathY(x)) / (36 + 10 * Math.sin(x / 90));
  let w = smooth(1.3, 0.25, dh) * smooth(110, 240, x) * smooth(1490, 1360, x);
  const dv = Math.abs(x - pathX(y)) / 28;
  w = Math.max(w, smooth(1.3, 0.25, dv) * 0.8 * smooth(30, 120, y));
  // The middle, scuffed round.
  const dm = Math.hypot((x - 800) / 165, (y - 450) / 112);
  w = Math.max(w, smooth(1.1, 0.55, dm) * 0.85);
  // The start areas, scuffed too, and the trails from the corners.
  if (x < 470 || x > 1130) {
    for (const [sx, sy] of STARTS) {
      const d = Math.hypot((x - sx) / 92, (y - sy) / 70);
      if (d < 1.2) w = Math.max(w, smooth(1.2, 0.4, d) * 0.65);
    }
    for (const s of TRAILS) {
      const d = segD(x, y, s) / 20;
      if (d < 1.4) w = Math.max(w, smooth(1.4, 0.3, d) * 0.6);
    }
  }
  return w * (0.72 + 0.28 * valueNoise(x / 34, y / 22, 13));
}

function caveFloor(x: number, y: number): RGB {
  const n = fbm(x / 320, y / 220, 3, 2);
  const m = valueNoise(x / 58, y / 42, 5);
  const plate = valueNoise(x / 150, y / 104, 7);
  let t = 0.5 + (n - 0.5) * 0.8 + (m - 0.5) * 0.08 + (plate - 0.5) * 0.2;
  // Darker under the back wall.
  t -= smooth(140, 20, y) * 0.12;
  const wr = worn(x, y);
  t = lerp(t, 0.74, wr * 0.72);
  let col = ramp(FLOOR, t);
  // Mineral stains: teal in places, rusty amber in fewer.
  const st = valueNoise(x / 210, y / 160, 9);
  col = mix(col, hex("#4f7586"), clamp01((st - 0.62) * 3) * 0.3);
  const am = valueNoise(x / 130 + 7, y / 100, 11);
  col = mix(col, hex("#80685a"), clamp01((am - 0.72) * 4) * 0.25);
  return col;
}

/** A hash of integers to 0..1. */
function hash(a: number, b: number, s: number) {
  let h = (a * 374761393 + b * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * The bedrock's plates: a jittered grid of seeds (laid out on the ground,
 * then squashed by the camera), each plate the area nearest its seed. Each
 * plate gets its own tone; the seams between them are drawn as wandering
 * grooves, faint where the paths are worn.
 */
function plates(c: Ctx) {
  const P = 104;
  const seeds: [number, number][] = [];
  const cols = Math.ceil(W / P) + 2,
    rows = Math.ceil(H / K / P) + 2;
  for (let j = -1; j < rows - 1; j++)
    for (let i = -1; i < cols - 1; i++)
      seeds.push([
        (i + 0.15 + hash(i, j, 3) * 0.7) * P,
        (j + 0.15 + hash(i, j, 5) * 0.7) * P,
      ]);
  // Ground coordinates (unsquashed): y / K.
  const cellOf = (k: number) => {
    const [sx, sy] = seeds[k];
    let pts: [number, number][] = [
      [sx - P * 2, sy - P * 2],
      [sx + P * 2, sy - P * 2],
      [sx + P * 2, sy + P * 2],
      [sx - P * 2, sy + P * 2],
    ];
    const near: number[] = [];
    for (let m = 0; m < seeds.length; m++) {
      if (m === k) continue;
      const [ox, oy] = seeds[m];
      if (Math.abs(ox - sx) > P * 2.6 || Math.abs(oy - sy) > P * 2.6) continue;
      near.push(m);
      // Keep the side of the bisector nearer to k.
      const nx = ox - sx,
        ny = oy - sy;
      const d = (nx * (sx + ox)) / 2 + (ny * (sy + oy)) / 2;
      const side = (p: [number, number]) => p[0] * nx + p[1] * ny - d;
      const out: [number, number][] = [];
      for (let q = 0; q < pts.length; q++) {
        const a = pts[q],
          b = pts[(q + 1) % pts.length];
        const fa = side(a),
          fb = side(b);
        if (fa <= 0) out.push(a);
        if (fa * fb < 0) {
          const t = fa / (fa - fb);
          out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      }
      pts = out;
      if (pts.length < 3) break;
    }
    return { pts, near };
  };
  /** A seam's wander, from the world position (so both plates share it). */
  const wob = (x: number, y: number) => [
    x + (valueNoise(x / 19, y / 19, 87) - 0.5) * 7,
    y + (valueNoise(x / 19 + 4, y / 19, 89) - 0.5) * 5,
  ];
  const tones = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  const seams = [new Path2D(), new Path2D(), new Path2D()];
  const lips = [new Path2D(), new Path2D(), new Path2D()];
  seeds.forEach(([sx, sy], k) => {
    if (sx < -P || sx > W + P || sy * K < -P || sy * K > H + P) return;
    const { pts, near } = cellOf(k);
    const cell = pts.map(([x, y]) => [x, y * K] as [number, number]);
    if (cell.length < 3) return;
    const cx = sx,
      cy = sy * K;
    if (cx < -P || cx > W + P || cy < -P || cy > H + P) return;
    // The plate's tone.
    const tp = tones[Math.floor(hash(k, 1, 7) * 4)];
    const path: [number, number][] = [];
    for (let q = 0; q < cell.length; q++) {
      const a = cell[q],
        b = cell[(q + 1) % cell.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.ceil(len / 6));
      for (let s = 0; s < n; s++) {
        const t = s / n;
        path.push(
          wob(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) as [
            number,
            number,
          ],
        );
      }
      // Each seam once: from the plate whose neighbour across it has a higher index.
      const mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2 / K;
      let best = -1,
        bd = 1e9;
      for (const m of near) {
        const d = Math.hypot(mx - seeds[m][0], my - seeds[m][1]);
        if (d < bd) {
          bd = d;
          best = m;
        }
      }
      if (best < k || len < 2) continue;
      // Some seams have healed over.
      if (hash(k, best, 11) < 0.4) continue;
      const wr = worn((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      const lvl = wr > 0.5 ? 0 : wr > 0.2 ? 1 : 2;
      for (let s = 0; s <= n; s++) {
        const t = s / n;
        const [x, y] = wob(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
        if (s) {
          seams[lvl].lineTo(x, y);
          lips[lvl].lineTo(x + 0.4, y + 1.1);
        } else {
          seams[lvl].moveTo(x, y);
          lips[lvl].moveTo(x + 0.4, y + 1.1);
        }
      }
    }
    path.forEach(([x, y], q) => (q ? tp.lineTo(x, y) : tp.moveTo(x, y)));
    tp.closePath();
  });
  [
    "rgba(220,214,255,0.07)",
    "rgba(220,214,255,0.035)",
    "rgba(10,6,24,0.05)",
    "rgba(10,6,24,0.1)",
  ].forEach((f, k) => {
    c.fillStyle = f;
    c.fill(tones[k]);
  });
  c.lineCap = "round";
  c.lineJoin = "round";
  [0.07, 0.15, 0.26].forEach((a, k) => {
    c.strokeStyle = `rgba(190,182,230,${a * 0.75})`;
    c.lineWidth = 1;
    c.stroke(lips[k]);
    c.strokeStyle = `rgba(14,10,28,${a * 1.6})`;
    c.lineWidth = 1.5;
    c.stroke(seams[k]);
  });
}

/** Cracks wandering through the rock (dark, with a pale lower lip). */
function cracks(c: Ctx) {
  const r = rng(31);
  const dark = new Path2D(),
    lip = new Path2D();
  const walk = (
    x: number,
    y: number,
    a: number,
    len: number,
    depth: number,
  ) => {
    dark.moveTo(x, y);
    lip.moveTo(x + 0.6, y + 1);
    let l = 0;
    while (l < len) {
      const step = 4 + r() * 6;
      a += (r() - 0.5) * 0.9;
      x += Math.cos(a) * step;
      y += Math.sin(a) * step * K;
      dark.lineTo(x, y);
      lip.lineTo(x + 0.6, y + 1);
      l += step;
      if (depth < 2 && r() < 0.12) {
        walk(
          x,
          y,
          a + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.6),
          len * 0.4,
          depth + 1,
        );
        dark.moveTo(x, y);
        lip.moveTo(x + 0.6, y + 1);
      }
    }
  };
  for (let i = 0; i < 46; i++) {
    const x = 30 + r() * (W - 60),
      y = 40 + r() * (H - 70);
    walk(x, y, r() * Math.PI * 2, 30 + r() * 90, 0);
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  c.strokeStyle = "rgba(170,160,205,0.18)";
  c.lineWidth = 1;
  c.stroke(lip);
  c.strokeStyle = "rgba(18,14,30,0.55)";
  c.lineWidth = 1.2;
  c.stroke(dark);
}

/** Shallow puddles: dark mirrors catching the crystals' light. */
const PUDDLES: [number, number, number][] = [
  [118, 812, 34],
  [560, 812, 26],
  [1010, 120, 30],
  [1500, 96, 24],
  [1180, 812, 30],
  [360, 108, 22],
  [1490, 560, 20],
  [96, 330, 18],
];
function puddles(c: Ctx) {
  for (const [x, y, s] of PUDDLES) {
    const r = rng(x * 3 + y);
    const pts: [number, number][] = [];
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k =
        0.7 + valueNoise(Math.cos(a) * 2 + x, Math.sin(a) * 2, 17) * 0.5;
      pts.push([x + Math.cos(a) * s * k * 1.3, y + Math.sin(a) * s * K * k]);
    }
    // Damp rock round it.
    c.save();
    c.translate(x, y);
    c.scale(1.25, 1.35);
    c.translate(-x, -y);
    poly(c, pts);
    c.fillStyle = "rgba(20,16,36,0.16)";
    c.fill();
    c.restore();
    // Its far bank shades the water's top edge; the water mirrors the lit cave.
    poly(c, pts);
    const g = c.createLinearGradient(x, y - s * K, x, y + s * K);
    g.addColorStop(0, "#2a304a");
    g.addColorStop(0.35, "#3e4a6c");
    g.addColorStop(1, "#56688c");
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    glow(c, x - s * 0.3, y, s * 0.9, s * K * 0.6, TEAL.glow, 0.3);
    glow(
      c,
      x + s * 0.5,
      y + s * K * 0.3,
      s * 0.7,
      s * K * 0.5,
      VIOLET.glow,
      0.3,
    );
    // Pebbles under the water, and ripples.
    for (let k = 0; k < 5; k++) {
      ellipse(
        c,
        x + (r() - 0.5) * s * 1.8,
        y + (r() - 0.3) * s * K,
        1.5 + r() * 2,
        1 + r(),
      );
      c.fillStyle = "rgba(30,34,60,0.45)";
      c.fill();
    }
    c.strokeStyle = "rgba(210,236,255,0.3)";
    c.lineWidth = 0.7;
    c.beginPath();
    for (let k = 0; k < 3; k++) {
      const ry = y + (r() - 0.3) * s * K * 0.9;
      c.moveTo(x - s * (0.3 + r() * 0.4), ry);
      c.lineTo(x + s * (0.2 + r() * 0.4), ry);
    }
    c.stroke();
    // The far bank's shade on the water.
    const sh = c.createLinearGradient(0, y - s * K, 0, y - s * K * 0.4);
    sh.addColorStop(0, "rgba(10,8,22,0.45)");
    sh.addColorStop(1, "rgba(10,8,22,0)");
    c.fillStyle = sh;
    c.fillRect(x - s * 1.5, y - s * K * 1.2, s * 3, s * K * 0.8);
    c.restore();
    // The near rim, wet and bright.
    c.strokeStyle = "rgba(200,220,255,0.4)";
    c.lineWidth = 0.9;
    c.beginPath();
    pts
      .slice(1, 8)
      .forEach(([px, py], i) =>
        i ? c.lineTo(px, py - 0.4) : c.moveTo(px, py - 0.4),
      );
    c.stroke();
  }
}

/** Pebbles, crystal shards and glowing lichen; sparse in the middle so the fight reads. */
function floorDetails(c: Ctx, blocks: readonly Rect[]) {
  const r = rng(41);
  const calm = (x: number, y: number) =>
    clamp01((Math.hypot((x - 800) / 1.3, y - 450) - 110) / 380);
  const inBlock = (x: number, y: number, pad = 4) =>
    blocks.some(
      (f) =>
        x > f.x - pad &&
        x < f.x + f.w + pad &&
        y > f.y - pad &&
        y < f.y + f.h + pad,
    );
  const inPuddle = (x: number, y: number) =>
    PUDDLES.some(
      ([px, py, s]) => Math.hypot((x - px) / 1.4, (y - py) / K) < s + 4,
    );
  // Grit: many tiny stones.
  for (let i = 0; i < 1500; i++) {
    const x = 6 + r() * (W - 12),
      y = 30 + r() * (H - 36);
    const keep = r();
    if (keep > 0.3 + 0.7 * calm(x, y) || inBlock(x, y) || inPuddle(x, y))
      continue;
    const s = 0.7 + r() * 1.2;
    c.fillStyle = r() < 0.5 ? "rgba(178,170,206,0.55)" : "rgba(30,26,46,0.45)";
    c.fillRect(x, y, s, s * 0.75);
  }
  // Pebbles.
  for (let i = 0; i < 380; i++) {
    const x = 10 + r() * (W - 20),
      y = 34 + r() * (H - 44);
    const keep = r();
    const s = 1.6 + r() * 3.2;
    if (keep > 0.15 + 0.85 * calm(x, y) || inBlock(x, y, 6) || inPuddle(x, y))
      continue;
    if (worn(x, y) > 0.45 && r() < 0.8) continue;
    pebble(c, x, y, s, mix(FLOOR[3], FLOOR[1], r()), r);
  }
  // Crystal shards: fallen bits, mostly near the clusters and the walls.
  const shard = (x: number, y: number, s: number, hue: Hue) => {
    ellipse(c, x + 1, y + 1, s * 1.2, s * 0.6);
    c.fillStyle = "rgba(10,8,18,0.35)";
    c.fill();
    prism(
      c,
      {
        x,
        y,
        h: s * 1.2,
        tip: s * 0.8,
        w: s,
        lean: (r() - 0.5) * 2.4,
        shade: 0,
        seed: Math.floor(r() * 1e9),
      },
      hue,
      0,
      HAZE,
      0,
    );
  };
  blocks.forEach((f, i) => {
    const hue = hueOfBlock(i);
    for (let k = 0; k < 5; k++) {
      const a = r() * Math.PI * 2;
      const x = f.x + f.w / 2 + Math.cos(a) * (f.w * 0.5 + 6 + r() * 26),
        y = f.y + f.h * 0.75 + Math.sin(a) * (f.h * 0.3 + 6 + r() * 16);
      const s = 2.2 + r() * 2.2;
      if (inBlock(x, y, 3)) continue;
      shard(x, y, s, hue);
    }
  });
  for (let i = 0; i < 70; i++) {
    const x = 20 + r() * (W - 40),
      y = 36 + r() * (H - 56);
    const edge = Math.min(x, W - x, y * 2, H - y) < 120;
    const keep = r(),
      s = 2 + r() * 2.4,
      k = r();
    if ((!edge && keep > 0.25) || inBlock(x, y, 6) || inPuddle(x, y)) continue;
    if (calm(x, y) < 0.3) continue;
    shard(x, y, s, k < 0.15 ? AMBER : HUES[[0, 1, 3, 0, 1][Math.floor(k * 5)]]);
  }
  // Crystal veins in the rock: thin glowing seams, away from the middle.
  for (let i = 0; i < 40; i++) {
    const x = 30 + r() * (W - 60),
      y = 50 + r() * (H - 90),
      a0 = r() * Math.PI * 2,
      len = 40 + r() * 70,
      k = r(),
      seed = Math.floor(r() * 1e9);
    if (calm(x, y) < 0.7 || inBlock(x, y, 30) || inPuddle(x, y)) continue;
    const rr = rng(seed);
    const pts: [number, number][] = [[x, y]];
    let px = x,
      py = y,
      a = a0;
    for (let l = 0; l < len; l += 5) {
      a += (rr() - 0.5) * 0.8;
      px += Math.cos(a) * 5;
      py += Math.sin(a) * 5 * K;
      pts.push([px, py]);
    }
    if (pts.some(([qx, qy]) => inBlock(qx, qy, 8))) continue;
    vein(c, pts, k < 0.55 ? VIOLET : k < 0.9 ? TEAL : AMBER, 0.7);
  }
  // Glowing lichen, teal and a little amber, in the rock's dips near the edges.
  for (let i = 0; i < 46; i++) {
    const x = 16 + r() * (W - 32),
      y = 40 + r() * (H - 60);
    const s = 3 + r() * 5,
      warm = r() < 0.3,
      n = 8 + Math.floor(r() * 8);
    if (calm(x, y) < 0.55 || inBlock(x, y, 10) || inPuddle(x, y)) continue;
    if (worn(x, y) > 0.3) continue;
    lichen(c, r, x, y, s, warm ? AMBER.glow : TEAL.glow, n);
  }
}

/** The coloured light each crystal pours on the floor, and the wall's light along the back. */
function floorLight(c: Ctx, blocks: readonly Rect[]) {
  blocks.forEach((f, i) => {
    const hue = hueOfBlock(i);
    const cx = f.x + f.w / 2,
      cy = f.y + f.h - baseDepthOf(f) * 0.4;
    glow(c, cx, cy, f.w * 2.6, f.w * 2.6 * K, hue.glow, 0.16);
    glow(c, cx, cy + 2, f.w * 1.2, f.w * 1.2 * K, hue.glow, 0.24);
  });
  // The ledge's crystal formations, behind the back wall.
  for (const F of FORMATIONS) {
    if (F.x < -150 || F.x > W + 150) continue;
    glow(c, F.x, WALL_FOOT + 6, 150 * F.s, 70 * F.s, HUES[F.hue].glow, 0.2);
  }
  // Lanterns' warm light.
  for (const L of LANTERNS)
    if (L.x > -60 && L.x < W + 60)
      glow(c, L.x, WALL_FOOT + 10, 110, 50, WARM, 0.16);
  // Light falling from far up, soft over the middle.
  c.save();
  c.globalCompositeOperation = "soft-light";
  const g = c.createRadialGradient(780, 380, 40, 800, 450, 760);
  g.addColorStop(0, "rgba(200,190,255,0.5)");
  g.addColorStop(1, "rgba(200,190,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
}

/** The shelf's edges where it drops to the lake: a darker lip, chipped stones. */
function floorEdges(c: Ctx) {
  const r = rng(61);
  for (const [x0, y0, w, h] of [
    [0, 0, 14, H],
    [W - 14, 0, 14, H],
    [0, H - 12, W, 12],
  ] as const) {
    const g =
      w < h
        ? c.createLinearGradient(x0 ? x0 : x0 + w, 0, x0 ? x0 + w : x0, 0)
        : c.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, "rgba(14,10,26,0)");
    g.addColorStop(1, "rgba(14,10,26,0.4)");
    c.fillStyle = g;
    c.fillRect(x0, y0, w, h);
  }
  // Chips along the lip, lit on their tops.
  // (in loose clusters, gaps between)
  const chips = (x: number, y: number, dx: number, dy: number) => {
    const n = 1 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++)
      pebble(
        c,
        x + dx * (r() * 10) + (r() - 0.5) * 6 * Math.abs(dy),
        y + dy * (r() * 8) + (r() - 0.5) * 6 * Math.abs(dx),
        1.2 + r() * 2.8,
        mix(ROCK[4], FLOOR[2], r()),
        r,
      );
  };
  for (let y = 36 + r() * 30; y < H - 8; y += 18 + r() * 60) {
    chips(3, y, 1, 0);
    chips(W - 3, y + 20, -1, 0);
  }
  for (let x = 10 + r() * 30; x < W - 8; x += 18 + r() * 60)
    chips(x, H - 3, 0, -1);
  // The edge itself catches a thin line of light.
  c.fillStyle = "rgba(200,190,240,0.3)";
  c.fillRect(0.5, 24, 1, H - 24);
  c.fillRect(W - 1.5, 24, 1, H - 24);
  c.fillRect(0, H - 1.5, W, 1);
}

/**
 * Grain: fine light and dark over the floor, painted once into a tile (at
 * the bake's own scale) and laid over the whole floor as a pattern.
 */
function grain(c: Ctx) {
  // The tile's size is a whole number of the noise's cells at both scales, so it wraps.
  const T = 198;
  const t = c.getTransform();
  const k = Math.hypot(t.a, t.b) || 1;
  const cv = document.createElement("canvas");
  cv.width = cv.height = Math.ceil(T * k);
  const g = cv.getContext("2d")!;
  g.scale(cv.width / T, cv.height / T);
  texture(g, 0, 0, T, T, 2, (x, y) => {
    const a =
      (wrapNoise(x / 2.2, y / 2.2, 90, 21) - 0.5) * 0.24 +
      (wrapNoise(x / 9, y / 6, 22, 23, 33) - 0.5) * 0.16;
    return a > 0
      ? [196, 188, 226, Math.min(255, a * 300)]
      : [16, 12, 30, Math.min(255, -a * 360)];
  });
  const pat = c.createPattern(cv, "repeat")!;
  pat.setTransform(new DOMMatrix([T / cv.width, 0, 0, T / cv.height, 0, 0]));
  c.fillStyle = pat;
  c.fillRect(0, 0, W, H);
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

function floor(c: Ctx, layout: CourtLayout) {
  const blocks = layout.obstacles;
  texture(c, 0, 0, W, H, 8, caveFloor);
  grain(c);
  plates(c);
  cracks(c);
  puddles(c);
  floorDetails(c, blocks);
  floorLight(c, blocks);
  shadowLayer(
    c,
    (s) => {
      blocks.forEach((f, i) => blockShadow(s, f, i));
      // The back ledge.
      s.fillRect(0, 0, W, WALL_FOOT + SUN.y * 70 + 4);
    },
    0.42,
    undefined,
    "10,6,22",
  );
  // Contact shade right where each block's rock meets the floor.
  for (const f of blocks) {
    blob(c, f.x + f.w / 2, f.y + f.h - 1, f.w * 0.62, 5, [10, 6, 22], 0.5);
    blob(c, f.x + f.w / 2 + 4, f.y + f.h + 1, f.w * 0.7, 9, [10, 6, 22], 0.25);
  }
  floorEdges(c);
  grade(c, 0, 0, W, H, [190, 170, 255], [40, 90, 110], 0.22);
  vignette(c, 0, 0, W, H, W / 2, H / 2, 480, 1000, [10, 6, 22], 0.36);
  // The back ledge's face, after the grade so it meets the stands exactly.
  wallFace(c, 0, W, 0, WALL_FOOT + 6, true);
  contact(c, 0, WALL_FOOT - 3, W, 20, 0.34, "10,6,22");
  footRubble(c);
}

// ───────────────────────────── round the court ─────────────────────────────
// All painted in world coordinates (each strip translates its canvas), so
// stands, beyond, apron and surround are one picture.

const STANDS_H = 96,
  BEYOND_H = 192,
  APRON_H = 96;
/** The top of the world painted (the beyond's top edge). */
const TOP = -STANDS_H - BEYOND_H;
/** The back ledge: its face from the lip down to the foot, its top back to the lake. */
const lipY = (x: number) =>
  -46 + 3 * Math.sin(x / 97 + 0.4) + (valueNoise(x / 23, 2, 73) - 0.5) * 5;
const footY = (x: number) =>
  WALL_FOOT -
  3 +
  (valueNoise(x / 26, 3, 75) - 0.5) * 5 +
  (smooth(-6, -40, x) + smooth(W + 6, W + 40, x)) * 9;
const ledgeBack = (x: number) =>
  -114 + 4 * Math.sin(x / 130 + 2) + (valueNoise(x / 30, 4, 77) - 0.5) * 6;
/** Where the far cave wall meets the underground lake. */
const farShore = (x: number) =>
  -172 + 6 * Math.sin(x / 210 + 1) + (valueNoise(x / 40, 5, 79) - 0.5) * 8;
/** The backdrop's texture cells are multiplied by this (coarser in the half-density surround). */
let cell = 1;
/** Far out in the surround (dark, half density): only the big shapes. */
let sparse = false;

type Formation = { x: number; y: number; s: number; hue: number };
/** Big crystal formations standing on the back ledge (hue: index into HUES). */
const FORMATIONS: Formation[] = [
  { x: -700, y: -82, s: 0.9, hue: 1 },
  { x: -430, y: -94, s: 1.15, hue: 0 },
  { x: -160, y: -70, s: 0.7, hue: 2 },
  { x: 140, y: -84, s: 1.2, hue: 1 },
  { x: 470, y: -100, s: 0.66, hue: 4 },
  { x: 800, y: -102, s: 1.0, hue: 0 },
  { x: 1120, y: -96, s: 0.7, hue: 1 },
  { x: 1460, y: -80, s: 1.25, hue: 0 },
  { x: 1760, y: -72, s: 0.75, hue: 2 },
  { x: 2050, y: -92, s: 1.1, hue: 1 },
  { x: 2320, y: -80, s: 0.9, hue: 3 },
];
const formationCache = new Map<Formation, Prism[]>();
function formationPrisms(F: Formation): Prism[] {
  const cached = formationCache.get(F);
  if (cached) return cached;
  const r = rng(Math.floor(F.x * 13) + 50000);
  const s = F.s;
  const list: Prism[] = [];
  const add = (
    x: number,
    y: number,
    total: number,
    w: number,
    lean: number,
    shade: number,
  ) => {
    const tip = w * (0.75 + r() * 0.4);
    list.push({
      x,
      y,
      h: Math.max(4, total - tip),
      tip,
      w,
      lean,
      shade,
      seed: Math.floor(r() * 1e9),
    });
  };
  add(F.x, F.y - 4 * s, 150 * s, 34 * s, (r() - 0.5) * 0.12, 0);
  const n = 6 + Math.round(s * 4);
  for (let k = 0; k < n; k++) {
    const side = k % 2 ? 1 : -1;
    const d = (10 + r() * 42) * s * side;
    const back = r() < 0.4;
    const y = F.y + (back ? -8 - r() * 8 : r() * 9) * s;
    const near = 1 - Math.abs(d) / (60 * s);
    add(
      F.x + d,
      y,
      (30 + r() * 90) * s * (0.45 + near * 0.6) * (back ? 1.05 : 0.85),
      (10 + r() * 18) * s,
      side * (0.12 + r() * 0.45),
      back ? 0.45 : 0,
    );
  }
  list.sort((a, b) => a.y - b.y);
  formationCache.set(F, list);
  return list;
}

type Lantern = { x: number; y: number };
const LANTERNS: Lantern[] = [
  { x: -560, y: -60 },
  { x: 320, y: -58 },
  { x: 1290, y: -60 },
  { x: 1960, y: -58 },
];
type Grotto = { x: number; y: number; rx: number; ry: number; hue: number };
const GROTTOS: Grotto[] = [
  { x: -620, y: -205, rx: 46, ry: 36, hue: 0 },
  { x: -250, y: -214, rx: 34, ry: 30, hue: 1 },
  { x: 250, y: -208, rx: 52, ry: 40, hue: 0 },
  { x: 640, y: -220, rx: 30, ry: 26, hue: 1 },
  { x: 1000, y: -206, rx: 44, ry: 36, hue: 4 },
  { x: 1370, y: -216, rx: 38, ry: 32, hue: 1 },
  { x: 1780, y: -206, rx: 50, ry: 38, hue: 0 },
  { x: 2180, y: -214, rx: 36, ry: 30, hue: 1 },
];

/** The far cave: its wall with glowing grottos, and the lake at its foot. */
function farColor(x: number, y: number): RGB {
  const shore = farShore(x);
  if (y < shore) {
    const v = clamp01((y - TOP) / (shore - TOP));
    let col = mix(hex("#0b0916"), hex("#2b2445"), Math.pow(v, 1.2));
    const n = fbm(x / 46, y / 130, 201, 2);
    const ridge = valueNoise(x / 14, y / 70, 203);
    col = mix(col, hex("#43396a"), clamp01((n - 0.45) * 1.6) * 0.45 * v);
    col = mix(col, hex("#0a0814"), clamp01((0.35 - ridge) * 3) * 0.4);
    for (const g of GROTTOS) {
      const ux = (x - g.x) / (g.rx * 2.4);
      if (ux * ux >= 1) continue;
      const d = Math.hypot(ux, (y - g.y) / (g.ry * 2.2));
      if (d < 1) col = mix(col, HUES[g.hue].glow, (1 - d) * (1 - d) * 0.32);
    }
    return col;
  }
  const v = clamp01((y - shore) / 60);
  const streak = valueNoise(x / 70, y / 2.4, 211);
  let col = mix(hex("#1a2540"), hex("#0d1526"), v);
  col = mix(col, hex("#5a7aa8"), clamp01((streak - 0.66) * 3) * 0.25);
  // The grottos' light, reflected and broken by ripples.
  for (const g of GROTTOS) {
    const dx = Math.abs(x - g.x) / (g.rx * 1.2);
    if (dx < 1) {
      const fall = clamp01(1 - (y - shore) / 70);
      const rip = 0.55 + 0.45 * valueNoise(x / 6, y / 1.6, 213);
      col = mix(col, HUES[g.hue].glow, (1 - dx) * fall * rip * 0.4);
    }
  }
  return col;
}

/** A grotto in the far wall: a dark rim round a glowing hollow, crystals inside. */
function grotto(c: Ctx, g: Grotto) {
  const hue = HUES[g.hue];
  const r = rng(Math.floor(g.x) + 3000);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 18; i++) {
    const a = Math.PI + (i / 18) * Math.PI;
    const k = 0.85 + r() * 0.25;
    pts.push([
      g.x + Math.cos(a) * g.rx * k,
      g.y + g.ry * 0.5 + Math.sin(a) * g.ry * 1.3 * k,
    ]);
  }
  pts.push(
    [g.x + g.rx * 0.9, g.y + g.ry * 0.7],
    [g.x - g.rx * 0.9, g.y + g.ry * 0.7],
  );
  poly(c, pts);
  const fill = c.createRadialGradient(
    g.x,
    g.y + g.ry * 0.3,
    2,
    g.x,
    g.y,
    g.rx * 1.1,
  );
  fill.addColorStop(0, css(mix(hue.core, hue.light, 0.4), 0.95));
  fill.addColorStop(0.45, css(mix(hue.mid, HAZE, 0.3), 0.9));
  fill.addColorStop(1, css(mix(hue.deep, hex("#120e22"), 0.5), 0.95));
  c.fillStyle = fill;
  c.fill();
  c.save();
  c.clip();
  // Crystals inside, against the glow.
  for (let k = 0; k < 7; k++) {
    const x = g.x + (r() - 0.5) * g.rx * 1.5;
    const w = 4 + r() * 7;
    prism(
      c,
      {
        x,
        y: g.y + g.ry * 0.75,
        h: 8 + r() * g.ry * 0.9,
        tip: w * 0.8,
        w,
        lean: ((x - g.x) / g.rx) * 0.5,
        shade: 0.3,
        seed: Math.floor(r() * 1e9),
      },
      hue,
      0.35,
      mix(hue.deep, HAZE, 0.5),
      0,
    );
  }
  c.restore();
  // The rim of rock round its mouth.
  c.strokeStyle = "rgba(10,8,20,0.8)";
  c.lineWidth = 4;
  c.beginPath();
  pts
    .slice(0, 19)
    .forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  c.strokeStyle = css(hue.light, 0.35);
  c.lineWidth = 1;
  c.stroke();
  glow(c, g.x, g.y + g.ry * 0.2, g.rx * 1.8, g.ry * 1.6, hue.glow, 0.22);
}

/** A cone of rock hanging down (or standing up, `up`). */
function cone(
  c: Ctx,
  x: number,
  y: number,
  len: number,
  w: number,
  col: RGB,
  rim: string,
  up: boolean,
  r: () => number,
) {
  const d = up ? -1 : 1;
  const bend = (r() - 0.5) * w * 0.4;
  c.beginPath();
  c.moveTo(x - w / 2, y);
  c.quadraticCurveTo(
    x - w * 0.25 + bend,
    y + d * len * 0.55,
    x + bend,
    y + d * len,
  );
  c.quadraticCurveTo(x + w * 0.25 + bend, y + d * len * 0.55, x + w / 2, y);
  c.closePath();
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, css(mix(col, [150, 140, 200], 0.25)));
  g.addColorStop(0.4, css(col));
  g.addColorStop(1, css(mix(col, [4, 2, 10], 0.5)));
  c.fillStyle = g;
  c.fill();
  // Rings where it grew, and its lit left edge.
  c.strokeStyle = "rgba(10,8,18,0.35)";
  c.lineWidth = 0.7;
  c.beginPath();
  for (let k = 1; k < 4; k++) {
    const t = k / 4,
      yy = y + d * len * t * 0.8,
      hw = (w / 2) * (1 - t * 0.85);
    c.moveTo(x - hw + bend * t, yy);
    c.quadraticCurveTo(x + bend * t, yy + d * 1.5, x + hw + bend * t, yy);
  }
  c.stroke();
  c.strokeStyle = rim;
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x - w / 2 + 1, y);
  c.quadraticCurveTo(
    x - w * 0.25 + bend + 1,
    y + d * len * 0.55,
    x + bend,
    y + d * len,
  );
  c.stroke();
}

function farCave(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  const top = Math.max(ya, TOP - 4),
    bot = Math.min(yb, -96);
  if (bot <= top) return;
  c.save();
  c.beginPath();
  c.rect(x0, top, x1 - x0, bot - top);
  c.clip();
  texture(c, x0, top, x1 - x0, bot - top, 2 * cell, farColor);
  for (const g of GROTTOS)
    if (g.x + g.rx * 3 > x0 && g.x - g.rx * 3 < x1) grotto(c, g);
  // Far spires along the shore: hazy, glowing.
  const r = rng(221);
  for (let i = 0; i < (sparse ? 0 : 64); i++) {
    const x = -820 + r() * 3240,
      k = r(),
      tall = 14 + r() * 50,
      w = 5 + r() * 9,
      lean = (r() - 0.5) * 0.5,
      seed = Math.floor(r() * 1e9);
    if (x < x0 - 60 || x > x1 + 60) continue;
    const hue = HUES[k < 0.5 ? 0 : k < 0.85 ? 1 : 3];
    const y = farShore(x) + 2;
    glow(c, x, y - tall * 0.5, w * 2.4, tall * 0.7, hue.glow, 0.1);
    prism(
      c,
      { x, y, h: tall - w * 0.8, tip: w * 0.8, w, lean, shade: 0.2, seed },
      hue,
      0.42,
      HAZE,
      0,
    );
  }
  // Stalagmites on the far shore.
  const r2 = rng(231);
  for (let i = 0; i < (sparse ? 0 : 46); i++) {
    const x = -820 + r2() * 3240,
      len = 10 + r2() * 34,
      w = 7 + r2() * 12,
      seed = Math.floor(r2() * 1e9);
    if (x < x0 - 40 || x > x1 + 40) continue;
    cone(
      c,
      x,
      farShore(x) + 3,
      len,
      w,
      hex("#2a2442"),
      "rgba(160,140,230,0.25)",
      true,
      rng(seed),
    );
  }
  // The shore's edge, and mist on the lake.
  c.strokeStyle = "rgba(150,170,230,0.25)";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = x0; x <= x1; x += 4)
    x === x0 ? c.moveTo(x, farShore(x) + 3) : c.lineTo(x, farShore(x) + 3);
  c.stroke();
  c.save();
  c.globalCompositeOperation = "screen";
  for (const [y, h, a] of [
    [-176, 34, 0.32],
    [-130, 30, 0.18],
  ] as const) {
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, "rgba(120,110,190,0)");
    g.addColorStop(0.5, `rgba(120,110,190,${a})`);
    g.addColorStop(1, "rgba(120,110,190,0)");
    c.fillStyle = g;
    c.fillRect(x0, y - h / 2, x1 - x0, h);
  }
  c.restore();
  // Stalactites hanging from the dark: far and hazy, then near and dark.
  const r3 = rng(241);
  for (const [n, far] of [
    [70, 1],
    [44, 0],
  ] as const) {
    for (let i = 0; i < (sparse && far ? 0 : n); i++) {
      const x = -820 + r3() * 3240,
        len = far ? 12 + r3() * 34 : 22 + r3() * 64,
        w = far ? 6 + r3() * 10 : 12 + r3() * 22,
        y = TOP - 4 - r3() * 6,
        drip = r3() < 0.4,
        seed = Math.floor(r3() * 1e9);
      if (x < x0 - 30 || x > x1 + 30) continue;
      cone(
        c,
        x,
        y,
        len,
        w,
        far ? hex("#211c34") : hex("#100d1c"),
        far ? "rgba(140,120,210,0.18)" : "rgba(170,150,240,0.3)",
        false,
        rng(seed),
      );
      if (!far && drip) {
        ellipse(c, x, y + len + 3, 1.2, 1.6);
        c.fillStyle = "rgba(170,240,240,0.7)";
        c.fill();
        glow(c, x, y + len + 3, 5, 5, TEAL.glow, 0.4);
      }
    }
  }
  // The ceiling's dark.
  const g = c.createLinearGradient(0, TOP, 0, TOP + 70);
  g.addColorStop(0, "rgba(4,2,10,0.65)");
  g.addColorStop(1, "rgba(4,2,10,0)");
  c.fillStyle = g;
  c.fillRect(x0, TOP - 4, x1 - x0, 74);
  c.restore();
}

/** The ledge's top: stone, boulders, small crystals, lichen, lanterns, the big formations. */
function ledgeTop(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  const top = Math.max(ya, -126),
    bot = Math.min(yb, -38);
  if (bot <= top) return;
  c.save();
  // Only above the lip (the face is painted on its own, in the floor too).
  c.beginPath();
  c.moveTo(x0 - 4, ya - 10);
  c.lineTo(x1 + 4, ya - 10);
  for (let x = x1 + 4; x >= x0 - 6; x -= 3) c.lineTo(x, lipY(x) + 0.5);
  c.closePath();
  c.clip();
  texture(c, x0, top, x1 - x0, bot - top, 1.5 * cell, (x, y) => {
    const back = ledgeBack(x);
    if (y < back) return [0, 0, 0, 0];
    const lip = lipY(x);
    const v = (y - back) / (lip - back);
    const n = fbm(x / 60, y / 26, 251, 2);
    const grit = valueNoise(x / 2.4, y / 2, 253);
    const crev = Math.abs(valueNoise(x / 34, y / 12, 255) - 0.5);
    const patch = valueNoise(x / 140, y / 40, 257);
    let t = 0.52 + (n - 0.5) * 0.6 + (grit - 0.5) * 0.25 + (patch - 0.5) * 0.3;
    if (crev < 0.04) t -= (0.04 - crev) * 6;
    // The back edge drops away: lit rim, then dark.
    t +=
      smooth(back + 3, back, y) * 0.25 - smooth(back + 10, back + 2, y) * 0.1;
    t += smooth(lip - 8, lip, y) * 0.18;
    t -= (1 - v) * 0.06;
    return ramp(ROCK, 0.3 + t * 0.55);
  });
  // The back rim.
  c.strokeStyle = "rgba(170,160,230,0.4)";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = x0; x <= x1; x += 4)
    x === x0 ? c.moveTo(x, ledgeBack(x) + 1) : c.lineTo(x, ledgeBack(x) + 1);
  c.stroke();
  // The formations' light on the ledge.
  for (const F of FORMATIONS) {
    if (F.x + 220 < x0 || F.x - 220 > x1) continue;
    glow(c, F.x, F.y + 6, 150 * F.s, 30 * F.s, HUES[F.hue].glow, 0.32);
  }
  for (const L of LANTERNS)
    if (L.x + 120 > x0 && L.x - 120 < x1)
      glow(c, L.x, L.y + 4, 90, 22, WARM, 0.3);
  // Boulders, small crystal sprigs and lichen.
  const r = rng(261);
  const items: { y: number; draw: () => void }[] = [];
  for (
    let x = -820 + r() * 40;
    x < (sparse ? -820 : 2420);
    x += 34 + r() * 70
  ) {
    const kind = r(),
      dy = r(),
      s = r(),
      seed = Math.floor(r() * 1e9);
    if (x < x0 - 60 || x > x1 + 60) continue;
    const back = ledgeBack(x),
      lip = lipY(x);
    const y = back + 10 + dy * (lip - back - 16);
    if (
      FORMATIONS.some(
        (F) => Math.abs(F.x - x) < 70 * F.s && Math.abs(F.y - y) < 18,
      )
    )
      continue;
    if (LANTERNS.some((L) => Math.abs(L.x - x) < 26)) continue;
    const rr = rng(seed);
    if (kind < 0.45) {
      items.push({ y, draw: () => boulder(c, x, y, 6 + s * 12, rr) });
    } else if (kind < 0.8) {
      const k = rr();
      const hue = HUES[k < 0.45 ? 0 : k < 0.75 ? 1 : k < 0.9 ? 3 : 2];
      items.push({ y, draw: () => sprig(c, x, y, 7 + s * 12, hue, rr) });
    } else {
      items.push({
        y,
        draw: () =>
          lichen(c, rr, x, y, 4 + s * 5, s < 0.4 ? AMBER.glow : TEAL.glow, 10),
      });
    }
  }
  for (const F of FORMATIONS)
    if (F.x + 120 > x0 && F.x - 120 < x1)
      items.push({ y: F.y, draw: () => formation(c, F) });
  for (const L of LANTERNS)
    if (L.x + 40 > x0 && L.x - 40 < x1)
      items.push({ y: L.y, draw: () => lantern(c, L) });
  items.sort((a, b) => a.y - b.y).forEach((it) => it.draw());
  c.restore();
}

function boulder(c: Ctx, x: number, y: number, s: number, r: () => number) {
  ellipse(c, x + s * 0.4, y + 1, s * 1.1, s * 0.35);
  c.fillStyle = "rgba(6,4,12,0.5)";
  c.fill();
  const pts: [number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    const k = 0.8 + r() * 0.3;
    pts.push([x + Math.cos(a) * s * k, y + Math.sin(a) * s * 0.75 * k]);
  }
  poly(c, pts);
  const g = c.createLinearGradient(x - s, y - s, x + s * 0.6, y + 1);
  g.addColorStop(0, css(ROCK[5]));
  g.addColorStop(0.5, css(ROCK[3]));
  g.addColorStop(1, css(ROCK[1]));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(200,190,245,0.3)";
  c.lineWidth = 0.8;
  c.beginPath();
  pts
    .slice(1, 5)
    .forEach(([px, py], i) =>
      i ? c.lineTo(px, py + 0.6) : c.moveTo(px + 0.5, py + 0.6),
    );
  c.stroke();
}

/** A few small crystals growing together. */
function sprig(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  hue: Hue,
  r: () => number,
) {
  const n = 2 + Math.floor(r() * 3);
  glow(c, x, y - s * 0.4, s * 1.2, s * 0.9, hue.glow, 0.25);
  const list: Prism[] = [];
  for (let k = 0; k < n; k++) {
    const w = s * (0.25 + r() * 0.2);
    const tall = s * (0.6 + r() * 0.8) * (k === 0 ? 1.3 : 1);
    list.push({
      x: x + (r() - 0.5) * s * 0.8,
      y: y + (r() - 0.5) * 2,
      h: tall - w * 0.8,
      tip: w * 0.8,
      w,
      lean: (r() - 0.5) * 1.1,
      shade: 0,
      seed: Math.floor(r() * 1e9),
    });
  }
  list.sort((a, b) => a.y - b.y);
  for (const p of list) prism(c, p, hue, 0, HAZE, s > 12 ? 1 : 0);
  pebble(c, x - s * 0.3, y + 1, s * 0.18, ROCK[3], r);
  pebble(c, x + s * 0.35, y + 1.5, s * 0.14, ROCK[3], r);
}

function formation(c: Ctx, F: Formation) {
  const hue = HUES[F.hue];
  const s = F.s;
  const r = rng(Math.floor(F.x * 7) + 9000);
  // A halo of light behind it (ending above the lip).
  glow(c, F.x, F.y - 80 * s, 80 * s, 80 * s, hue.glow, 0.28);
  ellipse(c, F.x + 14 * s, F.y + 6 * s, 58 * s, 9 * s);
  c.fillStyle = "rgba(6,4,12,0.5)";
  c.fill();
  const list = formationPrisms(F);
  for (const p of list) prism(c, p, hue, 0, HAZE, 1);
  // The rock mound in front of their feet.
  const pts: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = F.x - 52 * s + t * 104 * s;
    pts.push([x, F.y + 10 * s - Math.sin(t * Math.PI) * (8 + r() * 5) * s]);
  }
  pts.push([F.x + 52 * s, F.y + 12 * s], [F.x - 52 * s, F.y + 12 * s]);
  poly(c, pts);
  const g = c.createLinearGradient(0, F.y - 4 * s, 0, F.y + 12 * s);
  g.addColorStop(0, css(ROCK[4]));
  g.addColorStop(1, css(ROCK[2]));
  c.fillStyle = g;
  c.fill();
  glow(c, F.x, F.y + 2 * s, 46 * s, 8 * s, hue.glow, 0.35);
  for (let k = 0; k < 8; k++)
    pebble(
      c,
      F.x + (r() - 0.5) * 100 * s,
      F.y + (6 + r() * 6) * s,
      (1.5 + r() * 3) * s,
      ROCK[3],
      r,
    );
  // Small crystals at its feet.
  for (let k = 0; k < 4; k++) {
    const x = F.x + (r() - 0.5) * 80 * s,
      w = (4 + r() * 5) * s;
    prism(
      c,
      {
        x,
        y: F.y + (7 + r() * 4) * s,
        h: (6 + r() * 14) * s,
        tip: w * 0.8,
        w,
        lean: ((x - F.x) / (40 * s)) * 0.6,
        shade: 0,
        seed: Math.floor(r() * 1e9),
      },
      hue,
      0,
      HAZE,
      0,
    );
  }
  // Glints on the tallest points.
  for (const p of list.slice(-4)) {
    const [tx, ty] = tipOf(p);
    if (r() < 0.6) glint(c, tx, ty + p.tip * 0.4, 3 + 3 * s, hue.core, 0.75);
  }
}

/** A miner's lantern on a post: warm light among the cool crystals. */
function lantern(c: Ctx, L: Lantern) {
  const { x, y } = L;
  ellipse(c, x + 6, y + 1, 10, 2.6);
  c.fillStyle = "rgba(6,4,12,0.5)";
  c.fill();
  // The post and its arm.
  c.fillStyle = "#3a2a1e";
  c.fillRect(x - 1.6, y - 40, 3.2, 40);
  c.fillStyle = "rgba(200,150,100,0.35)";
  c.fillRect(x - 1.6, y - 40, 1, 40);
  c.strokeStyle = "#2c2018";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x, y - 38);
  c.lineTo(x + 11, y - 38);
  c.stroke();
  // The lantern.
  const lx = x + 10,
    ly = y - 30;
  glow(c, lx, ly, 46, 40, WARM, 0.35);
  c.strokeStyle = "#2a1e16";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(lx, y - 38);
  c.lineTo(lx, ly - 6);
  c.stroke();
  c.fillStyle = "#4a3422";
  c.fillRect(lx - 4, ly - 6.5, 8, 2);
  c.fillRect(lx - 4, ly + 4.5, 8, 2);
  const g = c.createRadialGradient(lx, ly, 0.5, lx, ly, 5);
  g.addColorStop(0, "#fff6d8");
  g.addColorStop(0.5, "#ffc66a");
  g.addColorStop(1, "#d07a2a");
  c.fillStyle = g;
  c.fillRect(lx - 3.5, ly - 4.5, 7, 9);
  c.fillStyle = "#3a2a1c";
  c.fillRect(lx - 3.8, ly - 4.5, 1, 9);
  c.fillRect(lx + 2.8, ly - 4.5, 1, 9);
  c.fillRect(lx - 0.5, ly - 4.5, 1, 9);
  glow(c, lx, ly, 14, 12, [255, 210, 140], 0.6);
}

/** The ledge's rock face from its lip down to its foot (on the floor too, so the two meet exactly). */
function wallFace(
  c: Ctx,
  x0: number,
  x1: number,
  ya: number,
  yb: number,
  onFloor = false,
) {
  const top = Math.max(ya, -56),
    bot = Math.min(yb, WALL_FOOT + 26);
  if (bot <= top) return;
  c.save();
  // Only between the lip and the foot.
  c.beginPath();
  for (let x = x0 - 6; x <= x1 + 6; x += 3)
    x === x0 - 6 ? c.moveTo(x, lipY(x) - 0.5) : c.lineTo(x, lipY(x) - 0.5);
  for (let x = x1 + 6; x >= x0 - 6; x -= 3) c.lineTo(x, footY(x) + 0.5);
  c.closePath();
  c.clip();
  texture(
    c,
    x0,
    top,
    x1 - x0,
    bot - top,
    onFloor ? 1.5 : 1.5 * cell,
    (x, y) => {
      const lip = lipY(x),
        foot = footY(x);
      const v = clamp01((y - lip) / (foot - lip));
      const strata = valueNoise(x / 150, y / 5, 61);
      const frac = valueNoise(x / 9 + y / 26, y / 40, 63);
      const grit = valueNoise(x / 2.2, y / 2, 65);
      const lump = fbm(x / 36, y / 14, 67, 2);
      let t =
        0.6 -
        v * 0.32 +
        (strata - 0.5) * 0.22 +
        (grit - 0.5) * 0.2 +
        (lump - 0.5) * 0.3;
      if (frac < 0.12) t -= (0.12 - frac) * 2;
      if (v < 0.1) t += (0.1 - v) * 2.4;
      if (v > 0.85) t -= (v - 0.85) * 1.2;
      // Violet light from above on its upper part.
      return mix(ramp(ROCK, t), hex("#6a5aa0"), (1 - v) * 0.14);
    },
  );
  const r = rng(271);
  // Damp streaks running down.
  const damp = new Path2D();
  for (let x = -820 + r() * 30; x < 2420; x += 22 + r() * 60) {
    const len = 10 + r() * 46,
      sway = (r() - 0.5) * 4,
      w = 1.5 + r() * 3,
      y = lipY(x) + 2 + r() * 12;
    if (x < x0 - 10 || x > x1 + 10) continue;
    damp.moveTo(x - w / 2, y);
    damp.quadraticCurveTo(x - w / 2 + sway, y + len * 0.6, x + sway, y + len);
    damp.quadraticCurveTo(x + w / 2 + sway, y + len * 0.6, x + w / 2, y);
    damp.closePath();
  }
  c.fillStyle = "rgba(8,6,16,0.2)";
  c.fill(damp);
  // Crystal veins: glowing seams across the rock.
  const r2 = rng(281);
  c.lineCap = "round";
  c.lineJoin = "round";
  for (let i = 0; i < (sparse ? 0 : 26); i++) {
    const x = -820 + r2() * 3240,
      len = 30 + r2() * 90,
      k = r2(),
      dy = r2();
    const pts: [number, number][] = [];
    let px = x,
      py = lipY(x) + 12 + dy * 36;
    for (let j = 0; j < 12; j++) {
      pts.push([px, py]);
      px += len / 11;
      py += (r2() - 0.5) * 7;
    }
    if (x + len < x0 - 10 || x > x1 + 10) continue;
    const hue = HUES[k < 0.5 ? 0 : k < 0.8 ? 1 : 4];
    for (const [lw, a, col] of [
      [4.5, 0.18, hue.glow],
      [1.6, 0.8, hue.light],
      [0.6, 0.9, hue.core],
    ] as const) {
      c.strokeStyle = css(col, a);
      c.lineWidth = lw;
      c.beginPath();
      pts.forEach(([qx, qy], j) => (j ? c.lineTo(qx, qy) : c.moveTo(qx, qy)));
      c.stroke();
    }
  }
  // The formations' and lanterns' light on the face.
  for (const F of FORMATIONS)
    if (F.x + 200 > x0 && F.x - 200 < x1)
      glow(c, F.x, lipY(F.x) + 8, 130 * F.s, 34, HUES[F.hue].glow, 0.22);
  for (const L of LANTERNS)
    if (L.x + 120 > x0 && L.x - 120 < x1)
      glow(c, L.x + 10, lipY(L.x) + 10, 80, 30, WARM, 0.2);
  // Small crystals sprouting from the face.
  const r3 = rng(291);
  for (let i = 0; i < (sparse ? 0 : 70); i++) {
    const x = -820 + r3() * 3240,
      dy = r3(),
      s = 5 + r3() * 9,
      k = r3(),
      seed = Math.floor(r3() * 1e9);
    if (x < x0 - 20 || x > x1 + 20) continue;
    const hue = HUES[k < 0.45 ? 0 : k < 0.75 ? 1 : k < 0.9 ? 3 : 4];
    const y = lipY(x) + 10 + dy * (footY(x) - lipY(x) - 18);
    sprig(c, x, y, s, hue, rng(seed));
  }
  // The lip catches the light.
  c.strokeStyle = "rgba(200,190,250,0.5)";
  c.lineWidth = 1.2;
  c.beginPath();
  for (let x = x0 - 6; x <= x1 + 6; x += 3)
    x === x0 - 6 ? c.moveTo(x, lipY(x) + 0.8) : c.lineTo(x, lipY(x) + 0.8);
  c.stroke();
  c.restore();
}

/** Rubble and shards along the ledge's foot, on the floor: in heaps, with gaps. */
function footRubble(c: Ctx) {
  const r = rng(301);
  for (let x = 20 + r() * 40; x < W - 10; x += 50 + r() * 120) {
    const n = 3 + Math.floor(r() * 7);
    const spread = 10 + r() * 22;
    const stones: [number, number, number][] = [];
    for (let k = 0; k < n; k++) {
      const sx = x + (r() - 0.5) * spread * 2;
      const d = r() * r();
      stones.push([sx, footY(sx) + 1 + d * 14, (1 - d) * (2 + r() * 4) + 1.2]);
    }
    stones.sort((p, q) => p[1] - q[1]);
    for (const [sx, sy, sz] of stones)
      pebble(c, sx, sy, sz, mix(ROCK[4], ROCK[3], r()), r);
    if (r() < 0.35)
      sprig(
        c,
        x + (r() - 0.5) * spread,
        footY(x) + 4,
        6 + r() * 6,
        HUES[r() < 0.6 ? 0 : 1],
        r,
      );
  }
  // A few loose stones between the heaps.
  for (let i = 0; i < 40; i++) {
    const x = 6 + r() * (W - 12);
    pebble(c, x, footY(x) + 2 + r() * 18, 0.8 + r() * 1.6, ROCK[4], r);
  }
}

function backdrop(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  farCave(c, x0, x1, ya, yb);
  ledgeTop(c, x0, x1, ya, yb);
  wallFace(c, x0, x1, ya, yb);
  // Spores drifting in the dark.
  const r = rng(311);
  for (let i = 0; i < (sparse ? 0 : 90); i++) {
    const x = -820 + r() * 3240,
      y = TOP + 20 + r() * 150,
      warm = r() < 0.2;
    if (x < x0 || x > x1 || y < ya || y > yb) continue;
    glow(c, x, y, 5, 5, warm ? WARM : TEAL.glow, 0.6);
    ellipse(c, x, y, 0.8, 0.8);
    c.fillStyle = warm ? "#fff0c8" : "#e8fffb";
    c.fill();
  }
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

// ── the lake round the shelf ──

/** Where the shelf's front cliff meets the water. */
const frontFoot = (x: number) =>
  H + 32 + Math.sin(x / 80) * 2 + (valueNoise(x / 24, 5, 91) - 0.5) * 5;
/** How far the side cliffs reach out from the court's sides at height y. */
const sideOut = (y: number, side: number) =>
  20 + (valueNoise(y / 30, side + 3, 93) - 0.5) * 6;

/** Islands of rock with crystals in the lake (surround only: clear of the apron). */
type Isle = { x: number; y: number; s: number; hue: number };
const ISLES: Isle[] = [
  { x: -150, y: 300, s: 1.1, hue: 0 },
  { x: -90, y: 640, s: 0.7, hue: 1 },
  { x: -320, y: 520, s: 1.4, hue: 1 },
  { x: -240, y: 860, s: 0.9, hue: 0 },
  { x: -120, y: 1080, s: 1.0, hue: 4 },
  { x: -420, y: 1180, s: 1.2, hue: 3 },
  { x: 1740, y: 260, s: 0.9, hue: 1 },
  { x: 1690, y: 560, s: 1.2, hue: 0 },
  { x: 1900, y: 760, s: 1.4, hue: 1 },
  { x: 1760, y: 1000, s: 0.8, hue: 2 },
  { x: 2040, y: 1140, s: 1.1, hue: 0 },
  { x: 260, y: 1100, s: 1.0, hue: 1 },
  { x: 640, y: 1190, s: 1.3, hue: 0 },
  { x: 1020, y: 1080, s: 0.8, hue: 3 },
  { x: 1380, y: 1170, s: 1.1, hue: 1 },
  { x: -560, y: 220, s: 1.0, hue: 0 },
  { x: 2200, y: 380, s: 1.0, hue: 4 },
];
/** Small crystal rocks in the apron's water. */
const APRON_ISLES: Isle[] = [
  { x: 180, y: H + 72, s: 0.55, hue: 1 },
  { x: 520, y: H + 76, s: 0.45, hue: 0 },
  { x: 1090, y: H + 72, s: 0.5, hue: 4 },
  { x: 1420, y: H + 76, s: 0.6, hue: 0 },
];

const ALL_ISLES = [...ISLES, ...APRON_ISLES];
/** The lake's colour anywhere round the court (world px): one function for the apron and the surround. */
function waterAround(x: number, y: number): RGB {
  const n = fbm(x / 420, y / 300, 41, 2);
  const rip = valueNoise(x / 90, y / 6.5, 43);
  let col = ramp(LAKE, 0.45 + (n - 0.5) * 0.5 + (rip - 0.5) * 0.25);
  // Light from crystals under the water.
  const g = valueNoise(x / 260, y / 180, 47);
  col = mix(col, [40, 130, 150], clamp01((g - 0.55) * 3) * 0.3);
  const v = valueNoise(x / 230 + 5, y / 170, 49);
  col = mix(col, [90, 64, 170], clamp01((v - 0.6) * 3) * 0.28);
  col = mix(col, [140, 190, 230], clamp01((rip - 0.8) * 4) * 0.2);
  // The islands' crystals reflected: a glow below each, broken by ripples.
  for (const I of ALL_ISLES) {
    const dx = Math.abs(x - I.x) / (34 * I.s);
    if (dx >= 1) continue;
    const dy = (y - I.y) / (70 * I.s);
    if (dy > -0.3 && dy < 1) {
      const k = (1 - dx) * (1 - Math.abs(dy - 0.25) / 0.75);
      const rr = 0.55 + 0.45 * valueNoise(x / 6, y / 1.8, 51);
      col = mix(col, HUES[I.hue].glow, clamp01(k) * rr * 0.35);
    }
  }
  // Shade under the cliffs: the back ledge beside the court, the shelf's sides and front.
  const out = x < 0 ? -x : x > W ? x - W : 0;
  let shade = 0;
  if (out > 0) shade = smooth(80, 26, y) * 0.5;
  if (out > 0 && y < H + 30)
    shade = Math.max(shade, smooth(56, 18, out) * 0.45);
  if (y >= H) {
    const d = y - frontFoot(Math.min(W, Math.max(0, x)));
    shade = Math.max(shade, smooth(30, 0, d) * 0.5 * smooth(56, 16, out));
  }
  return mix(col, hex("#05060e"), shade);
}

/** One rock island with a crystal cluster on it, and its ripples. */
function isle(c: Ctx, I: Isle) {
  const hue = HUES[I.hue];
  const r = rng(Math.floor(I.x * 3 + I.y * 7) + 70000);
  const s = I.s;
  // Ripples round it.
  c.strokeStyle = "rgba(170,210,240,0.22)";
  c.lineWidth = 1.2;
  for (let k = 1; k <= 2; k++) {
    c.beginPath();
    c.ellipse(I.x, I.y + 2, (30 + k * 10) * s, (7 + k * 3) * s, 0, 0, Math.PI);
    c.stroke();
  }
  // The rock.
  const pts: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pts.push([
      I.x - 30 * s + t * 60 * s,
      I.y - Math.sin(t * Math.PI) * (10 + r() * 8) * s,
    ]);
  }
  pts.push([I.x + 30 * s, I.y + 3 * s], [I.x - 30 * s, I.y + 3 * s]);
  poly(c, pts);
  const g = c.createLinearGradient(
    I.x - 30 * s,
    I.y - 16 * s,
    I.x + 30 * s,
    I.y,
  );
  g.addColorStop(0, css(ROCK[4]));
  g.addColorStop(0.6, css(ROCK[2]));
  g.addColorStop(1, css(ROCK[1]));
  c.fillStyle = g;
  c.fill();
  glow(c, I.x, I.y - 30 * s, 40 * s, 44 * s, hue.glow, 0.2);
  const list: Prism[] = [];
  const n = 4 + Math.floor(r() * 3);
  for (let k = 0; k < n; k++) {
    const d = (r() - 0.5) * 36 * s;
    const w = (6 + r() * 9) * s * (k === 0 ? 1.4 : 1);
    const tall =
      (18 + r() * 34) * s * (k === 0 ? 1.4 : 1) * (1 - Math.abs(d) / (40 * s));
    list.push({
      x: I.x + (k === 0 ? 0 : d),
      y: I.y - (6 + r() * 6) * s,
      h: Math.max(3, tall - w * 0.8),
      tip: w * 0.8,
      w,
      lean: (k === 0 ? 0 : d / (18 * s)) * 0.35 + (r() - 0.5) * 0.2,
      shade: 0,
      seed: Math.floor(r() * 1e9),
    });
  }
  list.sort((a, b) => a.y - b.y);
  for (const p of list) prism(c, p, hue, 0.12, HAZE, 1);
  const tallest = list.reduce((a, b) => (b.h + b.tip > a.h + a.tip ? b : a));
  const [tx, ty] = tipOf(tallest);
  glint(c, tx, ty + tallest.tip * 0.4, 5 * s, hue.core, 0.7);
  // The waterline.
  c.strokeStyle = "rgba(190,220,250,0.4)";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(I.x - 30 * s, I.y + 3 * s);
  c.lineTo(I.x + 30 * s, I.y + 3 * s);
  c.stroke();
}

/** The shelf's front cliff (world px), from the court's edge down to the water. */
function frontRock(x: number, y: number, foot: number): RGB {
  const v = clamp01((y - H) / (foot - H));
  const strata = valueNoise(x / 120, y / 4, 95);
  const grit = valueNoise(x / 2.2, y / 2, 97);
  const frac = valueNoise(x / 6, y / 40, 99);
  let t = 0.56 - v * 0.34 + (strata - 0.5) * 0.24 + (grit - 0.5) * 0.22;
  if (frac < 0.16) t -= (0.16 - frac) * 1.6;
  if (v < 0.14) t += (0.14 - v) * 1.4;
  if (v > 0.85) t -= (v - 0.85) * 1.4;
  return ramp(ROCK, t);
}

function apron(c: Ctx) {
  c.save();
  c.translate(0, -H);
  const y0 = H;
  // Water: first on the surround's own texel grid (cell 6 from world (-800, -6))
  // a texel past every edge, so the strip's ends and bottom are exactly the
  // surround's colour; then finer, faded out toward those edges.
  texture(c, -8, y0 - 6, W + 20, APRON_H + 12, 6, waterAround);
  layer(c, (l) => {
    texture(l, 0, y0 + 20, W, APRON_H - 20, 2, waterAround);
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
  // The front cliff.
  texture(c, 0, y0, W, 42, 1.5, (x, y) => {
    const foot = frontFoot(x);
    if (y > foot + 1) return [0, 0, 0, 0];
    return frontRock(x, y, foot);
  });
  frontDetails(c, 0, W);
  // Small crystal rocks in the water.
  for (const I of APRON_ISLES) isle(c, I);
  // Spores over the water.
  const r = rng(401);
  for (let i = 0; i < 14; i++) {
    const x = 30 + r() * (W - 60),
      y = y0 + 40 + r() * 30,
      warm = r() < 0.2;
    glow(c, x, y, 4, 4, warm ? WARM : TEAL.glow, 0.6);
  }
  c.restore();
}

/** Crystals, veins and drips on the front cliff (x0..x1), and its lit lip. */
function frontDetails(c: Ctx, x0: number, x1: number) {
  c.save();
  c.beginPath();
  c.moveTo(x0, H);
  for (let x = x0; x <= x1 + 3; x += 3) c.lineTo(x, frontFoot(x) + 0.5);
  c.lineTo(x1, H);
  c.closePath();
  c.clip();
  c.lineCap = "round";
  c.lineJoin = "round";
  const r = rng(411);
  for (let i = 0; i < 16; i++) {
    const x = r() * W,
      len = 30 + r() * 70,
      k = r();
    const pts: [number, number][] = [];
    let py = H + 10 + r() * 12;
    for (let j = 0; j < 10; j++) {
      pts.push([x + (j * len) / 9, py]);
      py += (r() - 0.5) * 5;
    }
    if (x + len < x0 || x > x1) continue;
    const hue = HUES[k < 0.6 ? 0 : 1];
    for (const [lw, a, col] of [
      [4, 0.18, hue.glow],
      [1.4, 0.8, hue.light],
      [0.5, 0.9, hue.core],
    ] as const) {
      c.strokeStyle = css(col, a);
      c.lineWidth = lw;
      c.beginPath();
      pts.forEach(([qx, qy], j) => (j ? c.lineTo(qx, qy) : c.moveTo(qx, qy)));
      c.stroke();
    }
  }
  // Flowstone hanging from the lip.
  const r1 = rng(417);
  for (let x = x0 + r1() * 20; x < x1; x += 10 + r1() * 34) {
    const len = 5 + r1() * 12,
      w = 4 + r1() * 7,
      seed = Math.floor(r1() * 1e9);
    cone(
      c,
      x,
      H + 1,
      len,
      w,
      ROCK[3],
      "rgba(200,190,250,0.35)",
      false,
      rng(seed),
    );
  }
  // Clusters of crystals growing out of the cliff, leaning out over the water.
  const r2 = rng(421);
  for (let i = 0; i < 22; i++) {
    const x = 20 + r2() * (W - 40),
      y = H + 14 + r2() * 12,
      s = 6 + r2() * 6,
      k = r2(),
      seed = Math.floor(r2() * 1e9);
    if (x < x0 - 20 || x > x1 + 20) continue;
    const hue = HUES[k < 0.5 ? 0 : k < 0.8 ? 1 : 4];
    const rr = rng(seed);
    const side = rr() < 0.5 ? -1 : 1;
    glow(c, x, y, s * 2, s * 1.2, hue.glow, 0.3);
    const n = 2 + Math.floor(rr() * 2);
    for (let q = 0; q < n; q++) {
      const w = s * (0.35 + rr() * 0.2);
      prism(
        c,
        {
          x: x + (rr() - 0.5) * s * 0.6,
          y,
          h: s * (0.6 + rr() * 0.7),
          tip: w * 0.8,
          w,
          lean: side * (0.5 + rr() * 0.9),
          shade: 0.1,
          seed: Math.floor(rr() * 1e9),
        },
        hue,
        0,
        HAZE,
        s > 9 ? 1 : 0,
      );
    }
  }
  c.restore();
  // Its lip, catching the light, and a dark wet band at the waterline.
  c.fillStyle = "rgba(200,190,250,0.4)";
  c.fillRect(x0, H, x1 - x0, 1.2);
  c.strokeStyle = "rgba(4,4,10,0.55)";
  c.lineWidth = 2.5;
  c.beginPath();
  for (let x = x0; x <= x1; x += 4)
    x === x0 ? c.moveTo(x, frontFoot(x) - 1) : c.lineTo(x, frontFoot(x) - 1);
  c.stroke();
  c.strokeStyle = "rgba(160,210,240,0.35)";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = x0; x <= x1; x += 4) {
    const y = frontFoot(x) + 3 + Math.sin(x / 9) * 0.6;
    x === x0 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.stroke();
  // Boulders fallen at the cliff's foot, half in the water.
  const r3 = rng(431);
  for (let x = 30 + r3() * 60; x < W - 30; x += 60 + r3() * 140) {
    const n = 1 + Math.floor(r3() * 3);
    for (let q = 0; q < n; q++) {
      const bx = x + q * (7 + r3() * 6),
        s = 4 + r3() * 6,
        y = frontFoot(bx) + 3 + r3() * 4;
      if (bx < x0 - 10 || bx > x1 + 10) continue;
      c.strokeStyle = "rgba(170,210,240,0.3)";
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(bx, y + 1, s * 1.5, s * 0.4, 0, 0, Math.PI);
      c.stroke();
      rockChunk(c, bx, y, s, r3);
    }
  }
}

/** Everything round the court: the backdrop to the sides, the shelf's side cliffs, the lake and its islands. */
function surround(c: Ctx) {
  const SR = {
    x: -800,
    y: TOP,
    w: 3200,
    h: -TOP + H + APRON_H + 800,
  };
  const A = H + APRON_H;
  const bottom = SR.y + SR.h;
  c.save();
  c.translate(-SR.x, -SR.y);
  const far = (x: number, y: number) =>
    Math.hypot(Math.max(0, -x, x - W), Math.max(0, y - A));
  // The lake everywhere below the back ledge.
  // (not under the floor and the apron, which cover it: a texel's margin kept)
  texture(c, SR.x, -6, SR.w, bottom + 6, 6, (x, y) =>
    x > 12 && x < W - 12 && y < A - 12 ? [0, 0, 0, 0] : waterAround(x, y),
  );
  // The cave behind, to the court's sides (down into the water).
  // Coarse throughout; past FAR (dark there) only the big shapes. A few px
  // into the court too (under the strips), so no soft edge shows at the join.
  const FAR = 540;
  for (const [a, b, sp] of [
    [SR.x, -FAR, true],
    [-FAR, 8, false],
    [W - 8, W + FAR, false],
    [W + FAR, SR.x + SR.w, true],
  ] as const) {
    c.save();
    c.beginPath();
    c.rect(a, SR.y, b - a, -SR.y + 60);
    c.clip();
    cell = 2.5;
    sparse = sp;
    backdrop(c, a, b, SR.y, 60);
    cell = 1;
    sparse = false;
    c.restore();
  }
  // Where the back ledge meets the water beside the court.
  c.strokeStyle = "rgba(150,200,240,0.3)";
  c.lineWidth = 1.5;
  for (const [x0, x1] of [
    [SR.x, -30],
    [W + 30, SR.x + SR.w],
  ] as const) {
    c.beginPath();
    for (let x = x0; x <= x1; x += 6)
      x === x0 ? c.moveTo(x, footY(x) + 3) : c.lineTo(x, footY(x) + 3);
    c.stroke();
  }
  // The shelf's side cliffs, turning into its front cliff at the corners.
  for (const side of [-1, 1]) {
    const edge = side < 0 ? 0 : W;
    const out = (d: number) => edge + side * d;
    texture(
      c,
      side < 0 ? -30 : W,
      WALL_FOOT - 6,
      30,
      H - WALL_FOOT + 50,
      1.5,
      (x, y) => {
        const d = Math.abs(x - edge);
        const l = sideOut(y, side);
        if (d > l + 1) return [0, 0, 0, 0];
        if (y > H) {
          const q = clamp01(d / l);
          const foot = frontFoot(edge) * (1 - q * q) + (H + 4) * q * q;
          if (y > foot + 0.5) return [0, 0, 0, 0];
          return frontRock(x, y, foot);
        }
        // Its top meets the back ledge's foot.
        if (y < footY(x) - 3) return [0, 0, 0, 0];
        const grit = valueNoise(x / 2.2, y / 2, 343);
        const strata = valueNoise(x / 4, y / 50, 345);
        if (d < 3) return ramp(ROCK, 0.62 + (grit - 0.5) * 0.3);
        return ramp(
          ROCK,
          0.52 - (d / l) * 0.32 + (grit - 0.5) * 0.24 + (strata - 0.5) * 0.24,
        );
      },
    );
    // Its waterline.
    c.strokeStyle = "rgba(150,200,240,0.32)";
    c.lineWidth = 1.5;
    c.beginPath();
    for (let y = WALL_FOOT; y <= H; y += 6) {
      const x = out(sideOut(y, side) + 2);
      y === WALL_FOOT ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.quadraticCurveTo(
      out(sideOut(H, side) + 2),
      frontFoot(edge) + 3,
      out(-2),
      frontFoot(edge) + 3,
    );
    c.stroke();
    // The front cliff's lip and wet foot, turning the corner.
    c.fillStyle = "rgba(200,190,250,0.4)";
    c.fillRect(Math.min(edge, out(sideOut(H, side))), H, sideOut(H, side), 1.2);
    c.strokeStyle = "rgba(4,4,10,0.55)";
    c.lineWidth = 2.5;
    c.beginPath();
    const l = sideOut(H, side);
    for (let d = -2; d <= l; d += 2) {
      const q = clamp01(d / l);
      const y = frontFoot(edge) * (1 - q * q) + (H + 4) * q * q - 1;
      d === -2 ? c.moveTo(out(d), y) : c.lineTo(out(d), y);
    }
    c.stroke();
    // Crystals on the side cliffs.
    const r = rng(side < 0 ? 431 : 433);
    for (let y = 60 + r() * 40; y < H - 20; y += 50 + r() * 90) {
      const d = 6 + r() * 8,
        s = 6 + r() * 7,
        hue = HUES[r() < 0.6 ? 0 : 1];
      sprig(c, out(d), y, s, hue, rng(Math.floor(y) + 9000 + side));
    }
  }
  // Islands in the lake (not under the apron or the court).
  for (const I of ISLES) isle(c, I);
  // Mist over the water.
  c.save();
  c.globalCompositeOperation = "screen";
  const rm = rng(441);
  for (let i = 0; i < 26; i++) {
    const x = SR.x + rm() * SR.w,
      y = 40 + rm() * (bottom - 40),
      rx = 120 + rm() * 120,
      ry = 30 + rm() * 20;
    const d = far(x, y);
    if (
      d < 30 ||
      d > 600 ||
      (x > -60 - rx && x < W + 60 + rx && y < A + 40 + ry)
    )
      continue;
    blob(c, x, y, rx, ry, [90, 90, 170], 0.14);
  }
  c.restore();
  // Spores over the lake.
  const r2 = rng(451);
  for (let i = 0; i < 110; i++) {
    const x = SR.x + r2() * SR.w,
      y = 20 + r2() * bottom,
      warm = r2() < 0.2;
    const d = far(x, y);
    if (d < 40 || (x > -40 && x < W + 40 && y < A + 20)) continue;
    glow(c, x, y, 7, 7, warm ? WARM : TEAL.glow, 0.5);
  }
  // The cave darkens away from the court.
  texture(c, SR.x, SR.y, SR.w, SR.h, 16, (x, y) => {
    const d = far(x, y);
    return [4, 3, 10, Math.round(clamp01((d - 200) / 560) * 0.75 * 255)];
  });
  c.restore();
}

export const CRYSTAL_HOLLOW: CourtArt = {
  floor,
  block: (c, f, i) => block(c, f, i),
  stands,
  apron,
  beyond,
  surround,
};
