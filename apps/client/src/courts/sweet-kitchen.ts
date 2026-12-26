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
  ellipse,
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
  drum,
  clamp01,
} from "./kit";

/**
 * Sweet Kitchen (ember-forge): the fighters are tiny, playing on a giant,
 * sunny, pastel kitchen counter of creamy marble. A mixing bowl stands in
 * the middle, layer cakes and cupcakes round it, and four stove burners are
 * set into the counter (the vents). Behind: a mint-tiled backsplash with
 * shelves of sweets and hanging utensils, pink wall cabinets and a sunny
 * window. In front: the counter's rounded edge, a tea towel, cupboards.
 */

// ── palette ──
const MARBLE: RGB[] = [
  hex("#d8cabc"),
  hex("#e6dbcf"),
  hex("#efe6dc"),
  hex("#f6f0e8"),
];
const VEIN: RGB = hex("#b29c99"),
  VEIN_GOLD: RGB = hex("#d2ae76");
const TILE = ["#bfe6da", "#b6e1d4", "#c7ebe0", "#b0dccf"],
  GROUT = "#eef6f1";
const CAB = "#f3bccb",
  CAB_LIT = "#fbd8e1",
  CAB_DARK = "#d68fa1",
  CAB_DEEP = "#b86f82";
const OAK = ["#e9c48f", "#d3a46a", "#b5834d"];
const BRASS = ["#f6dd96", "#d4a64c", "#9a7128"];
const SPRINKLES = [
  "#ff8fb1",
  "#ffd65c",
  "#7fdcc0",
  "#b49cff",
  "#7cc4ff",
  "#ffffff",
  "#ff9f6b",
];
/** Cake glazes: [colour, lit, shaded]. */
const GLAZES: [string, string, string][] = [
  ["#6fd3b4", "#c4f3e2", "#3fae8c"],
  ["#b293f0", "#e2d4ff", "#8466cf"],
  ["#ff86ad", "#ffd0e0", "#e2588a"],
];
const SKY = ["#8fd0f2", "#d6f0fb"];

const BOARD = 5;

// ── what each block is, from its footprint ──
type Piece = "bowl" | "cake" | "cupcake";
function pieceOf(f: Rect): Piece {
  if (Math.min(f.w, f.h) >= 100 && f.h >= f.w * 0.8 && f.h <= f.w * 1.35)
    return "bowl";
  if (f.w <= 95 && f.h <= f.w * 1.25 && f.h >= f.w * 0.8) return "cupcake";
  return "cake";
}

// ───────────────────────────── shared painters ─────────────────────────────

/**
 * Marble at world (x, y); calm < 1 softens the veins (the court's middle).
 * soft > 1 widens and fades the veins, for coarser bakes (the surround).
 */
function marble(x: number, y: number, calm: number, soft = 1): RGB {
  const cloud = fbm(x / 430, y / 300, 3, 2);
  // Fine grain: a per-texel hash (smoothed up by the texture).
  const fine = hash(Math.round(x * 0.5), Math.round(y * 0.5));
  const col = ramp(MARBLE, 0.5 + (cloud - 0.5) * 0.75 + (fine - 0.5) * 0.06);
  const warp = valueNoise(x / 240, y / 240, 5) * 0.65 + cloud * 0.35;
  // Veins: where a warped stripe crosses zero (noise only looked up near one).
  let v = 0;
  const s1 = Math.abs(Math.sin((x * 0.55 + y) / 170 + warp * 7));
  if (s1 < 0.16) {
    const core1 = Math.max(0, 1 - s1 / (0.022 * soft)) / Math.sqrt(soft);
    v +=
      (core1 * 0.6 + (1 - s1 / 0.16) * 0.12) *
      (0.25 + 0.75 * valueNoise(x / 330, y / 330, 9));
  }
  const s2 = Math.abs(Math.sin((x - y * 0.45) / 95 + warp * 5 + 1.3));
  if (s2 < 0.016 * soft)
    v +=
      ((1 - s2 / (0.016 * soft)) / Math.sqrt(soft)) *
      valueNoise(x / 210 + 3, y / 210, 12) *
      0.32;
  let out = v > 0 ? mix(col, VEIN, Math.min(0.85, v * calm)) : col;
  // A rare gold thread.
  const s3 = Math.abs(Math.sin((x * 0.3 + y) / 260 + warp * 4 + 2.1));
  if (s3 < 0.012 * soft) {
    const gold =
      ((1 - s3 / (0.012 * soft)) / soft) *
      clamp01((valueNoise(x / 400, y / 400, 21) - 0.55) * 4);
    out = mix(out, VEIN_GOLD, gold * 0.6 * calm);
  }
  return out;
}

function hash(a: number, b: number) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Glossy mint subway tiles over a world rect, aligned to the world (so strips meet). */
function tiles(c: Ctx, x0: number, x1: number, y0: number, y1: number) {
  const TW = 32,
    TH = 16;
  c.save();
  c.beginPath();
  c.rect(x0, y0, x1 - x0, y1 - y0);
  c.clip();
  c.fillStyle = GROUT;
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let row = Math.floor(y0 / TH); row * TH < y1; row++) {
    const ty = row * TH,
      off = row & 1 ? TW / 2 : 0;
    for (let tx = Math.floor((x0 - off) / TW) * TW + off; tx < x1; tx += TW) {
      const n = hash(tx, row);
      c.fillStyle = TILE[Math.floor(n * TILE.length)];
      c.beginPath();
      c.roundRect(tx + 1, ty + 1, TW - 2, TH - 2, 2.5);
      c.fill();
      // Glaze: a lit top-left lip, a shaded bottom, a gloss streak.
      c.fillStyle = "rgba(255,255,255,0.55)";
      c.fillRect(tx + 2.5, ty + 1.8, TW - 6, 1.2);
      c.fillRect(tx + 1.8, ty + 2.5, 1, TH - 5);
      c.fillStyle = "rgba(40,110,95,0.18)";
      c.fillRect(tx + 2, ty + TH - 3, TW - 4, 1.4);
      c.fillStyle = "rgba(255,255,255,0.35)";
      c.fillRect(tx + 5 + n * 8, ty + 4, 7, 2);
    }
  }
  c.restore();
}

function knobAt(c: Ctx, x: number, y: number, s: number) {
  ellipse(c, x + 1, y + 1.4, s, s);
  c.fillStyle = "rgba(90,40,50,0.35)";
  c.fill();
  ellipse(c, x, y, s, s);
  const g = c.createRadialGradient(x - s * 0.4, y - s * 0.4, 0.2, x, y, s);
  g.addColorStop(0, "#fffaf0");
  g.addColorStop(1, "#d9c9b8");
  c.fillStyle = g;
  c.fill();
}

/** A cabinet door: rounded frame, a recessed panel, a knob. */
function door(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  knob: [number, number] | null,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, 4);
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, CAB_LIT);
  g.addColorStop(0.35, CAB);
  g.addColorStop(1, CAB_DARK);
  c.fillStyle = g;
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.55)";
  c.fillRect(x + 2, y + 1, w - 4, 1.2);
  c.fillRect(x + 1, y + 2, 1.2, h - 4);
  c.fillStyle = "rgba(120,50,70,0.35)";
  c.fillRect(x + 2, y + h - 1.5, w - 4, 1.5);
  c.fillRect(x + w - 1.5, y + 2, 1.5, h - 4);
  const i = Math.min(9, w * 0.14);
  if (h > i * 3) {
    c.beginPath();
    c.roundRect(x + i, y + i, w - 2 * i, h - 2 * i, 3);
    c.fillStyle = CAB;
    c.fill();
    // Recessed: shaded on its upper left, lit on its lower right.
    c.fillStyle = "rgba(150,70,90,0.35)";
    c.fillRect(x + i, y + i, w - 2 * i, 1.5);
    c.fillRect(x + i, y + i, 1.5, h - 2 * i);
    c.fillStyle = "rgba(255,255,255,0.5)";
    c.fillRect(x + i, y + h - i - 1.2, w - 2 * i, 1.2);
    c.fillRect(x + w - i - 1.2, y + i, 1.2, h - 2 * i);
  }
  if (knob) knobAt(c, knob[0], knob[1], 3.4);
}

/** A row of upper wall cabinets, doors 150 wide aligned to world x 0. */
function upperCabinets(
  c: Ctx,
  x0: number,
  x1: number,
  top: number,
  bottom: number,
) {
  const DW = 150;
  c.save();
  c.beginPath();
  c.rect(x0, top, x1 - x0, bottom - top + 1);
  c.clip();
  c.fillStyle = CAB_DEEP;
  c.fillRect(x0, top, x1 - x0, bottom - top);
  for (let x = Math.floor(x0 / DW) * DW; x < x1; x += DW) {
    const left = ((Math.round(x / DW) % 2) + 2) % 2 === 0;
    door(c, x + 2, top, DW - 4, bottom - top - 6, [
      left ? x + DW - 14 : x + 14,
      bottom - 22,
    ]);
  }
  // The cabinets' bottom rail.
  c.fillStyle = CAB_DARK;
  c.fillRect(x0, bottom - 6, x1 - x0, 6);
  c.fillStyle = "rgba(255,255,255,0.4)";
  c.fillRect(x0, bottom - 6, x1 - x0, 1);
  c.restore();
  // Their shade on the tiles just below.
  contact(c, x0, bottom, x1 - x0 - 8, 10, 0.25, "60,90,80");
}

/**
 * The counter's front (world y 900 on): its rounded marble edge, drawers,
 * cupboard doors, the toe kick and the kitchen floor's checks below.
 */
const FRONT = { edge: 900, drawer: 920, doors: 956, kick: 1088, floor: 1104 };
function counterFront(c: Ctx, x0: number, x1: number, y1: number) {
  const F = FRONT;
  const BAY = 200;
  // Cupboard carcass.
  c.fillStyle = CAB_DEEP;
  c.fillRect(x0, F.edge, x1 - x0, Math.min(y1, F.kick) - F.edge);
  for (let x = Math.floor(x0 / BAY) * BAY; x < x1; x += BAY) {
    // A drawer across the bay, then two doors.
    door(c, x + 3, F.drawer, BAY - 6, F.doors - F.drawer - 4, null);
    // Its pull: a brass bar.
    const px = x + BAY / 2,
      py = (F.drawer + F.doors - 4) / 2;
    c.fillStyle = "rgba(90,40,50,0.35)";
    c.beginPath();
    c.roundRect(px - 22 + 1, py - 2 + 1.5, 44, 4.5, 2.2);
    c.fill();
    const bg = c.createLinearGradient(0, py - 2, 0, py + 2.5);
    bg.addColorStop(0, BRASS[0]);
    bg.addColorStop(0.5, BRASS[1]);
    bg.addColorStop(1, BRASS[2]);
    c.fillStyle = bg;
    c.beginPath();
    c.roundRect(px - 22, py - 2, 44, 4.5, 2.2);
    c.fill();
    if (y1 > F.doors) {
      const dh = F.kick - F.doors - 4;
      door(c, x + 3, F.doors, BAY / 2 - 5, dh, [
        x + BAY / 2 - 14,
        F.doors + 20,
      ]);
      door(c, x + BAY / 2 + 2, F.doors, BAY / 2 - 5, dh, [
        x + BAY / 2 + 14,
        F.doors + 20,
      ]);
    }
  }
  if (y1 > F.kick) {
    const kg = c.createLinearGradient(0, F.kick, 0, F.floor);
    kg.addColorStop(0, "#5a3a44");
    kg.addColorStop(1, "#7a5560");
    c.fillStyle = kg;
    c.fillRect(x0, F.kick - 4, x1 - x0, F.floor - F.kick + 4);
  }
  if (y1 > F.floor) {
    // Checked floor tiles, squashed by the camera.
    const S = 56,
      SH = S * K;
    for (let j = 0; F.floor + j * SH < y1; j++)
      for (let x = Math.floor(x0 / S) * S; x < x1; x += S) {
        const odd = Math.round(x / S) + j;
        c.fillStyle = odd & 1 ? "#bfe0d4" : "#f4ead9";
        c.fillRect(x, F.floor + j * SH, S, SH + 0.5);
      }
    contact(c, x0, F.floor, x1 - x0, 30, 0.4, "60,30,40");
  }
  // The under-edge shadow on the drawers.
  contact(c, x0, F.edge + 14, x1 - x0, 12, 0.35, "90,40,55");
  // The bullnose: lit on its upper curve, falling into shade.
  const bn = c.createLinearGradient(0, F.edge, 0, F.edge + 16);
  bn.addColorStop(0, "#efe6db");
  bn.addColorStop(0.3, "#fbf7f1");
  bn.addColorStop(0.65, "#e2d5c7");
  bn.addColorStop(1, "#b9a797");
  c.fillStyle = bn;
  c.fillRect(x0, F.edge, x1 - x0, 16);
  c.fillStyle = "rgba(255,255,255,0.8)";
  c.fillRect(x0, F.edge + 4, x1 - x0, 1.2);
  c.fillStyle = "rgba(90,60,50,0.4)";
  c.fillRect(x0, F.edge + 15, x1 - x0, 1.2);
}

/** The marble upstand at the backsplash's foot (world y 0..WALL_FOOT). */
function upstand(c: Ctx, x0: number, x1: number) {
  const g = c.createLinearGradient(0, 0, 0, WALL_FOOT);
  g.addColorStop(0, "#f8f3ec");
  g.addColorStop(0.18, "#ece2d6");
  g.addColorStop(1, "#d9cbbc");
  c.fillStyle = g;
  c.fillRect(x0, 0, x1 - x0, WALL_FOOT);
  c.fillStyle = "rgba(255,255,255,0.85)";
  c.fillRect(x0, 1.5, x1 - x0, 1.2);
  c.fillStyle = "rgba(120,90,80,0.35)";
  c.fillRect(x0, WALL_FOOT - 1.5, x1 - x0, 1.5);
  // Faint veins along it.
  c.strokeStyle = "rgba(160,135,130,0.25)";
  c.lineWidth = 0.8;
  const r = rng(Math.abs(Math.round(x0)) + 5000);
  for (let x = x0; x < x1; x += 60 + r() * 120) {
    c.beginPath();
    c.moveTo(x, 4);
    c.quadraticCurveTo(x + 14, 10 + r() * 6, x + 30 + r() * 20, WALL_FOOT - 2);
    c.stroke();
  }
}

/** A sprinkle: a tiny rounded stick. */
function sprinkle(
  c: Ctx,
  x: number,
  y: number,
  a: number,
  len: number,
  w: number,
  col: string,
) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x - Math.cos(a) * len * 0.5, y - Math.sin(a) * len * 0.5);
  c.lineTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5);
  c.stroke();
}

/** Scatter sprinkles, crumbs and sugar over a world rect, where `keep(x, y)` allows. */
function scatter(
  c: Ctx,
  r: () => number,
  x0: number,
  y0: number,
  w: number,
  h: number,
  n: number,
  keep: (x: number, y: number) => number,
) {
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * w,
      y = y0 + r() * h;
    if (r() > keep(x, y)) continue;
    const kind = r();
    if (kind < 0.55) {
      const a = r() * Math.PI;
      sprinkle(c, x + 0.6, y + 0.9, a, 5, 2, "rgba(90,60,50,0.18)");
      sprinkle(c, x, y, a, 5, 2, SPRINKLES[(r() * SPRINKLES.length) | 0]);
    } else if (kind < 0.8) {
      // A crumb.
      const s = 1.2 + r() * 2.2;
      ellipse(c, x + 0.5, y + 0.8, s, s * 0.75);
      c.fillStyle = "rgba(90,60,40,0.2)";
      c.fill();
      ellipse(c, x, y, s, s * 0.75, r() * 3);
      c.fillStyle = r() < 0.5 ? "#e0b072" : "#c98f52";
      c.fill();
    } else {
      // Sugar: a white glint.
      c.fillStyle = "rgba(255,255,255,0.9)";
      c.fillRect(x, y, 1.4, 1.4);
    }
  }
}

/** A soft dusting of flour (alpha patches and fine powder). */
function flour(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  a: number,
) {
  blob(c, x, y, s, s * K, [255, 255, 255], a);
  for (let i = 0; i < 3; i++)
    blob(
      c,
      x + (r() - 0.5) * s,
      y + (r() - 0.5) * s * K,
      s * 0.5,
      s * 0.5 * K,
      [255, 255, 255],
      a * 0.8,
    );
  speckle(
    c,
    r,
    x - s,
    y - s * K,
    s * 2,
    s * 2 * K,
    Math.round(s * 1.2),
    "rgba(255,255,255,0.55)",
    "rgba(255,255,255,0.3)",
    1,
  );
}

// ───────────────────────────── floor ─────────────────────────────

/** 0 in the court's middle, 1 toward its edges (calm where the fight is). */
const edgeness = (x: number, y: number) =>
  clamp01(
    (Math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)) - 0.62) / 0.4,
  );

/** A stove burner set into the counter: steel trim, enamel pan, gas ring with its pilot glow, cast-iron grate. */
function burner(c: Ctx, x: number, y: number, r: number) {
  const ry = r * K;
  // The heat reaches a full circle of radius r: a faint warm halo with an
  // engraved trim ring shows the whole of it at rest.
  const halo = c.createRadialGradient(x, y, r * 0.55, x, y, r);
  halo.addColorStop(0, "rgba(215,140,100,0)");
  halo.addColorStop(1, "rgba(215,140,100,0.13)");
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = halo;
  c.fill();
  c.beginPath();
  c.arc(x + 0.7, y + 1, r - 1.2, 0, Math.PI * 2);
  c.strokeStyle = "rgba(255,255,255,0.55)";
  c.lineWidth = 1.1;
  c.stroke();
  c.beginPath();
  c.arc(x, y, r - 1.2, 0, Math.PI * 2);
  c.strokeStyle = "rgba(150,95,80,0.32)";
  c.lineWidth = 1.3;
  c.stroke();
  ellipse(c, x + 1.5, y + 2, r + 2.5, ry + 2.5);
  c.fillStyle = "rgba(70,45,35,0.22)";
  c.fill();
  // Steel trim.
  ellipse(c, x, y, r, ry);
  let g = c.createLinearGradient(x - r, y - ry, x + r, y + ry);
  g.addColorStop(0, "#fdfbf8");
  g.addColorStop(0.45, "#d6d0ca");
  g.addColorStop(1, "#8c847d");
  c.fillStyle = g;
  c.fill();
  ellipse(c, x, y, r - 1, ry - 0.8);
  c.strokeStyle = "rgba(255,255,255,0.7)";
  c.lineWidth = 1;
  c.stroke();
  // Enamel pan.
  const pr = r - 7,
    pry = pr * K;
  ellipse(c, x, y, pr, pry);
  g = c.createRadialGradient(x - pr * 0.25, y - pry * 0.3, pr * 0.1, x, y, pr);
  g.addColorStop(0, "#45414b");
  g.addColorStop(1, "#1e1c22");
  c.fillStyle = g;
  c.fill();
  c.save();
  ellipse(c, x, y, pr, pry);
  c.clip();
  // The trim's shade inside the pan's upper left; its lit lower-right wall.
  c.beginPath();
  c.rect(x - r - 10, y - ry - 10, 2 * r + 20, 2 * ry + 20);
  c.ellipse(x + 5, y + 3.5, pr, pry, 0, 0, Math.PI * 2);
  c.fillStyle = "rgba(0,0,0,0.45)";
  c.fill("evenodd");
  c.beginPath();
  c.ellipse(x, y, pr - 1.5, pry - 1, 0, -0.2, 1.9);
  c.strokeStyle = "rgba(200,200,215,0.35)";
  c.lineWidth = 2;
  c.stroke();
  c.beginPath();
  c.ellipse(x, y, pr * 0.72, pry * 0.72, 0, Math.PI * 1.05, Math.PI * 1.45);
  c.strokeStyle = "rgba(255,255,255,0.14)";
  c.lineWidth = 3;
  c.stroke();
  c.restore();
  // Gas ring: a brass base, ports with blue pilot flames, an enamel cap.
  const br = r * 0.3,
    bry = br * K;
  ellipse(c, x + 3, y + 3, br + 2, bry + 2);
  c.fillStyle = "rgba(0,0,0,0.4)";
  c.fill();
  drum(c, x, y - 4, y, br, bry, ["#8a7a62", "#3a3128"], "#5c5040");
  glow(c, x, y - 4, br * 1.7, br * 1.7 * K, [80, 140, 255], 0.32);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const px = x + Math.cos(a) * br * 0.98,
      py = y - 4 + Math.sin(a) * bry * 0.98;
    ellipse(c, px, py - 1, 1.5, 1.8);
    c.fillStyle =
      Math.sin(a) > 0 ? "rgba(120,180,255,0.9)" : "rgba(120,180,255,0.55)";
    c.fill();
    ellipse(c, px, py - 1.3, 0.6, 0.8);
    c.fillStyle = "rgba(230,245,255,0.9)";
    c.fill();
  }
  const cr = br * 0.66;
  drum(c, x, y - 7, y - 4, cr, cr * K, ["#3a3640", "#141218"], "#2a2730");
  ellipse(c, x - cr * 0.3, y - 7 - cr * K * 0.3, cr * 0.4, cr * K * 0.3);
  c.fillStyle = "rgba(255,255,255,0.3)";
  c.fill();
  // Cast-iron grate: a ring and four arms with feet.
  const arms = (s: Ctx) => {
    s.beginPath();
    s.ellipse(x, y - 2, r * 0.84, r * 0.84 * K, 0, 0, Math.PI * 2);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      s.moveTo(x + Math.cos(a) * r * 0.97, y - 2 + Math.sin(a) * r * 0.97 * K);
      s.lineTo(x + Math.cos(a) * r * 0.44, y - 2 + Math.sin(a) * r * 0.44 * K);
    }
  };
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.translate(2.5, 3.5);
  arms(c);
  c.strokeStyle = "rgba(0,0,0,0.4)";
  c.lineWidth = 5.5;
  c.stroke();
  c.translate(-2.5, -3.5);
  arms(c);
  c.strokeStyle = "#2c2829";
  c.lineWidth = 5;
  c.stroke();
  c.translate(-0.9, -1);
  arms(c);
  c.strokeStyle = "rgba(170,160,155,0.65)";
  c.lineWidth = 1.2;
  c.stroke();
  c.restore();
  // Rubber feet at the arms' ends, little prongs at their tips.
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    const fx = x + Math.cos(a) * r * 0.97,
      fy = y - 2 + Math.sin(a) * r * 0.97 * K;
    ellipse(c, fx, fy, 3.6, 2.6);
    c.fillStyle = "#1e1b1c";
    c.fill();
    const tx = x + Math.cos(a) * r * 0.44,
      ty = y - 2 + Math.sin(a) * r * 0.44 * K;
    ellipse(c, tx, ty - 1.5, 2.6, 2.4);
    c.fillStyle = "#2c2829";
    c.fill();
    ellipse(c, tx - 0.8, ty - 2.3, 1, 0.8);
    c.fillStyle = "rgba(190,180,175,0.7)";
    c.fill();
  }
}

/** Window light on the counter: soft panes slanting to the lower right. */
function windowLight(c: Ctx) {
  const q = 0.25;
  const cv = document.createElement("canvas");
  cv.width = W * q;
  cv.height = H * q;
  const l = cv.getContext("2d")!;
  l.filter = "blur(2px)";
  l.scale(q, q);
  const top = WALL_FOOT,
    bottom = H - 60,
    run = 360;
  for (const [x0, w] of [
    [470, 150],
    [640, 150],
  ] as const) {
    const g = l.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, "rgba(255,240,200,1)");
    g.addColorStop(0.7, "rgba(255,240,200,0.4)");
    g.addColorStop(1, "rgba(255,240,200,0)");
    l.fillStyle = g;
    l.beginPath();
    l.moveTo(x0, top);
    l.lineTo(x0 + w, top);
    l.lineTo(x0 + w + run, bottom);
    l.lineTo(x0 + run, bottom);
    l.closePath();
    l.fill();
  }
  // The window's crossbar.
  l.globalCompositeOperation = "destination-out";
  l.fillStyle = "rgba(0,0,0,0.7)";
  const yb = (top + bottom) * 0.45;
  const s = ((yb - top) / (bottom - top)) * run;
  l.fillRect(470 + s, yb, 320, 14);
  c.save();
  c.globalAlpha = 0.08;
  c.globalCompositeOperation = "lighter";
  c.imageSmoothingQuality = "high";
  c.drawImage(cv, 0, 0, W, H);
  c.restore();
  cv.width = cv.height = 0;
}

/** The ground shadow each piece casts (into one blurred layer). */
function pieceShadow(s: Ctx, f: Rect) {
  const p = pieceOf(f);
  if (p === "bowl") {
    const B = bowlFrame(f);
    const z = B.groundCy - B.rimCy;
    ellipse(s, B.cx + 2, B.groundCy, B.rxf * 1.3, B.rxf * 1.3 * K);
    s.fill();
    ellipse(
      s,
      B.cx + SUN.x * z,
      B.groundCy + SUN.y * z,
      B.rx * 0.98,
      B.rx * K * 0.9,
    );
    s.fill();
  } else if (p === "cake") {
    const C = cakeFrame(f);
    boxShadow(s, { x: f.x, y: f.y + BOARD, w: f.w, h: f.h - BOARD }, BOARD);
    boxShadow(
      s,
      { x: C.x0, y: C.top + C.z, w: C.x1 - C.x0, h: C.by - C.top - C.z },
      C.z + BOARD,
    );
  } else {
    const U = cupFrame(f);
    const z = U.bottomCy - U.apex;
    ellipse(s, U.cx + 2, U.bottomCy, U.rb * 1.2, U.ryb * 2);
    s.fill();
    s.save();
    s.lineCap = "round";
    s.lineWidth = U.rt * 1.8;
    s.beginPath();
    s.moveTo(U.cx, U.bottomCy - U.rt * 0.3);
    s.lineTo(U.cx + SUN.x * z * 0.7, U.bottomCy + SUN.y * z * 0.7 - U.rt * 0.3);
    s.stroke();
    s.restore();
    ellipse(
      s,
      U.cx + SUN.x * z * 0.75,
      U.bottomCy + SUN.y * z * 0.75,
      U.rt * 1.05,
      U.rt * K,
    );
    s.fill();
  }
}

function floor(c: Ctx, layout: CourtLayout) {
  texture(c, 0, 0, W, H, 2, (x, y) =>
    marble(x, y, 0.45 + 0.55 * edgeness(x, y)),
  );
  const r = rng(23);
  // Flour dusted near the edges, a little in front of the pieces.
  for (let i = 0; i < 26; i++) {
    const x = 30 + r() * (W - 60),
      y = 40 + r() * (H - 80);
    const e = edgeness(x, y);
    if (e < 0.25) continue;
    flour(c, r, x, y, 30 + r() * 50, 0.16 + e * 0.12);
  }
  for (const f of layout.obstacles)
    flour(c, r, f.x + f.w * (0.2 + r() * 0.6), f.y + f.h + 12, 26, 0.12);
  // Sprinkles, crumbs and sugar, mostly near the edges.
  scatter(
    c,
    r,
    0,
    WALL_FOOT,
    W,
    H - WALL_FOOT,
    1300,
    (x, y) => 0.015 + edgeness(x, y) * 0.9,
  );
  // A drip of batter by each mixing bowl.
  for (const f of layout.obstacles)
    if (pieceOf(f) === "bowl") {
      const x = f.x + f.w * 0.82,
        y = f.y + f.h + 10;
      ellipse(c, x + 1, y + 1.5, 9, 4.5);
      c.fillStyle = "rgba(120,80,30,0.2)";
      c.fill();
      ellipse(c, x, y, 9, 4.5);
      c.fillStyle = "#f6d68e";
      c.fill();
      ellipse(c, x + 8, y + 3, 3, 1.8);
      c.fill();
      ellipse(c, x - 3, y - 1.5, 3.5, 1.4);
      c.fillStyle = "rgba(255,255,255,0.7)";
      c.fill();
    }
  // Burners at rest, where the layout puts the vents.
  for (const h of layout.hazards)
    if (h.kind === "vent") burner(c, h.x, h.y, h.radius);
  windowLight(c);
  const pieces = layout.obstacles;
  shadowLayer(
    c,
    (s) => {
      for (const f of pieces) pieceShadow(s, f);
      // The backsplash and the cabinets above it.
      s.fillRect(0, 0, W, WALL_FOOT + SUN.y * 80 + 4);
    },
    0.4,
    14,
    "70,40,40",
  );
  // Contact shade where each piece meets the counter.
  for (const f of pieces) {
    if (pieceOf(f) === "bowl") {
      const B = bowlFrame(f);
      ellipse(c, B.cx + 1, B.groundCy + 1, B.rxf * 1.08, B.rxf * K * 1.1);
      c.fillStyle = "rgba(70,40,30,0.35)";
      c.fill();
    } else if (pieceOf(f) === "cupcake") {
      const U = cupFrame(f);
      ellipse(c, U.cx + 1, U.bottomCy + 1, U.rb * 1.1, U.ryb * 1.7);
      c.fillStyle = "rgba(70,40,30,0.3)";
      c.fill();
    } else contact(c, f.x + 6, f.y + f.h - 1, f.w - 12, 6, 0.32, "70,40,30");
  }
  upstand(c, 0, W);
  contact(c, 0, WALL_FOOT, W, 20, 0.22, "70,40,30");
  // Slab joints where the court meets the counter's sides.
  for (const x of [0.5, W - 2]) {
    c.fillStyle = "rgba(120,95,85,0.4)";
    c.fillRect(x, WALL_FOOT, 1.2, H - WALL_FOOT);
    c.fillStyle = "rgba(255,255,255,0.5)";
    c.fillRect(x + 1.2, WALL_FOOT, 0.8, H - WALL_FOOT);
  }
  // Sunlight from the upper left, warm; the far edges a touch deeper.
  c.save();
  c.globalCompositeOperation = "soft-light";
  const sun = c.createRadialGradient(420, 120, 60, 600, 300, 1100);
  sun.addColorStop(0, "rgba(255,240,205,0.6)");
  sun.addColorStop(1, "rgba(255,240,205,0)");
  c.fillStyle = sun;
  c.fillRect(0, 0, W, H);
  c.restore();
  grade(c, 0, 0, W, H, [255, 232, 200], [190, 120, 130], 0.2);
  vignette(c, 0, 0, W, H, W / 2, H / 2, 600, 1100, [120, 70, 60], 0.1);
}

// ───────────────────────────── blocks ─────────────────────────────

function bowlFrame(f: Rect) {
  const cx = f.x + f.w / 2,
    rx = f.w / 2 - 0.5;
  const rimRy = Math.min(rx * K, f.h * 0.36);
  const rimCy = f.y + rimRy;
  const bottom = f.y + f.h;
  const rxf = rx * 0.44,
    ryf = rxf * K;
  const footH = 7;
  return {
    cx,
    rx,
    rimRy,
    rimCy,
    bottom,
    rxf,
    ryf,
    footH,
    groundCy: bottom - ryf,
  };
}

/** A big ceramic mixing bowl on its foot, full of batter, a whisk resting in it. */
function bowl(c: Ctx, f: Rect) {
  const { cx, rx, rimRy, rimCy, bottom, rxf, ryf, footH } = bowlFrame(f);
  const bodyBottom = bottom - footH + 1;
  // Foot ring.
  drum(
    c,
    cx,
    bottom - ryf - footH - 2,
    bottom - ryf,
    rxf,
    ryf,
    ["#9fdcc9", "#4f9c87"],
    "#6fb9a4",
  );
  // Body: the rim's sides curve round to a broad bottom over the foot.
  const bodyPath = () => {
    c.beginPath();
    c.moveTo(cx - rx, rimCy);
    c.bezierCurveTo(
      cx - rx,
      rimCy + (bodyBottom - rimCy) * 0.72,
      cx - rx * 0.6,
      bodyBottom,
      cx,
      bodyBottom,
    );
    c.bezierCurveTo(
      cx + rx * 0.6,
      bodyBottom,
      cx + rx,
      rimCy + (bodyBottom - rimCy) * 0.72,
      cx + rx,
      rimCy,
    );
    c.closePath();
  };
  bodyPath();
  const g = c.createLinearGradient(cx - rx, 0, cx + rx, 0);
  g.addColorStop(0, "#c9f2e5");
  g.addColorStop(0.3, "#a5e3d1");
  g.addColorStop(0.75, "#76c4ad");
  g.addColorStop(1, "#4d9a85");
  c.fillStyle = g;
  c.fill();
  c.save();
  bodyPath();
  c.clip();
  // Shade toward the foot, bounced light just above it.
  const v = c.createLinearGradient(0, rimCy, 0, bodyBottom);
  v.addColorStop(0, "rgba(255,255,255,0)");
  v.addColorStop(0.75, "rgba(30,80,70,0.25)");
  v.addColorStop(1, "rgba(255,240,220,0.15)");
  c.fillStyle = v;
  c.fillRect(cx - rx, rimCy, rx * 2, bodyBottom - rimCy);
  // A white band with pink dots under the rim.
  const bandY = rimCy + Math.max(7, (bodyBottom - rimCy) * 0.16);
  c.beginPath();
  c.ellipse(cx, bandY - rimRy * 0.15, rx + 2, rimRy, 0, 0.05, Math.PI - 0.05);
  c.strokeStyle = "rgba(255,252,246,0.92)";
  c.lineWidth = 7;
  c.stroke();
  for (let i = 1; i < 14; i++) {
    const a = (i / 14) * Math.PI;
    const dx = cx + Math.cos(a) * (rx + 2),
      dy = bandY - rimRy * 0.15 + Math.sin(a) * rimRy;
    ellipse(c, dx, dy, 1.9 * (0.5 + Math.sin(a) * 0.5), 1.9);
    c.fillStyle = "#f59ab4";
    c.fill();
  }
  // Glaze highlights on the left.
  c.save();
  c.translate(cx - rx * 0.62, rimCy + (bodyBottom - rimCy) * 0.48);
  c.rotate(0.35);
  ellipse(c, 0, 0, 4, (bodyBottom - rimCy) * 0.26);
  c.fillStyle = "rgba(255,255,255,0.55)";
  c.fill();
  ellipse(c, 7, 4, 1.6, (bodyBottom - rimCy) * 0.12);
  c.fillStyle = "rgba(255,255,255,0.4)";
  c.fill();
  c.restore();
  c.restore();
  // Rim.
  ellipse(c, cx, rimCy, rx, rimRy);
  const rg = c.createLinearGradient(
    cx - rx,
    rimCy - rimRy,
    cx + rx,
    rimCy + rimRy,
  );
  rg.addColorStop(0, "#f0fffa");
  rg.addColorStop(0.5, "#c6efe3");
  rg.addColorStop(1, "#8ccfbb");
  c.fillStyle = rg;
  c.fill();
  // Inside: the cream inner wall, then the batter's surface.
  const ix = rx - 5,
    iy = rimRy - 3.5;
  const bx = ix - 2,
    by = iy - 4,
    bcy = rimCy + 7;
  c.save();
  ellipse(c, cx, rimCy, ix, iy);
  c.clip();
  const ig = c.createLinearGradient(0, rimCy - iy, 0, rimCy + iy);
  ig.addColorStop(0, "#f6efe4");
  ig.addColorStop(1, "#ddd0bf");
  c.fillStyle = ig;
  c.fillRect(cx - ix, rimCy - iy, ix * 2, iy * 2);
  ellipse(c, cx, bcy, bx, by);
  const bg = c.createRadialGradient(
    cx - bx * 0.3,
    bcy - by * 0.4,
    2,
    cx,
    bcy,
    bx,
  );
  bg.addColorStop(0, "#fff0c4");
  bg.addColorStop(0.6, "#f8d991");
  bg.addColorStop(1, "#e9bd6c");
  c.fillStyle = bg;
  c.fill();
  // Swirls stirred in.
  c.lineCap = "round";
  for (let k = 0; k < 4; k++) {
    const s = 0.25 + k * 0.17;
    c.beginPath();
    c.ellipse(cx + 3, bcy + 1, bx * s, by * s, 0, 0.4 + k, 0.4 + k + 3.6);
    c.strokeStyle = k % 2 ? "rgba(255,248,225,0.7)" : "rgba(200,140,60,0.3)";
    c.lineWidth = 1.6;
    c.stroke();
  }
  // The inner wall's shade on the batter's left, a gloss on it.
  c.beginPath();
  c.rect(cx - rx, rimCy - rimRy, rx * 2, rimRy * 3);
  c.ellipse(cx + 6, rimCy + 3, ix, iy, 0, 0, Math.PI * 2);
  c.fillStyle = "rgba(120,80,40,0.22)";
  c.fill("evenodd");
  ellipse(c, cx - bx * 0.35, bcy - by * 0.3, bx * 0.22, by * 0.13, -0.15);
  c.fillStyle = "rgba(255,255,255,0.5)";
  c.fill();
  c.restore();
  // Rim lip: lit upper left, a line where it turns in.
  ellipse(c, cx, rimCy, ix + 0.5, iy + 0.4);
  c.strokeStyle = "rgba(60,130,110,0.4)";
  c.lineWidth = 1;
  c.stroke();
  c.beginPath();
  c.ellipse(cx, rimCy, rx - 1, rimRy - 0.8, 0, Math.PI * 0.95, Math.PI * 1.6);
  c.strokeStyle = "rgba(255,255,255,0.95)";
  c.lineWidth = 1.6;
  c.stroke();
  // The whisk: its balloon head lying in the batter, the handle resting on the rim.
  const dipX = cx + rx * 0.08,
    dipY = rimCy + 5;
  const endX = cx + rx * 1.02,
    endY = rimCy - rimRy * 0.6;
  const th = Math.atan2(dipY - endY, dipX - endX);
  const HL = rx * 0.62;
  const hcx = dipX + Math.cos(th) * HL * 0.5,
    hcy = dipY + Math.sin(th) * HL * 0.5;
  // Ripples round the head where it sinks in.
  ellipse(c, hcx, hcy + 2, HL * 0.56, HL * 0.24, th);
  c.fillStyle = "rgba(190,130,50,0.18)";
  c.fill();
  ellipse(c, hcx, hcy + 1, HL * 0.62, HL * 0.3, th);
  c.strokeStyle = "rgba(255,246,220,0.75)";
  c.lineWidth = 1.2;
  c.stroke();
  for (let k = -3; k <= 3; k++) {
    const wd = Math.abs(k) * HL * 0.075 + 0.8;
    ellipse(c, hcx, hcy, HL * 0.5, wd, th);
    c.strokeStyle = "#87909e";
    c.lineWidth = 1.5;
    c.stroke();
    c.beginPath();
    c.ellipse(hcx, hcy, HL * 0.5, wd, th, Math.PI, Math.PI * 2);
    c.strokeStyle = "rgba(255,255,255,0.85)";
    c.lineWidth = 0.7;
    c.stroke();
  }
  // Batter clinging to the head's lower half.
  c.save();
  ellipse(c, hcx, hcy + HL * 0.06, HL * 0.48, HL * 0.16, th);
  c.clip();
  c.fillStyle = "rgba(246,214,140,0.55)";
  c.fillRect(hcx - HL, hcy, HL * 2, HL);
  c.restore();
  // The handle's shadow, then the handle.
  const mid = (t: number): [number, number] => [
    dipX + (endX - dipX) * t,
    dipY + (endY - dipY) * t,
  ];
  c.lineCap = "round";
  c.strokeStyle = "rgba(60,90,70,0.3)";
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(dipX + 3, dipY + 4);
  c.lineTo(endX + 3, endY + 5);
  c.stroke();
  c.strokeStyle = "#c3cad4";
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(dipX, dipY);
  c.lineTo(...mid(0.35));
  c.stroke();
  c.strokeStyle = "#f48fae";
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(...mid(0.35));
  c.lineTo(endX, endY);
  c.stroke();
  c.strokeStyle = "rgba(255,230,238,0.85)";
  c.lineWidth = 2;
  c.beginPath();
  const [hx, hy] = mid(0.38);
  c.moveTo(hx - 1, hy - 2);
  c.lineTo(endX - 2, endY - 2.2);
  c.stroke();
  ellipse(c, endX - 2.5, endY + 0.5, 1.4, 1.2);
  c.fillStyle = "#b05a78";
  c.fill();
}

function cakeFrame(f: Rect) {
  const ins = 3;
  const x0 = f.x + ins,
    x1 = f.x + f.w - ins;
  const by = f.y + f.h - BOARD - 1;
  // The front face is about half the footprint's depth.
  const z = Math.round(Math.min(58, f.h * 0.5));
  const top = f.y + 1;
  return { x0, x1, by, z, top, front: by - z };
}

/** A strawberry half: red heart, pale core, seeds, a green cap. */
function strawberry(c: Ctx, x: number, y: number, s: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  ellipse(c, 1, 1.5, s * 0.8, s * 0.6);
  c.fillStyle = "rgba(120,40,50,0.3)";
  c.fill();
  c.beginPath();
  c.moveTo(0, s);
  c.bezierCurveTo(-s * 1.1, s * 0.2, -s * 0.7, -s * 0.9, 0, -s * 0.55);
  c.bezierCurveTo(s * 0.7, -s * 0.9, s * 1.1, s * 0.2, 0, s);
  const g = c.createLinearGradient(-s, -s, s, s);
  g.addColorStop(0, "#ff7a8a");
  g.addColorStop(1, "#d6304a");
  c.fillStyle = g;
  c.fill();
  ellipse(c, 0, 0, s * 0.35, s * 0.5);
  c.fillStyle = "rgba(255,220,220,0.75)";
  c.fill();
  c.fillStyle = "#fff2b0";
  for (const [sx, sy] of [
    [-0.5, -0.2],
    [0.5, -0.2],
    [-0.35, 0.35],
    [0.35, 0.35],
    [0, 0.7],
  ])
    c.fillRect(sx * s - 0.5, sy * s - 0.5, 1, 1);
  for (let k = -1; k <= 1; k++)
    leaf(c, 0, -s * 0.55, -Math.PI / 2 + k * 0.7, s * 0.6, s * 0.18, "#4fa64a");
  c.restore();
}
function berry(c: Ctx, x: number, y: number, s: number) {
  ellipse(c, x + 0.8, y + 1.2, s, s * 0.85);
  c.fillStyle = "rgba(40,30,70,0.3)";
  c.fill();
  ellipse(c, x, y, s, s * 0.9);
  const g = c.createRadialGradient(x - s * 0.4, y - s * 0.4, 0.3, x, y, s);
  g.addColorStop(0, "#8f8fe0");
  g.addColorStop(1, "#3a3a8a");
  c.fillStyle = g;
  c.fill();
  ellipse(c, x + s * 0.1, y - s * 0.1, s * 0.3, s * 0.25);
  c.fillStyle = "#2a2a60";
  c.fill();
}
function rosette(c: Ctx, x: number, y: number, s: number, col: string) {
  ellipse(c, x + 1.6, y + 2, s, s * 0.75);
  c.fillStyle = "rgba(110,40,60,0.35)";
  c.fill();
  ellipse(c, x, y, s, s * 0.78);
  c.fillStyle = col;
  c.fill();
  c.beginPath();
  c.ellipse(x + s * 0.1, y, s * 0.62, s * 0.46, 0, 0.5, 5.4);
  c.strokeStyle = "rgba(200,150,150,0.45)";
  c.lineWidth = 0.9;
  c.stroke();
  ellipse(c, x - s * 0.35, y - s * 0.3, s * 0.3, s * 0.2);
  c.fillStyle = "rgba(255,255,255,0.9)";
  c.fill();
}

/** A gold cake board: its top face fills the footprint, a thin front edge. */
function cakeBoard(c: Ctx, f: Rect, top: string, edge: [string, string]) {
  c.beginPath();
  c.roundRect(f.x, f.y, f.w, f.h - BOARD + 1, 6);
  const g = c.createLinearGradient(f.x, f.y, f.x + f.w, f.y + f.h);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.25, top);
  g.addColorStop(1, top);
  c.fillStyle = g;
  c.fill();
  const eg = c.createLinearGradient(0, f.y + f.h - BOARD, 0, f.y + f.h);
  eg.addColorStop(0, edge[0]);
  eg.addColorStop(1, edge[1]);
  c.fillStyle = eg;
  c.beginPath();
  c.roundRect(f.x, f.y + f.h - BOARD, f.w, BOARD, [0, 0, 4, 4]);
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.7)";
  c.fillRect(f.x + 3, f.y + f.h - BOARD, f.w - 6, 1);
}

/** A layer cake on a gold board: saturated glaze on top, warm sponge, cream and jam layers in front. */
function cake(c: Ctx, f: Rect, index: number) {
  const r = rng(1200 + index);
  const { x0, x1, by, z, top, front } = cakeFrame(f);
  const w = x1 - x0;
  const [glaze, glazeLit, glazeDark] = GLAZES[index % GLAZES.length];
  cakeBoard(c, f, "#f4d48a", ["#d4a94e", "#9c7430"]);
  // The cake's silhouette, outlined so it pops at phone size.
  const outline = () => {
    c.beginPath();
    c.roundRect(x0, top, w, by - top, [7, 7, 6, 6]);
  };
  outline();
  c.fillStyle = "rgba(80,35,30,0.55)";
  c.lineWidth = 2.4;
  c.strokeStyle = "rgba(80,35,30,0.55)";
  c.stroke();
  // Front face: warm sponge, cream and jam layers, darker toward the foot.
  c.save();
  c.beginPath();
  c.roundRect(x0, front - 4, w, by - front + 4, [0, 0, 6, 6]);
  c.clip();
  const sg = c.createLinearGradient(0, front, 0, by);
  sg.addColorStop(0, "#e8b06a");
  sg.addColorStop(1, "#c98a48");
  c.fillStyle = sg;
  c.fillRect(x0, front - 4, w, by - front + 4);
  const bands: [number, number, string][] = [
    [0.36, 0.47, "#fff1dc"],
    [0.47, 0.53, "#d23556"],
    [0.7, 0.8, "#fff1dc"],
  ];
  for (const [a, b, col] of bands) {
    c.fillStyle = col;
    c.fillRect(x0, front + z * a, w, z * (b - a));
    c.fillStyle = "rgba(120,60,30,0.3)";
    c.fillRect(x0, front + z * b - 0.8, w, 0.8);
  }
  // Crumb texture in the sponge.
  for (let i = 0; i < w * z * 0.05; i++) {
    c.fillStyle = r() < 0.5 ? "rgba(255,230,180,0.35)" : "rgba(150,90,40,0.25)";
    c.fillRect(x0 + r() * w, front + r() * z, 1.2, 1);
  }
  // Rounded corners: lit on the left, shaded on the right.
  const lr = c.createLinearGradient(x0, 0, x1, 0);
  lr.addColorStop(0, "rgba(255,240,215,0.4)");
  lr.addColorStop(0.1, "rgba(255,240,215,0)");
  lr.addColorStop(0.72, "rgba(90,40,20,0)");
  lr.addColorStop(1, "rgba(90,40,20,0.38)");
  c.fillStyle = lr;
  c.fillRect(x0, front - 4, w, z + 4);
  // A strong shade under the glaze lip, a darker base edge.
  const lip = c.createLinearGradient(0, front, 0, front + 10);
  lip.addColorStop(0, "rgba(100,40,30,0.5)");
  lip.addColorStop(1, "rgba(100,40,30,0)");
  c.fillStyle = lip;
  c.fillRect(x0, front, w, 10);
  const base = c.createLinearGradient(0, by - 7, 0, by);
  base.addColorStop(0, "rgba(90,40,20,0)");
  base.addColorStop(1, "rgba(90,40,20,0.55)");
  c.fillStyle = base;
  c.fillRect(x0, by - 7, w, 7);
  c.restore();
  // Top face: glaze, lit from the upper left.
  c.beginPath();
  c.roundRect(x0, top, w, front - top + 1, [7, 7, 0, 0]);
  const tg = c.createLinearGradient(x0, top, x1, front);
  tg.addColorStop(0, glazeLit);
  tg.addColorStop(0.4, glaze);
  tg.addColorStop(1, glazeDark);
  c.fillStyle = tg;
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.75)";
  c.fillRect(x0 + 6, top + 1.2, w * 0.55, 1.4);
  c.fillRect(x0 + 1.5, top + 6, 1.4, (front - top) * 0.5);
  // Drips over the front edge, each with a lit left side and a shaded right.
  for (let x = x0 + 3; x < x1 - 5;) {
    const dw = 5 + r() * 6,
      dl = 4 + r() * z * 0.32;
    const ww = Math.min(dw, x1 - 3 - x);
    c.fillStyle = glazeDark;
    c.beginPath();
    c.roundRect(x, front, ww, dl, [0, 0, ww / 2, ww / 2]);
    c.fill();
    c.fillStyle = glaze;
    c.beginPath();
    c.roundRect(x, front, ww * 0.7, dl - 1, [0, 0, ww / 3, ww / 3]);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.6)";
    c.fillRect(x + 1.2, front + 1, 1.2, Math.max(0, dl - 4));
    x += dw + 3 + r() * 8;
  }
  // The glaze lip: a band along the front edge, a crisp dark line under it.
  c.fillStyle = glazeDark;
  c.fillRect(x0, front - 1, w, 4);
  c.fillStyle = "rgba(255,255,255,0.65)";
  c.fillRect(x0 + 2, front - 1.5, w - 4, 1);
  c.fillStyle = "rgba(80,30,40,0.6)";
  c.fillRect(x0 + 1, front + 3, w - 2, 1.2);
  // Rosettes along the back and front of the top (each casting a small shadow).
  const n = Math.max(3, Math.floor(w / 13));
  for (let i = 0; i < n; i++)
    rosette(c, x0 + 7 + (i * (w - 14)) / (n - 1), top + 5.5, 4.2, "#fffaf2");
  for (let i = 0; i < n; i++)
    rosette(c, x0 + 7 + (i * (w - 14)) / (n - 1), front - 4, 4.6, "#fffaf2");
  // Berries in the middle.
  const my = (top + front) / 2 + 0.5,
    mx = (x0 + x1) / 2;
  const span = Math.max(2, (front - top) / 2 - 11);
  const n2 = Math.max(2, Math.round(w / 34));
  for (let i = 0; i < n2; i++) {
    const t = i / (n2 - 1);
    strawberry(
      c,
      mx + (t - 0.5) * (w - 34),
      my + (r() - 0.5) * span,
      7,
      (r() - 0.5) * 0.8,
    );
  }
  for (let i = 0; i < n2 + 3; i++)
    berry(c, mx + (r() - 0.5) * (w - 24), my + (r() - 0.5) * span * 1.4, 3);
  leaf(c, mx + 4, my - 2, -0.6, 9, 2.6, "#5cba5a", "rgba(220,255,200,0.6)");
}

function cupFrame(f: Rect) {
  const cx = f.x + f.w / 2;
  // A big cupcake: its case's front reaches the footprint's front edge, its
  // frosting the back edge.
  const rt = f.w * 0.46,
    rb = f.w * 0.35;
  const ryb = rb * K * 0.5,
    ryt = rt * K * 0.5;
  const bottomCy = f.y + f.h - ryb - 1;
  const caseH = Math.round(Math.min(f.h * 0.4, f.w * 0.4));
  const topCy = bottomCy - caseH;
  const apex = f.y + 1;
  return { cx, rb, rt, caseH, ryb, ryt, bottomCy, topCy, apex };
}

/** A big cupcake: a pleated paper case, swirled frosting with sprinkles, a cherry. */
function cupcake(c: Ctx, f: Rect, index: number) {
  const r = rng(1500 + index);
  const { cx, rb, rt, ryb, ryt, bottomCy, topCy, apex } = cupFrame(f);
  const papers: [string, string, string][] = [
    ["#ff9cbc", "#ec6693", "#b8406b"],
    ["#86e0c3", "#45b993", "#2a8466"],
    ["#c4a8ff", "#9677e6", "#6a4fb8"],
  ];
  const frostings: [string, string][] = [
    ["#fff7ec", "#e9c9b4"],
    ["#ffd3e1", "#e89ab5"],
    ["#ede2ff", "#b9a4e6"],
  ];
  const [pl, pm, pd] = papers[index % papers.length];
  // Each case colour gets a frosting that stands apart from it.
  const [fl, fd] = frostings[[0, 1, 0][index % 3]];
  // A thin paper doily under it, filling the footprint's width.
  const dcy = bottomCy - 1,
    drx = f.w / 2 - 1,
    dry = Math.min(f.h * 0.2, drx * K * 0.5);
  ellipse(c, cx, dcy, drx, dry);
  c.fillStyle = "rgba(255,255,255,0.9)";
  c.fill();
  c.fillStyle = "#ffffff";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ellipse(
      c,
      cx + Math.cos(a) * (drx - 2),
      dcy + Math.sin(a) * (dry - 1.5),
      2.6,
      2,
    );
    c.fill();
  }
  ellipse(c, cx, dcy, drx, dry);
  c.strokeStyle = "rgba(150,130,170,0.35)";
  c.lineWidth = 0.8;
  c.stroke();
  // The case's shadow on the doily, to the lower right.
  ellipse(c, cx + rb * 0.35, bottomCy + 1.5, rb * 1.15, ryb * 1.9);
  c.fillStyle = "rgba(70,40,80,0.3)";
  c.fill();
  // Pleated case: strips round its front half, lit from the left.
  const N = 16;
  const p = (
    a: number,
    rr: number,
    cy: number,
    ry: number,
  ): [number, number] => [cx - Math.cos(a) * rr, cy + Math.sin(a) * ry];
  const casePath = () => {
    c.beginPath();
    c.moveTo(cx - rt, topCy);
    c.lineTo(cx - rb, bottomCy);
    c.ellipse(cx, bottomCy, rb, ryb, 0, Math.PI, 0, true);
    c.lineTo(cx + rt, topCy);
    c.ellipse(cx, topCy, rt, ryt, 0, 0, Math.PI);
    c.closePath();
  };
  casePath();
  c.strokeStyle = "rgba(70,25,40,0.55)";
  c.lineWidth = 2.4;
  c.stroke();
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI,
      a1 = ((i + 1) / N) * Math.PI;
    const [ax, ay] = p(a0, rt, topCy, ryt),
      [bx, by2] = p(a1, rt, topCy, ryt),
      [qx, qy] = p(a1, rb, bottomCy, ryb),
      [dx, dy] = p(a0, rb, bottomCy, ryb);
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(bx, by2);
    c.lineTo(qx, qy);
    c.lineTo(dx, dy);
    c.closePath();
    const lit = clamp01(0.5 + 0.6 * Math.cos((a0 + a1) / 2 - 0.3 * Math.PI));
    const base =
      lit > 0.5
        ? mix(hex(pm), hex(pl), (lit - 0.5) * 2)
        : mix(hex(pd), hex(pm), lit * 2);
    c.fillStyle = css(i % 2 ? mix(base, [60, 20, 40], 0.12) : base);
    c.fill();
    // A pleat's crest catches the light.
    c.strokeStyle = `rgba(255,255,255,${0.15 + lit * 0.35})`;
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(dx, dy);
    c.stroke();
  }
  // Shade at the case's foot and under the frosting's overhang.
  c.save();
  casePath();
  c.clip();
  const sh = c.createLinearGradient(0, topCy, 0, bottomCy + ryb);
  sh.addColorStop(0, "rgba(70,20,40,0.45)");
  sh.addColorStop(0.3, "rgba(70,20,40,0)");
  sh.addColorStop(0.8, "rgba(70,20,40,0)");
  sh.addColorStop(1, "rgba(70,20,40,0.3)");
  c.fillStyle = sh;
  c.fillRect(cx - rt, topCy - ryt, rt * 2, bottomCy - topCy + ryt * 3);
  c.restore();
  // Frosting: a big swirled dome from the case's rim up to the cherry.
  const crown = apex + 10;
  const baseY = topCy + ryt * 0.4;
  const tiers = 3;
  const domeOutline = () => {
    c.beginPath();
    c.moveTo(cx - rt * 1.04, baseY);
    c.bezierCurveTo(
      cx - rt * 1.1,
      baseY - (baseY - crown) * 0.75,
      cx - rt * 0.45,
      crown - 2,
      cx,
      crown - 2,
    );
    c.bezierCurveTo(
      cx + rt * 0.45,
      crown - 2,
      cx + rt * 1.1,
      baseY - (baseY - crown) * 0.75,
      cx + rt * 1.04,
      baseY,
    );
    c.ellipse(cx, baseY, rt * 1.04, ryt * 1.2, 0, 0, Math.PI);
    c.closePath();
  };
  domeOutline();
  c.strokeStyle = "rgba(90,40,60,0.5)";
  c.lineWidth = 2.4;
  c.stroke();
  domeOutline();
  const dg = c.createRadialGradient(
    cx - rt * 0.45,
    crown + (baseY - crown) * 0.25,
    2,
    cx,
    baseY - (baseY - crown) * 0.3,
    rt * 1.35,
  );
  dg.addColorStop(0, "#ffffff");
  dg.addColorStop(0.4, fl);
  dg.addColorStop(1, fd);
  c.fillStyle = dg;
  c.fill();
  // The swirl's ridges: grooves curving round the dome, lit on their upper edge.
  c.save();
  domeOutline();
  c.clip();
  for (let t = 0; t < tiers; t++) {
    const k = (t + 1) / (tiers + 0.6);
    const y = baseY - (baseY - crown) * k;
    const rx = rt * 1.08 * Math.sqrt(1 - k * k * 0.85);
    c.beginPath();
    c.ellipse(cx, y, rx, (baseY - crown) * 0.17, -0.06, 0.12, Math.PI - 0.12);
    c.strokeStyle = "rgba(120,60,80,0.32)";
    c.lineWidth = 2;
    c.stroke();
    c.beginPath();
    c.ellipse(cx, y - 2, rx, (baseY - crown) * 0.17, -0.06, 0.5, Math.PI - 0.6);
    c.strokeStyle = "rgba(255,255,255,0.6)";
    c.lineWidth = 1.2;
    c.stroke();
  }
  // Shade on the lower right of the dome.
  const ds = c.createLinearGradient(cx - rt, crown, cx + rt, baseY + ryt);
  ds.addColorStop(0.55, "rgba(90,40,70,0)");
  ds.addColorStop(1, "rgba(90,40,70,0.28)");
  c.fillStyle = ds;
  c.fillRect(cx - rt * 1.2, crown - 4, rt * 2.4, baseY - crown + ryt * 2 + 4);
  c.restore();
  // Sprinkles.
  c.lineCap = "round";
  for (let i = 0; i < 30; i++) {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r());
    const sx = cx + Math.cos(a) * d * rt * 0.85,
      sy = crown + (baseY - crown) * (0.5 + Math.sin(a) * d * 0.42);
    sprinkle(
      c,
      sx,
      sy,
      r() * Math.PI,
      3.6,
      1.6,
      SPRINKLES[i % SPRINKLES.length],
    );
  }
  // The cherry and its stem.
  const chy = crown - 3;
  c.strokeStyle = "#5f8a34";
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(cx + 1, chy - 4);
  c.quadraticCurveTo(cx + 3, chy - 11, cx + 9, chy - 12);
  c.stroke();
  ellipse(c, cx + 2.5, chy + 2.5, 6.4, 4.6);
  c.fillStyle = "rgba(120,30,40,0.35)";
  c.fill();
  ellipse(c, cx, chy, 6.4, 6);
  const cg = c.createRadialGradient(cx - 2.2, chy - 2.2, 0.5, cx, chy, 6.6);
  cg.addColorStop(0, "#ff7b86");
  cg.addColorStop(0.6, "#e0283e");
  cg.addColorStop(1, "#8e1024");
  c.fillStyle = cg;
  c.fill();
  ellipse(c, cx - 2.2, chy - 2.4, 1.8, 1.2);
  c.fillStyle = "rgba(255,255,255,0.9)";
  c.fill();
}

function block(c: Ctx, f: Rect, index: number) {
  const p = pieceOf(f);
  if (p === "bowl") bowl(c, f);
  else if (p === "cake") cake(c, f, index);
  else cupcake(c, f, index);
}

// ───────────────────────────── round the court ─────────────────────────────

const STANDS_H = 96,
  BEYOND_H = 192,
  APRON_H = 96;

/** A glass jar of sweets standing on a shelf at y (its foot), centre x. */
function jar(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  w: number,
  h: number,
  kind: number,
) {
  const lidCols = ["#ff9fb8", "#8fd8c2", "#ffd36b", "#b9a2ff"];
  c.fillStyle = "rgba(40,90,80,0.18)";
  c.beginPath();
  c.roundRect(x - w / 2 + 4, y - h + 3, w, h, 5);
  c.fill();
  // Glass.
  c.beginPath();
  c.roundRect(x - w / 2, y - h + 6, w, h - 6, [4, 4, 5, 5]);
  c.fillStyle = "rgba(235,250,250,0.45)";
  c.fill();
  // Contents.
  c.save();
  c.beginPath();
  c.roundRect(x - w / 2 + 2, y - h + 9, w - 4, h - 11, 3);
  c.clip();
  const fill = y - h * (0.55 + r() * 0.25);
  if (kind === 0) {
    // Gumballs.
    for (let yy = y - 3, row = 0; yy > fill; yy -= 4.5, row++)
      for (let xx = x - w / 2 + 3 + (row % 2) * 2.5; xx < x + w / 2; xx += 5) {
        ellipse(c, xx, yy, 2.4, 2.4);
        c.fillStyle = SPRINKLES[(r() * 6) | 0];
        c.fill();
      }
  } else if (kind === 1) {
    // Cookies stacked.
    for (let yy = y - 3; yy > fill; yy -= 3.5) {
      c.fillStyle = r() < 0.5 ? "#d9a35e" : "#c98f4c";
      c.beginPath();
      c.roundRect(x - w / 2 + 2, yy - 3, w - 4, 3.2, 1.5);
      c.fill();
      c.fillStyle = "#6b3f22";
      c.fillRect(x - 4 + r() * 8, yy - 2, 1.4, 1);
    }
  } else if (kind === 2) {
    // Marshmallows.
    for (let yy = y - 4; yy > fill; yy -= 5)
      for (let xx = x - w / 2 + 2; xx < x + w / 2 - 2; xx += 5.5) {
        c.fillStyle = r() < 0.5 ? "#ffd6e2" : "#fff6ee";
        c.beginPath();
        c.roundRect(xx, yy - 4, 5, 4.5, 1.5);
        c.fill();
      }
  } else {
    // Rainbow sprinkles.
    c.fillStyle = "#fff3f6";
    c.fillRect(x - w / 2, fill, w, y - fill);
    c.lineCap = "round";
    for (let i = 0; i < w * (y - fill) * 0.18; i++)
      sprinkle(
        c,
        x - w / 2 + r() * w,
        fill + r() * (y - fill),
        r() * 3,
        2.6,
        1.2,
        SPRINKLES[i % SPRINKLES.length],
      );
  }
  c.restore();
  // Glass shine.
  c.fillStyle = "rgba(255,255,255,0.75)";
  c.fillRect(x - w / 2 + 2.5, y - h + 10, 1.8, h - 16);
  c.fillStyle = "rgba(255,255,255,0.35)";
  c.fillRect(x + w / 2 - 4, y - h + 12, 1.2, h - 20);
  c.strokeStyle = "rgba(90,140,140,0.4)";
  c.lineWidth = 0.8;
  c.beginPath();
  c.roundRect(x - w / 2, y - h + 6, w, h - 6, [4, 4, 5, 5]);
  c.stroke();
  // Lid with a gingham cloth.
  c.fillStyle = lidCols[kind % lidCols.length];
  c.beginPath();
  c.roundRect(x - w / 2 - 1.5, y - h, w + 3, 7, 2);
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.55)";
  for (let xx = x - w / 2; xx < x + w / 2; xx += 4) c.fillRect(xx, y - h, 2, 7);
  c.fillStyle = "rgba(255,255,255,0.7)";
  c.fillRect(x - w / 2, y - h + 0.5, w, 1);
}

/** A utensil hanging from a hook on the rail at (x, y). */
function utensil(c: Ctx, x: number, y: number, kind: number, len: number) {
  c.strokeStyle = BRASS[2];
  c.lineWidth = 1.4;
  c.beginPath();
  c.arc(x, y + 3, 3, -Math.PI / 2, Math.PI / 2);
  c.stroke();
  const top = y + 6;
  const SHADE = "#1d5a4c";
  // Each part twice: its shadow on the tiles, then itself.
  const twice = (draw: (shadow: boolean) => void) => {
    c.save();
    c.translate(3, 2);
    c.globalAlpha = 0.18;
    draw(true);
    c.restore();
    draw(false);
  };
  const handleCol = ["#ff9fb8", "#8fd8c2", "#ffd36b", "#b9a2ff", "#7cc4ff"][
    kind % 5
  ];
  const hl = len * 0.55;
  twice((sh) => {
    c.fillStyle = sh ? SHADE : handleCol;
    c.beginPath();
    c.roundRect(x - 2.2, top, 4.4, hl, 2.2);
    c.fill();
  });
  c.fillStyle = "rgba(255,255,255,0.6)";
  c.fillRect(x - 1.4, top + 2, 1, hl - 4);
  const hy = top + hl;
  const steel = "#c7ced8",
    steelDark = "#8e98a6";
  const k4 = kind % 4;
  if (k4 === 0) {
    // Whisk.
    twice((sh) => {
      for (let k = -2; k <= 2; k++) {
        c.beginPath();
        c.ellipse(
          x,
          hy + len * 0.22,
          Math.abs(k) * 2.4 + 1.2,
          len * 0.24,
          0,
          0,
          Math.PI * 2,
        );
        c.strokeStyle = sh ? SHADE : steelDark;
        c.lineWidth = 1;
        c.stroke();
      }
    });
  } else if (k4 === 1) {
    // Ladle.
    twice((sh) => {
      c.fillStyle = sh ? SHADE : steel;
      c.fillRect(x - 1, hy, 2, len * 0.25);
      ellipse(c, x, hy + len * 0.36, 7, 6);
      c.fill();
    });
    ellipse(c, x - 2, hy + len * 0.33, 2.5, 2);
    c.fillStyle = "rgba(255,255,255,0.8)";
    c.fill();
  } else if (k4 === 2) {
    // Silicone spatula.
    twice((sh) => {
      c.fillStyle = sh ? SHADE : handleCol;
      c.beginPath();
      c.roundRect(x - 6, hy, 12, len * 0.42, [2, 2, 6, 6]);
      c.fill();
    });
    c.fillStyle = "rgba(255,255,255,0.45)";
    c.fillRect(x - 4.5, hy + 2, 1.5, len * 0.32);
  } else {
    // Slotted spoon.
    twice((sh) => {
      c.fillStyle = sh ? SHADE : steel;
      c.fillRect(x - 1, hy, 2, len * 0.15);
      ellipse(c, x, hy + len * 0.3, 5.5, len * 0.16);
      c.fill();
    });
    c.fillStyle = steelDark;
    for (let k = 0; k < 3; k++)
      c.fillRect(x - 0.6, hy + len * 0.22 + k * 3.2, 1.2, 2);
  }
}

/** The backsplash: glossy tiles, shelves of sweet jars, a rolling pin, utensils on a rail. */
function stands(c: Ctx) {
  const r = rng(91);
  c.save();
  c.translate(0, STANDS_H); // world y from here (−96..0)
  tiles(c, 0, W, -STANDS_H, 0);
  // Shelves.
  const SH = -54;
  for (const [x0, x1] of [
    [70, 620],
    [980, 1530],
  ] as const) {
    let x = x0 + 22;
    let k = x0 > 800 ? 2 : 0;
    while (x < x1 - 24) {
      if (x0 < 800 && x > 440 && x < 520) {
        // A rolling pin lying along the shelf.
        const py = SH - 5;
        c.fillStyle = "rgba(40,90,80,0.2)";
        c.beginPath();
        c.roundRect(x + 3, py - 2, 92, 9, 4);
        c.fill();
        const g = c.createLinearGradient(0, py - 5, 0, py + 5);
        g.addColorStop(0, OAK[0]);
        g.addColorStop(0.5, OAK[1]);
        g.addColorStop(1, OAK[2]);
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(x + 14, py - 5, 64, 10, 3);
        c.fill();
        c.beginPath();
        c.roundRect(x, py - 2.5, 16, 5, 2.5);
        c.roundRect(x + 76, py - 2.5, 16, 5, 2.5);
        c.fill();
        c.fillStyle = "rgba(255,255,255,0.5)";
        c.fillRect(x + 16, py - 3.5, 60, 1.2);
        x += 104;
        continue;
      }
      const w = 18 + r() * 10,
        h = 22 + r() * 14;
      jar(c, r, x + w / 2, SH, w, h, k++ % 4);
      x += w + 10 + r() * 14;
    }
    // The shelf board: lit top, oak front, brackets.
    c.fillStyle = "rgba(40,90,80,0.25)";
    c.fillRect(x0 + 4, SH + 8, x1 - x0, 7);
    c.fillStyle = OAK[0];
    c.fillRect(x0, SH, x1 - x0, 3);
    const fg = c.createLinearGradient(0, SH + 3, 0, SH + 9);
    fg.addColorStop(0, OAK[1]);
    fg.addColorStop(1, OAK[2]);
    c.fillStyle = fg;
    c.fillRect(x0, SH + 3, x1 - x0, 6);
    c.fillStyle = "rgba(255,255,255,0.6)";
    c.fillRect(x0, SH, x1 - x0, 0.8);
    for (const bx of [x0 + 30, x1 - 34]) {
      c.fillStyle = OAK[2];
      c.beginPath();
      c.moveTo(bx, SH + 9);
      c.lineTo(bx + 4, SH + 9);
      c.lineTo(bx + 4, SH + 24);
      c.quadraticCurveTo(bx + 3, SH + 13, bx - 8, SH + 9);
      c.closePath();
      c.fill();
    }
    // A small rail under the shelf with measuring cups and a utensil or two.
    const ry = SH + 16;
    c.fillStyle = BRASS[1];
    c.fillRect(x0 + 60, ry, x1 - x0 - 120, 2.2);
    c.fillStyle = BRASS[0];
    c.fillRect(x0 + 60, ry, x1 - x0 - 120, 0.8);
    for (let i = 0, cx = x0 + 90; cx < x1 - 80; cx += 58, i++) {
      if (i % 3 === 2) {
        utensil(c, cx, ry, i, 26);
        continue;
      }
      c.strokeStyle = BRASS[2];
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(cx, ry + 3, 2.5, -Math.PI / 2, Math.PI / 2);
      c.stroke();
      const s = 7 + (i % 3) * 1.6;
      const col = ["#ff9fb8", "#8fd8c2", "#ffd36b", "#b9a2ff"][i % 4];
      c.fillStyle = "rgba(40,90,80,0.18)";
      c.beginPath();
      c.roundRect(cx - s + 3, ry + 8, s * 2, s * 1.3, [1, 1, s * 0.8, s * 0.8]);
      c.fill();
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(cx - s, ry + 6, s * 2, s * 1.3, [1, 1, s * 0.8, s * 0.8]);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.55)";
      c.fillRect(cx - s + 2, ry + 7, 1.6, s);
      c.fillStyle = col;
      c.fillRect(cx - 1, ry + 4, 2, 3);
    }
  }
  // The middle: a rail of big utensils and an oven mitt.
  const RY = -84;
  c.fillStyle = "rgba(40,90,80,0.2)";
  c.fillRect(672, RY + 3, 260, 3);
  const rg = c.createLinearGradient(0, RY, 0, RY + 3);
  rg.addColorStop(0, BRASS[0]);
  rg.addColorStop(1, BRASS[2]);
  c.fillStyle = rg;
  c.fillRect(670, RY, 260, 3);
  for (const x of [668, 932]) {
    ellipse(c, x, RY + 1.5, 3.5, 3.5);
    c.fillStyle = BRASS[1];
    c.fill();
  }
  [0, 1, 2, 3, 0].forEach((kind, i) =>
    utensil(c, 700 + i * 42, RY, kind, 58 + (i % 2) * 8),
  );
  const mx = 905,
    my = RY + 4;
  c.fillStyle = "rgba(40,90,80,0.2)";
  c.beginPath();
  c.roundRect(mx - 9, my + 6, 22, 40, 8);
  c.fill();
  c.fillStyle = "#ffb3c8";
  c.beginPath();
  c.roundRect(mx - 12, my + 3, 22, 40, [5, 5, 10, 10]);
  c.fill();
  ellipse(c, mx - 13, my + 24, 5, 8, -0.4);
  c.fill();
  c.fillStyle = "#fff4f6";
  c.fillRect(mx - 12, my + 3, 22, 6);
  c.fillStyle = "rgba(255,255,255,0.5)";
  for (let yy = my + 12; yy < my + 40; yy += 6)
    c.fillRect(mx - 10, yy, 18, 1.5);
  // The tiles' foot in shade, the window's light on them.
  const foot = c.createLinearGradient(0, -14, 0, 0);
  foot.addColorStop(0, "rgba(40,90,80,0)");
  foot.addColorStop(1, "rgba(40,90,80,0.18)");
  c.fillStyle = foot;
  c.fillRect(0, -14, W, 14);
  glow(c, 760, -60, 260, 50, [255, 245, 220], 0.12);
  c.restore();
}

/** Upper wall: pink cabinets either side of a sunny window with a potted herb. */
function beyond(c: Ctx) {
  const r = rng(61);
  c.save();
  c.translate(0, STANDS_H + BEYOND_H); // world y (−288..−96)
  const T = -STANDS_H - BEYOND_H;
  const CB = -150;
  c.fillStyle = "#fbeed6";
  c.fillRect(0, T, W, BEYOND_H);
  tiles(c, 0, W, CB, -STANDS_H);
  upperCabinets(c, 0, 560, T, CB);
  upperCabinets(c, 1040, W, T, CB);
  // The window.
  const wx0 = 600,
    wx1 = 1000,
    wy0 = T + 14,
    wy1 = CB + 2;
  c.fillStyle = "#fffaf2";
  c.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
  const gx0 = wx0 + 10,
    gx1 = wx1 - 10,
    gy0 = wy0 + 10,
    gy1 = wy1 - 8;
  const sky = c.createLinearGradient(0, gy0, 0, gy1);
  sky.addColorStop(0, SKY[0]);
  sky.addColorStop(1, SKY[1]);
  c.fillStyle = sky;
  c.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
  c.save();
  c.beginPath();
  c.rect(gx0, gy0, gx1 - gx0, gy1 - gy0);
  c.clip();
  glow(c, gx0 + 40, gy0 + 20, 120, 80, [255, 250, 210], 0.6);
  for (const [x, y, s] of [
    [700, T + 50, 22],
    [860, T + 42, 18],
    [935, T + 72, 14],
  ] as const) {
    for (let k = 0; k < 5; k++) {
      ellipse(
        c,
        x + (k - 2) * s * 0.55,
        y + Math.abs(k - 2) * 2,
        s * (0.7 - Math.abs(k - 2) * 0.1),
        s * 0.45,
      );
      c.fillStyle = "rgba(255,255,255,0.9)";
      c.fill();
    }
  }
  for (let i = 0; i < 60; i++) {
    const x = gx0 + r() * (gx1 - gx0),
      y = gy1 - 4 - r() * 26,
      s = 8 + r() * 12;
    ellipse(c, x, y, s, s * 0.8);
    c.fillStyle = ["#7cc46a", "#93d47c", "#62ad58", "#a8de8c"][i % 4];
    c.fill();
  }
  c.restore();
  // Mullions and the frame's inner shade.
  c.fillStyle = "#fffaf2";
  c.fillRect((wx0 + wx1) / 2 - 4, gy0, 8, gy1 - gy0);
  c.fillRect(gx0, (gy0 + gy1) / 2 - 3, gx1 - gx0, 6);
  c.fillStyle = "rgba(120,90,70,0.25)";
  c.fillRect(gx0, gy0, gx1 - gx0, 2);
  c.fillRect(gx0, gy0, 2, gy1 - gy0);
  // Sill.
  c.fillStyle = "#fffdf8";
  c.fillRect(wx0 - 12, wy1 - 6, wx1 - wx0 + 24, 6);
  c.fillStyle = "#e5d8c6";
  c.fillRect(wx0 - 12, wy1, wx1 - wx0 + 24, 5);
  c.fillStyle = "rgba(90,70,60,0.25)";
  c.fillRect(wx0 - 10, wy1 + 5, wx1 - wx0 + 20, 4);
  // Café curtains, lemon gingham, tied back.
  for (const side of [-1, 1]) {
    const x = side < 0 ? wx0 - 14 : wx1 + 14;
    c.save();
    c.beginPath();
    c.moveTo(x, wy0 - 4);
    c.lineTo(x - side * 62, wy0 - 4);
    c.quadraticCurveTo(x - side * 30, wy0 + 60, x - side * 18, wy1 - 18);
    c.lineTo(x, wy1 - 14);
    c.closePath();
    c.fillStyle = "#fff0b5";
    c.fill();
    c.clip();
    c.fillStyle = "rgba(240,190,80,0.35)";
    for (
      let xx = Math.min(x, x - side * 62);
      xx < Math.max(x, x - side * 62);
      xx += 8
    )
      c.fillRect(xx, wy0 - 4, 4, wy1 - wy0);
    for (let yy = wy0 - 4; yy < wy1; yy += 8) c.fillRect(x - 70, yy, 140, 4);
    c.fillStyle = "rgba(120,90,40,0.15)";
    c.fillRect(side < 0 ? x - 6 : x, wy0, 6, wy1 - wy0);
    c.restore();
    c.fillStyle = "#ff9fb8";
    c.fillRect(side < 0 ? x - 26 : x + 4, wy0 + 74, 22, 5);
  }
  // Valance with scallops.
  c.fillStyle = "#ffb3c8";
  c.fillRect(wx0 - 20, wy0 - 10, wx1 - wx0 + 40, 12);
  for (let x = wx0 - 14; x < wx1 + 20; x += 12) {
    ellipse(c, x, wy0 + 2, 6, 5);
    c.fill();
  }
  c.fillStyle = "rgba(255,255,255,0.5)";
  c.fillRect(wx0 - 20, wy0 - 9, wx1 - wx0 + 40, 1.5);
  // A potted basil and a little succulent on the sill.
  const pot = (x: number, w: number, h: number, col: [string, string]) => {
    const y = wy1 - 6;
    c.fillStyle = "rgba(90,70,60,0.2)";
    c.beginPath();
    c.ellipse(x + 4, y, w * 0.7, 3, 0, 0, Math.PI * 2);
    c.fill();
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, col[0]);
    g.addColorStop(1, col[1]);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - w / 2, y - h);
    c.lineTo(x + w / 2, y - h);
    c.lineTo(x + w * 0.38, y);
    c.lineTo(x - w * 0.38, y);
    c.closePath();
    c.fill();
    c.fillRect(x - w / 2 - 2, y - h - 3, w + 4, 5);
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.fillRect(x - w / 2 - 1, y - h - 3, w + 2, 1.2);
    return y - h - 3;
  };
  const by = pot(680, 30, 20, ["#f29a6e", "#c0623e"]);
  // Basil: stems with pairs of broad, cupped leaves.
  for (let i = 0; i < 18; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 2.4;
    const d = 6 + r() * 16;
    const lx = 680 + Math.cos(a) * d * 0.9,
      ly = by - 2 + Math.sin(a) * d;
    leaf(
      c,
      lx,
      ly,
      a + (r() - 0.5) * 0.8,
      9 + r() * 5,
      5.5,
      ["#3f8f3a", "#55a84a", "#2f7a30", "#6cbd58"][i % 4],
      "rgba(220,255,200,0.45)",
      0.02,
    );
  }
  const sy2 = pot(930, 24, 14, ["#c9b6f2", "#9580c8"]);
  for (let i = 0; i < 9; i++)
    leaf(
      c,
      930,
      sy2 + 2,
      -Math.PI / 2 + (i - 4) * 0.32,
      10 + (4 - Math.abs(i - 4)) * 1.6,
      3.2,
      i % 2 ? "#8cc7a0" : "#a9d8b5",
      undefined,
      0.02,
    );
  glow(c, 800, (wy0 + wy1) / 2, 320, 90, [255, 245, 215], 0.12);
  c.restore();
}

/** A folded gingham tea towel draped over the counter's front edge. */
function teaTowel(c: Ctx, x: number, w: number) {
  const top = FRONT.edge,
    bottom = FRONT.edge + 86;
  const shape = (dx: number, dy: number) => {
    c.beginPath();
    c.moveTo(x + dx, top + dy);
    c.lineTo(x + w + dx, top + dy);
    c.lineTo(x + w + 3 + dx, bottom - 4 + dy);
    c.quadraticCurveTo(
      x + w * 0.75 + dx,
      bottom + 2 + dy,
      x + w * 0.5 + dx,
      bottom - 2 + dy,
    );
    c.quadraticCurveTo(
      x + w * 0.25 + dx,
      bottom - 6 + dy,
      x - 3 + dx,
      bottom - 1 + dy,
    );
    c.closePath();
  };
  shape(7, 4);
  c.fillStyle = "rgba(90,30,50,0.28)";
  c.fill();
  shape(0, 0);
  c.fillStyle = "#fff4f1";
  c.fill();
  c.save();
  shape(0, 0);
  c.clip();
  c.fillStyle = "rgba(255,120,120,0.32)";
  for (let xx = x - 4; xx < x + w + 4; xx += 10)
    c.fillRect(xx, top, 5, bottom - top + 6);
  for (let yy = top; yy < bottom + 6; yy += 10) c.fillRect(x - 4, yy, w + 8, 5);
  // A border stripe near the hem.
  c.fillStyle = "rgba(240,90,110,0.6)";
  c.fillRect(x - 4, bottom - 18, w + 10, 3);
  c.fillRect(x - 4, bottom - 13, w + 10, 1.5);
  // Its fold over the bullnose: lit on top, shade below; two creases.
  const fg = c.createLinearGradient(0, top, 0, top + 20);
  fg.addColorStop(0, "rgba(255,255,255,0.55)");
  fg.addColorStop(0.5, "rgba(255,255,255,0)");
  fg.addColorStop(1, "rgba(120,40,60,0.25)");
  c.fillStyle = fg;
  c.fillRect(x - 4, top, w + 8, 20);
  for (const k of [0.34, 0.68]) {
    c.fillStyle = "rgba(120,40,60,0.2)";
    c.fillRect(x + w * k, top + 18, 2, bottom - top - 20);
    c.fillStyle = "rgba(255,255,255,0.4)";
    c.fillRect(x + w * k - 1.5, top + 18, 1.2, bottom - top - 20);
  }
  const side = c.createLinearGradient(x, 0, x + w, 0);
  side.addColorStop(0, "rgba(255,255,255,0.15)");
  side.addColorStop(1, "rgba(120,40,60,0.2)");
  c.fillStyle = side;
  c.fillRect(x - 4, top, w + 10, bottom - top + 6);
  c.restore();
}

/** In front: the counter's rounded edge, a tea towel draped over it, cupboards below. */
function apron(c: Ctx) {
  c.save();
  c.translate(0, -H); // world y (900..996)
  counterFront(c, 0, W, H + APRON_H);
  teaTowel(c, 1130, 86);
  c.restore();
}

function woodenSpoon(c: Ctx, x0: number, y0: number, x1: number, y1: number) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  c.lineCap = "round";
  c.strokeStyle = OAK[2];
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
  c.strokeStyle = OAK[1];
  c.lineWidth = 7;
  c.stroke();
  c.strokeStyle = "rgba(255,240,210,0.6)";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x0 + 10, y0 - 7);
  c.lineTo(x1, y1 - 3);
  c.stroke();
  const bx = x0 - 10 * Math.cos(a),
    by = y0 - 10 * Math.sin(a);
  ellipse(c, bx, by, 24, 14, a);
  const g = c.createRadialGradient(bx - 8, by - 6, 2, bx, by, 24);
  g.addColorStop(0, OAK[0]);
  g.addColorStop(1, OAK[2]);
  c.fillStyle = g;
  c.fill();
  ellipse(c, bx - 2 * Math.cos(a), by - 2 * Math.sin(a), 16, 8.5, a);
  c.fillStyle = "rgba(120,70,30,0.3)";
  c.fill();
}
function spatula(c: Ctx, x0: number, y0: number, x1: number, y1: number) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  c.lineCap = "round";
  c.strokeStyle = "#e9e3dc";
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(x0 + 10 * Math.cos(a), y0 + 10 * Math.sin(a));
  c.lineTo(x1, y1);
  c.stroke();
  c.strokeStyle = "rgba(255,255,255,0.9)";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x0 + 16 * Math.cos(a), y0 + 16 * Math.sin(a) - 2.5);
  c.lineTo(x1, y1 - 2.5);
  c.stroke();
  c.save();
  c.translate(x0, y0);
  c.rotate(a);
  c.beginPath();
  c.roundRect(-30, -13, 40, 26, [12, 4, 4, 12]);
  c.fillStyle = "#8fd8c2";
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.45)";
  c.fillRect(-24, -9, 28, 3);
  c.restore();
}
function eggShell(c: Ctx, x: number, y: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(1.4, 1.4);
  c.beginPath();
  c.moveTo(-14, 0);
  for (let i = 0; i <= 8; i++) c.lineTo(-14 + i * 3.5, i % 2 ? -3 : 2);
  c.quadraticCurveTo(16, 12, 0, 12);
  c.quadraticCurveTo(-16, 12, -14, 0);
  c.closePath();
  const g = c.createLinearGradient(-14, -4, 14, 12);
  g.addColorStop(0, "#fffaf2");
  g.addColorStop(1, "#e8d6c0");
  c.fillStyle = g;
  c.fill();
  c.beginPath();
  c.moveTo(-12, 0);
  for (let i = 0; i <= 7; i++) c.lineTo(-12 + i * 3.4, i % 2 ? -2 : 2);
  c.quadraticCurveTo(0, 6, -12, 0);
  c.fillStyle = "#fff6e0";
  c.fill();
  c.restore();
}
function tippedJar(c: Ctx, r: () => number, x: number, y: number) {
  c.lineCap = "round";
  for (let i = 0; i < 160; i++) {
    const a = Math.PI * 0.85 + (r() - 0.5) * 1.3,
      d = 26 + Math.sqrt(r()) * 70;
    sprinkle(
      c,
      x + Math.cos(a) * d,
      y + Math.sin(a) * d * K,
      r() * 3,
      5,
      2,
      SPRINKLES[i % SPRINKLES.length],
    );
  }
  c.save();
  c.translate(x, y);
  c.rotate(0.3);
  c.beginPath();
  c.roundRect(-30, -14, 56, 28, 8);
  c.fillStyle = "rgba(235,250,250,0.6)";
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = "#fff3f6";
  c.fillRect(-30, 2, 56, 14);
  for (let i = 0; i < 60; i++)
    sprinkle(
      c,
      -28 + r() * 52,
      2 + r() * 12,
      r() * 3,
      4,
      1.6,
      SPRINKLES[i % SPRINKLES.length],
    );
  c.restore();
  c.fillStyle = "rgba(255,255,255,0.8)";
  c.fillRect(-24, -10, 40, 2.4);
  c.strokeStyle = "rgba(90,140,140,0.5)";
  c.lineWidth = 1;
  c.beginPath();
  c.roundRect(-30, -14, 56, 28, 8);
  c.stroke();
  c.restore();
  // The lid, rolled off beside it.
  ellipse(c, x + 46, y + 22, 13, 8);
  c.fillStyle = "#ffd36b";
  c.fill();
  ellipse(c, x + 44, y + 20, 8, 4.5);
  c.fillStyle = "rgba(255,255,255,0.5)";
  c.fill();
}

/** Round everything: the counter running on to the sides, the wall above, the cupboards and floor below. */
function surround(c: Ctx) {
  const SR = { x: -800, y: -288, w: 3200, h: 288 + 900 + 96 + 800 };
  const r = rng(17);
  c.save();
  c.translate(-SR.x, -SR.y); // world coordinates from here
  const L = SR.x,
    R = SR.x + SR.w,
    B = SR.y + SR.h;
  // The counter's marble to the sides (a little under the court's edge, so no gap shows).
  const sides = [
    [L, 8],
    [W - 8, R],
  ] as const;
  for (const [x0, x1] of sides) {
    texture(c, x0, 0, x1 - x0, H, 6, (x, y) => marble(x, y, 1, 2.6));
    // The floor's own warm grade, so the marble matches across the joint.
    c.fillStyle = "rgba(150,95,80,0.07)";
    c.fillRect(x0, 0, x1 - x0, H);
  }
  // Flour, sprinkles and crumbs beside the court.
  for (const [x0, x1] of sides) {
    for (let i = 0; i < 12; i++) {
      const x = x0 + r() * (x1 - x0),
        y = 50 + r() * (H - 100);
      if (x > -30 && x < W + 30) continue;
      flour(c, r, x, y, 40 + r() * 60, 0.2);
    }
    scatter(c, r, x0, WALL_FOOT, x1 - x0, H - WALL_FOOT - 4, 900, (x) =>
      clamp01(1 - (x < 0 ? -x : x - W) / 500),
    );
  }
  shadowLayer(
    c,
    (s) => {
      s.fillRect(L, 0, -L + 8, WALL_FOOT + 10);
      s.fillRect(W - 8, 0, R - W + 8, WALL_FOOT + 10);
      s.lineCap = "round";
      s.lineWidth = 9;
      s.beginPath();
      s.moveTo(-250 + 6, 300 + 3);
      s.lineTo(-80 + 6, 220 + 3);
      s.stroke();
      ellipse(s, -258 + 6, 305 + 4, 24, 14, -0.45);
      s.fill();
      s.lineWidth = 8;
      s.beginPath();
      s.moveTo(1700 + 6, 560 + 3);
      s.lineTo(1860 + 6, 470 + 3);
      s.stroke();
      ellipse(s, 1690 + 5, 566 + 3, 20, 14, -0.5);
      s.fill();
      for (const [x, y] of [
        [-120, 660],
        [-170, 700],
        [1750, 740],
      ] as const) {
        ellipse(s, x + 5, y + 9, 21, 13);
        s.fill();
      }
      ellipse(s, 1790 + 6, 190 + 6, 34, 16, 0.3);
      s.fill();
    },
    0.32,
    10,
    "70,40,40",
  );
  // The wall above it.
  for (const [x0, x1] of sides) {
    c.fillStyle = "#fbeed6";
    c.fillRect(x0, SR.y, x1 - x0, 288);
    tiles(c, x0, x1, -150, 0);
    upperCabinets(c, x0, x1, SR.y, -150);
    upstand(c, x0, x1);
  }
  // The counter's front, cupboards and the kitchen floor below.
  counterFront(c, L, R, B);
  woodenSpoon(c, -250, 300, -80, 220);
  spatula(c, 1700, 560, 1860, 470);
  eggShell(c, -120, 660, 0.3);
  eggShell(c, -170, 700, -0.6);
  eggShell(c, 1750, 740, 2.6);
  tippedJar(c, r, 1790, 190);
  // The kitchen darkens away from the court.
  const far = (x: number, y: number) =>
    Math.hypot(Math.max(0, -x, x - W), Math.max(0, y - (H + APRON_H)));
  texture(c, L, SR.y, SR.w, SR.h, 8, (x, y) => [
    48,
    28,
    30,
    Math.round(clamp01((far(x, y) - 200) / 520) * 0.82 * 255),
  ]);
  c.restore();
}

export const SWEET_KITCHEN: CourtArt = {
  floor,
  block: (c, f, i) => block(c, f, i),
  stands,
  apron,
  beyond,
  surround,
};
export const KITCHEN_PIECE = { pieceOf };
