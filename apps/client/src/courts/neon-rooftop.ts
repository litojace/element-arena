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
  poly,
  shadowLayer,
  boxShadow,
  contact,
  glow,
  blob,
  texture,
  grade,
  vignette,
  clamp01,
} from "./kit";

/**
 * Neon Rooftop: a flat city roof on a rainy night. The floor is wet concrete
 * pavers on a membrane: seams, patches, drains, puddles holding the neon
 * (pink, cyan, a little warm yellow), painted safety lines, cables, bolted
 * plates, grime and rain. The two electric rails lie in steel channels with
 * copper conductors on insulators, hazard stripes on their lips and a
 * junction box with a warning light at each end. The cover is a rooftop
 * water tank on its steel stand in the middle and four AC units.
 *
 * Behind, a brick parapet with big neon signs standing on the roof, water
 * towers and antennas, then the city: a middle row of towers with lit
 * windows and blade signs, a far skyline in the rain haze, clouds lit from
 * below. In front, the parapet's outer face and the building's facade drop
 * to the street, its car lights streaking; neighbouring rooftops on both
 * sides, across dark alleys strung with lights.
 *
 * Everything round the court (stands, beyond, apron, surround) is painted in
 * world coordinates by shared functions, so the strips meet without seams.
 * The neon is the key light (pink from the left, cyan from the right); the
 * shadows keep the kit's light direction and ground squash.
 */

// ── palette ──
const PINK: RGB = [255, 58, 168];
const CYAN: RGB = [38, 226, 255];
const AMBER: RGB = [255, 190, 64];
const VIOLET: RGB = [168, 96, 255];
const RED: RGB = [255, 54, 60];
const WARM: RGB = [255, 206, 140];
const WHITE: RGB = [255, 255, 255];
/** Night shade (shadows, the dark in corners). */
const NIGHT: RGB = [8, 6, 20];

/** The roof's concrete pavers: cool slate, kept mid-toned so every fighter reads. */
const FLOOR: RGB[] = [
  hex("#2f3146"),
  hex("#40435b"),
  hex("#53576f"),
  hex("#676b85"),
  hex("#7c809b"),
  hex("#9397b1"),
];
/** Bitumen membrane (the roof's edges, the neighbours' roofs). */
const TAR: RGB[] = [
  hex("#16151f"),
  hex("#23222f"),
  hex("#323142"),
  hex("#454458"),
  hex("#5c5b70"),
];
/** Galvanised steel (AC units, coping, junction boxes). */
const STEEL: RGB[] = [
  hex("#1e2230"),
  hex("#353b4e"),
  hex("#525a70"),
  hex("#737d94"),
  hex("#97a1b6"),
  hex("#c3cbdb"),
];
/** Wet brick (the parapet and the facades). */
const BRICK: RGB[] = [
  hex("#1c1220"),
  hex("#2e1a26"),
  hex("#46242e"),
  hex("#5e3238"),
  hex("#784448"),
];
/** The far city's haze. */
const HAZE: RGB = hex("#3a2c5e");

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
/** A random sequence from any integer seed (well mixed, so neighbouring seeds don't agree). */
const srng = (n: number) => rng(Math.floor(hash(n, 7, 3) * 4e9) + 1);
const pick = <T>(list: readonly T[], t: number) =>
  list[Math.min(list.length - 1, Math.floor(t * list.length))];

/** The backdrop's texture cells are multiplied by this (coarser in the half-density surround). */
let cell = 1;
/** Far out in the surround (dark, half density): only the big shapes. */
let sparse = false;

// ───────────────────────────── neon ─────────────────────────────

/**
 * A small stroke font for the signs and stencils: each glyph is polylines in
 * a 4 × 6 box (y down), so the letters are bent tubes and look the same on
 * every device (no font files).
 */
const FONT: Record<string, number[][]> = {
  A: [
    [0, 6, 2, 0, 4, 6],
    [0.7, 4, 3.3, 4],
  ],
  B: [[0, 3, 3, 3, 4, 2, 4, 1, 3, 0, 0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3]],
  C: [[4, 1, 3, 0, 1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5]],
  D: [[0, 0, 2.4, 0, 4, 1.6, 4, 4.4, 2.4, 6, 0, 6, 0, 0]],
  E: [
    [4, 0, 0, 0, 0, 6, 4, 6],
    [0, 3, 3, 3],
  ],
  H: [
    [0, 0, 0, 6],
    [4, 0, 4, 6],
    [0, 3, 4, 3],
  ],
  K: [
    [0, 0, 0, 6],
    [4, 0, 0, 3.6],
    [1.4, 2.6, 4, 6],
  ],
  L: [[0, 0, 0, 6, 4, 6]],
  M: [[0, 6, 0, 0, 2, 3.4, 4, 0, 4, 6]],
  N: [[0, 6, 0, 0, 4, 6, 4, 0]],
  O: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]],
  P: [[0, 6, 0, 0, 3, 0, 4, 1, 4, 2, 3, 3, 0, 3]],
  R: [
    [0, 6, 0, 0, 3, 0, 4, 1, 4, 2, 3, 3, 0, 3],
    [2, 3, 4, 6],
  ],
  T: [
    [0, 0, 4, 0],
    [2, 0, 2, 6],
  ],
  "1": [
    [1, 1, 2, 0, 2, 6],
    [1, 6, 3, 6],
  ],
  "2": [[0, 1, 1, 0, 3, 0, 4, 1, 4, 2, 0, 6, 4, 6]],
  "3": [
    [0, 0.6, 1, 0, 3, 0, 4, 1, 4, 2, 3, 3, 1.6, 3],
    [3, 3, 4, 4, 4, 5, 3, 6, 1, 6, 0, 5.4],
  ],
  "4": [[3, 6, 3, 0, 0, 4, 4, 4]],
};
const GAP = 0.24;
/** How wide `text` is at glyph height `size`. */
const textWidth = (text: string, size: number) =>
  text.length * (size * (4 / 6)) + (text.length - 1) * size * GAP;
/** Each glyph of `text` as its own path, its top-left at (x, y). */
function glyphs(text: string, x: number, y: number, size: number) {
  const s = size / 6;
  const out: Path2D[] = [];
  for (const ch of text) {
    const p = new Path2D();
    for (const line of FONT[ch] ?? []) {
      for (let i = 0; i < line.length; i += 2)
        if (i) p.lineTo(x + line[i] * s, y + line[i + 1] * s);
        else p.moveTo(x + line[i] * s, y + line[i + 1] * s);
    }
    out.push(p);
    x += 4 * s + size * GAP;
  }
  return out;
}

/** A neon tube along `p`: its bloom, the coloured glass and the white-hot core. `on` 0 is an unlit tube. */
function neon(c: Ctx, p: Path2D, col: RGB, lw: number, on = 1) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  if (on > 0) {
    c.globalCompositeOperation = "lighter";
    for (const [k, a] of [
      [8, 0.05],
      [4.4, 0.12],
      [2.3, 0.28],
    ] as const) {
      c.strokeStyle = css(col, a * on);
      c.lineWidth = lw * k;
      c.stroke(p);
    }
    c.globalCompositeOperation = "source-over";
    c.strokeStyle = css(mix(col, WHITE, 0.28));
    c.lineWidth = lw;
    c.stroke(p);
    c.strokeStyle = css(mix(col, WHITE, 0.82), 0.95);
    c.lineWidth = lw * 0.42;
    c.stroke(p);
  } else {
    c.strokeStyle = css(mix(col, [40, 34, 60], 0.74), 0.95);
    c.lineWidth = lw;
    c.stroke(p);
    c.strokeStyle = "rgba(230,226,250,0.18)";
    c.lineWidth = lw * 0.3;
    c.stroke(p);
  }
  c.restore();
}
/** A word in neon; `off` lists letters (by index) whose tubes have died. */
function neonWord(
  c: Ctx,
  text: string,
  x: number,
  y: number,
  size: number,
  col: RGB,
  lw: number,
  off: readonly number[] = [],
) {
  glyphs(text, x, y, size).forEach((p, i) =>
    neon(c, p, col, lw, off.includes(i) ? 0 : 1),
  );
}

/** A five-pointed star path. */
function starPath(x: number, y: number, r: number) {
  const p = new Path2D();
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    if (i) p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    else p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  return p;
}

// ───────────────────────────── signs ─────────────────────────────

type SignKind = "ramen" | "cat" | "open" | "arcade" | "bar";
/**
 * A big neon sign standing on a roof behind the parapet: its panel (x is its
 * middle, `bottom` its foot) on two truss legs down to `base`.
 */
type Sign = {
  x: number;
  w: number;
  h: number;
  bottom: number;
  base: number;
  kind: SignKind;
};
const SIGNS: Sign[] = [
  { x: -470, w: 240, h: 62, bottom: -98, base: 34, kind: "arcade" },
  { x: 250, w: 236, h: 64, bottom: -78, base: -30, kind: "ramen" },
  { x: 800, w: 96, h: 96, bottom: -62, base: -30, kind: "cat" },
  { x: 1345, w: 252, h: 62, bottom: -82, base: -30, kind: "open" },
  { x: 2060, w: 178, h: 64, bottom: -94, base: 10, kind: "bar" },
];
/** Each sign's main colour and its second one. */
const SIGN_COLS: Record<SignKind, [RGB, RGB]> = {
  ramen: [PINK, AMBER],
  cat: [CYAN, PINK],
  open: [CYAN, AMBER],
  arcade: [AMBER, PINK],
  bar: [PINK, CYAN],
};
/** The lights the wet floor and walls mirror: [x, colour, strength]. */
const SIGN_LIGHTS: [number, RGB, number][] = SIGNS.flatMap((S) => {
  const [a, b] = SIGN_COLS[S.kind];
  return [
    [S.x - S.w * 0.12, a, 1] as [number, RGB, number],
    [S.x + S.w * 0.25, b, 0.55] as [number, RGB, number],
  ];
});

/** A steel lattice leg from yTop down to yBot, lit pink on its left and cyan on its right. */
function truss(c: Ctx, x: number, yTop: number, yBot: number, hw = 3) {
  if (yBot <= yTop) return;
  c.save();
  c.lineCap = "round";
  c.strokeStyle = "#221d33";
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(x - hw, yTop);
  c.lineTo(x - hw, yBot);
  c.moveTo(x + hw, yTop);
  c.lineTo(x + hw, yBot);
  c.stroke();
  c.lineWidth = 0.9;
  c.beginPath();
  let side = -1;
  for (let y = yTop; y < yBot - 1; y += hw * 2.4) {
    c.moveTo(x + side * hw, y);
    c.lineTo(x - side * hw, Math.min(yBot, y + hw * 2.4));
    side = -side;
  }
  c.stroke();
  c.lineWidth = 0.7;
  c.strokeStyle = css(PINK, 0.55);
  c.beginPath();
  c.moveTo(x - hw - 0.7, yTop);
  c.lineTo(x - hw - 0.7, yBot);
  c.stroke();
  c.strokeStyle = css(CYAN, 0.45);
  c.beginPath();
  c.moveTo(x + hw + 0.7, yTop);
  c.lineTo(x + hw + 0.7, yBot);
  c.stroke();
  c.restore();
}

/** The sign's picture: tubes on a dark panel (bowl, cat, words, stars, a glass). */
function signContent(c: Ctx, S: Sign, x0: number, top: number) {
  const { w, h } = S;
  const [a, b] = SIGN_COLS[S.kind];
  const lw = Math.max(1.6, h * 0.04);
  const cy = top + h / 2;
  if (S.kind === "ramen") {
    const bx = x0 + 36,
      by = cy + 4;
    const bowl = new Path2D();
    bowl.moveTo(bx - 18, by - 4);
    bowl.lineTo(bx + 18, by - 4);
    bowl.ellipse(bx, by - 4, 18, 16, 0, 0, Math.PI);
    bowl.moveTo(bx - 7, by + 13);
    bowl.lineTo(bx + 7, by + 13);
    neon(c, bowl, b, lw);
    const sticks = new Path2D();
    sticks.moveTo(bx + 2, by - 8);
    sticks.lineTo(bx + 24, by - 26);
    sticks.moveTo(bx + 7, by - 7);
    sticks.lineTo(bx + 28, by - 21);
    neon(c, sticks, b, lw * 0.8);
    const steam = new Path2D();
    for (const d of [-9, 0, 9]) {
      steam.moveTo(bx + d - 3, by - 10);
      steam.bezierCurveTo(
        bx + d + 4,
        by - 15,
        bx + d - 5,
        by - 20,
        bx + d + 1,
        by - 26,
      );
    }
    neon(c, steam, a, lw * 0.7);
    const size = h * 0.48;
    const tw = textWidth("RAMEN", size);
    neonWord(
      c,
      "RAMEN",
      x0 + 72 + (w - 84 - tw) / 2,
      cy - size / 2,
      size,
      a,
      lw,
    );
  } else if (S.kind === "cat") {
    const r = w / 2;
    const ring = new Path2D();
    ring.arc(S.x, cy, r - 7, 0, Math.PI * 2);
    neon(c, ring, a, lw);
    const k = r * 0.5;
    const head = new Path2D();
    head.moveTo(S.x - k, cy - k * 0.2);
    head.lineTo(S.x - k * 0.82, cy - k * 1.05);
    head.lineTo(S.x - k * 0.35, cy - k * 0.62);
    head.quadraticCurveTo(S.x, cy - k * 0.74, S.x + k * 0.35, cy - k * 0.62);
    head.lineTo(S.x + k * 0.82, cy - k * 1.05);
    head.lineTo(S.x + k, cy - k * 0.2);
    head.bezierCurveTo(
      S.x + k * 1.05,
      cy + k * 0.75,
      S.x - k * 1.05,
      cy + k * 0.75,
      S.x - k,
      cy - k * 0.2,
    );
    neon(c, head, b, lw);
    const face = new Path2D();
    // Happy closed eyes, a nose, whiskers.
    for (const d of [-1, 1]) {
      face.moveTo(S.x + d * k * 0.55, cy - k * 0.08);
      face.quadraticCurveTo(
        S.x + d * k * 0.38,
        cy - k * 0.36,
        S.x + d * k * 0.2,
        cy - k * 0.08,
      );
      face.moveTo(S.x + d * k * 0.75, cy + k * 0.22);
      face.lineTo(S.x + d * k * 1.25, cy + k * 0.1);
      face.moveTo(S.x + d * k * 0.75, cy + k * 0.36);
      face.lineTo(S.x + d * k * 1.22, cy + k * 0.42);
    }
    face.moveTo(S.x - k * 0.1, cy + k * 0.16);
    face.lineTo(S.x + k * 0.1, cy + k * 0.16);
    face.lineTo(S.x, cy + k * 0.28);
    face.closePath();
    neon(c, face, b, lw * 0.75);
    neon(c, starPath(S.x + r * 0.62, top + r * 0.32, 6), AMBER, lw * 0.6);
  } else if (S.kind === "open") {
    const size = h * 0.5;
    const t1 = textWidth("OPEN", size),
      t2 = textWidth("24H", size);
    const gap = 30;
    const sx = x0 + (w - t1 - t2 - gap) / 2;
    neonWord(c, "OPEN", sx, cy - size / 2, size, a, lw, [2]);
    const heart = new Path2D();
    const hx = sx + t1 + gap / 2,
      hy = cy + 1;
    heart.moveTo(hx, hy + 6);
    heart.bezierCurveTo(hx - 9, hy - 1, hx - 5, hy - 9, hx, hy - 4);
    heart.bezierCurveTo(hx + 5, hy - 9, hx + 9, hy - 1, hx, hy + 6);
    neon(c, heart, PINK, lw * 0.75);
    neonWord(c, "24H", sx + t1 + gap, cy - size / 2, size, b, lw);
  } else if (S.kind === "arcade") {
    const size = h * 0.46;
    const tw = textWidth("ARCADE", size);
    neonWord(c, "ARCADE", S.x - tw / 2, cy - size / 2, size, a, lw);
    for (const d of [-1, 1])
      neon(c, starPath(S.x + d * (tw / 2 + 24), cy, 12), b, lw * 0.85);
  } else {
    const size = h * 0.5;
    const tw = textWidth("BAR", size);
    neonWord(c, "BAR", x0 + w - 22 - tw, cy - size / 2, size, a, lw);
    const gx = x0 + 42;
    const glass = new Path2D();
    glass.moveTo(gx - 17, cy - 15);
    glass.lineTo(gx + 17, cy - 15);
    glass.lineTo(gx, cy + 3);
    glass.closePath();
    glass.moveTo(gx, cy + 3);
    glass.lineTo(gx, cy + 16);
    glass.moveTo(gx - 9, cy + 17);
    glass.lineTo(gx + 9, cy + 17);
    neon(c, glass, b, lw);
    const olive = new Path2D();
    olive.arc(gx + 4, cy - 9, 3.4, 0, Math.PI * 2);
    olive.moveTo(gx + 4, cy - 9);
    olive.lineTo(gx + 13, cy - 22);
    neon(c, olive, AMBER, lw * 0.7);
  }
}

function sign(c: Ctx, S: Sign) {
  const { x, w, h, bottom } = S;
  const top = bottom - h,
    x0 = x - w / 2;
  const [a] = SIGN_COLS[S.kind];
  const round = S.kind === "cat";
  // Its light in the rain round it.
  glow(c, x, top + h / 2, w * 0.8, h * 1.5, a, 0.2);
  // Legs, a brace, and the catwalk under the panel.
  for (const d of [-1, 1]) truss(c, x + d * w * 0.3, bottom - 2, S.base);
  if (S.base - bottom > 24) {
    c.strokeStyle = "#221d33";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x - w * 0.3, bottom + 12);
    c.lineTo(x + w * 0.3, bottom + 12);
    c.stroke();
  }
  if (!round) {
    c.fillStyle = "#1a1628";
    c.fillRect(x0 + 6, bottom, w - 12, 3);
    c.strokeStyle = "rgba(40,34,58,0.9)";
    c.lineWidth = 0.8;
    c.beginPath();
    for (let px = x0 + 8; px < x0 + w - 6; px += 12) {
      c.moveTo(px, bottom + 3);
      c.lineTo(px, bottom - 4);
    }
    c.stroke();
    for (const d of [-0.36, 0.36]) {
      c.fillStyle = "#2c2638";
      c.fillRect(x + d * w - 3, bottom + 1, 6, 3);
    }
  }
  // The panel.
  c.beginPath();
  if (round) c.arc(x, top + h / 2, w / 2, 0, Math.PI * 2);
  else c.roundRect(x0, top, w, h, 6);
  const g = c.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, "#221a36");
  g.addColorStop(1, "#0f0b1a");
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  // The tubes light the panel behind them.
  glow(c, x, top + h / 2, w * 0.5, h * 0.55, a, 0.22);
  // Rain running down its face.
  const r = srng(Math.floor(x) + 4000);
  c.strokeStyle = "rgba(200,210,255,0.08)";
  c.lineWidth = 0.7;
  c.beginPath();
  for (let i = 0; i < w / 6; i++) {
    const px = x0 + r() * w,
      py = top + r() * h * 0.6;
    c.moveTo(px, py);
    c.lineTo(px + (r() - 0.5), py + 6 + r() * 16);
  }
  c.stroke();
  c.restore();
  c.strokeStyle = "#3d3654";
  c.lineWidth = 2.4;
  c.stroke();
  c.strokeStyle = "rgba(255,255,255,0.22)";
  c.lineWidth = 0.8;
  c.beginPath();
  if (round) c.arc(x, top + h / 2, w / 2 - 0.5, Math.PI * 1.1, Math.PI * 1.9);
  else {
    c.moveTo(x0 + 5, top + 0.6);
    c.lineTo(x0 + w - 5, top + 0.6);
  }
  c.stroke();
  // Bolts on the frame.
  if (!round)
    for (const [bx, by] of [
      [x0 + 4, top + 4],
      [x0 + w - 4, top + 4],
      [x0 + 4, bottom - 4],
      [x0 + w - 4, bottom - 4],
    ]) {
      ellipse(c, bx, by, 1.3, 1.3);
      c.fillStyle = "#6a6480";
      c.fill();
    }
  signContent(c, S, x0, top);
  // A border tube round the words.
  if (!round) {
    const p = new Path2D();
    p.roundRect(x0 + 5, top + 5, w - 10, h - 10, 4);
    neon(c, p, SIGN_COLS[S.kind][1], 1.3, 0.8);
  }
  // Drips off its foot, catching its colour.
  c.strokeStyle = css(mix(a, WHITE, 0.4), 0.35);
  c.lineWidth = 0.7;
  c.beginPath();
  for (let i = 0; i < w / 14; i++) {
    const px = x0 + 6 + r() * (w - 12),
      len = 3 + r() * 9;
    c.moveTo(px, bottom + 1);
    c.lineTo(px, bottom + 1 + len);
  }
  c.stroke();
}

/** A wooden water tower on stilts (its barrel, cone roof and legs to `base`), s scales it. */
function waterTower(c: Ctx, x: number, base: number, s: number, hazed = 0) {
  const tone = (col: RGB) => css(mix(col, HAZE, hazed));
  const legH = 34 * s,
    bh = 40 * s,
    rx = 20 * s,
    ry = rx * 0.32;
  const bot = base - legH,
    top = bot - bh;
  // Legs and cross-bracing.
  c.strokeStyle = tone([30, 26, 44]);
  c.lineWidth = 1.6 * s;
  c.beginPath();
  for (const d of [-0.85, -0.3, 0.3, 0.85]) {
    c.moveTo(x + d * rx, bot);
    c.lineTo(x + d * rx * 1.12, base);
  }
  c.moveTo(x - rx * 0.9, bot + legH * 0.15);
  c.lineTo(x + rx * 0.95, base - 2);
  c.moveTo(x + rx * 0.9, bot + legH * 0.15);
  c.lineTo(x - rx * 0.95, base - 2);
  c.stroke();
  // The barrel.
  const g = c.createLinearGradient(x - rx, 0, x + rx, 0);
  g.addColorStop(0, tone([110, 60, 90]));
  g.addColorStop(0.3, tone([70, 44, 52]));
  g.addColorStop(0.75, tone([40, 28, 40]));
  g.addColorStop(1, tone([40, 80, 100]));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - rx, top);
  c.lineTo(x - rx * 0.96, bot);
  c.ellipse(x, bot, rx * 0.96, ry, 0, Math.PI, 0, true);
  c.lineTo(x + rx, top);
  c.closePath();
  c.fill();
  // Staves and hoops.
  c.strokeStyle = tone([20, 14, 24]);
  c.lineWidth = 0.6;
  c.beginPath();
  for (let k = -5; k <= 5; k++) {
    const sx = x + Math.sin((k / 6) * (Math.PI / 2)) * rx;
    c.moveTo(sx, top + 1);
    c.lineTo(sx, bot + ry * Math.cos((k / 6) * (Math.PI / 2)));
  }
  c.stroke();
  c.lineWidth = 1.1 * s;
  for (const t of [0.22, 0.55, 0.85]) {
    c.strokeStyle = tone([24, 20, 32]);
    c.beginPath();
    c.ellipse(x, top + bh * t, rx, ry, 0, 0, Math.PI);
    c.stroke();
  }
  // Cone roof.
  c.beginPath();
  c.moveTo(x - rx - 2 * s, top);
  c.lineTo(x, top - 16 * s);
  c.lineTo(x + rx + 2 * s, top);
  c.ellipse(x, top, rx + 2 * s, ry, 0, 0, Math.PI);
  c.closePath();
  const rg = c.createLinearGradient(x - rx, 0, x + rx, 0);
  rg.addColorStop(0, tone([96, 60, 96]));
  rg.addColorStop(0.5, tone([44, 32, 52]));
  rg.addColorStop(1, tone([30, 60, 80]));
  c.fillStyle = rg;
  c.fill();
  c.strokeStyle = css(mix(PINK, HAZE, hazed), 0.5);
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(x - rx - 2 * s, top);
  c.lineTo(x, top - 16 * s);
  c.moveTo(x - rx + 0.5, top + 2);
  c.lineTo(x - rx * 0.96 + 0.5, bot);
  c.stroke();
  c.strokeStyle = css(mix(CYAN, HAZE, hazed), 0.4);
  c.beginPath();
  c.moveTo(x + rx - 0.5, top + 2);
  c.lineTo(x + rx * 0.96 - 0.5, bot);
  c.stroke();
}

/** A radio mast with cross-arms and a red light on top. */
function antenna(c: Ctx, x: number, base: number, h: number, hazed = 0) {
  c.strokeStyle = css(mix([34, 30, 50], HAZE, hazed));
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(x, base);
  c.lineTo(x, base - h);
  for (let k = 1; k < 4; k++) {
    const y = base - h * (0.35 + k * 0.17),
      a = 7 - k * 1.6;
    c.moveTo(x - a, y);
    c.lineTo(x + a, y);
  }
  c.moveTo(x, base - h * 0.4);
  c.lineTo(x - h * 0.3, base);
  c.moveTo(x, base - h * 0.4);
  c.lineTo(x + h * 0.3, base);
  c.stroke();
  glow(c, x, base - h, 7, 7, RED, 0.7 * (1 - hazed * 0.5));
  ellipse(c, x, base - h, 1.3, 1.3);
  c.fillStyle = "#ffd0c8";
  c.fill();
}

// ───────────────────────────── blocks ─────────────────────────────
// The painters take any footprint, so the neighbours' roofs reuse them.

/** The water tank's footprint is square; the AC units' are not. */
const isTank = (f: Rect) => Math.abs(f.w - f.h) <= 12 && f.w >= 60;

/** How tall an AC unit's front face stands (its top face fills the rest of the footprint). */
const acHeight = (f: Rect) =>
  f.w >= f.h
    ? Math.round(Math.min(f.h * 0.5, 38))
    : Math.round(Math.min(f.h * 0.46, 52));

/** A round fan in a box's top face: recess, blades, wire guard, hub. */
function fan(c: Ctx, x: number, y: number, rx: number, r: () => number) {
  const ry = rx * K;
  // The recess and its rim.
  ellipse(c, x, y, rx + 1.6, ry + 1.2);
  c.fillStyle = css(STEEL[1]);
  c.fill();
  ellipse(c, x, y, rx, ry);
  const g = c.createRadialGradient(x, y + ry * 0.3, 1, x, y, rx);
  g.addColorStop(0, "#1b1f2c");
  g.addColorStop(1, "#07080e");
  c.fillStyle = g;
  c.fill();
  // Blades under the guard.
  c.save();
  ellipse(c, x, y, rx, ry);
  c.clip();
  c.translate(x, y);
  c.scale(1, K);
  const a0 = r() * Math.PI * 2;
  for (let k = 0; k < 4; k++) {
    const a = a0 + (k * Math.PI) / 2;
    c.beginPath();
    c.moveTo(Math.cos(a) * rx * 0.16, Math.sin(a) * rx * 0.16);
    c.quadraticCurveTo(
      Math.cos(a + 0.25) * rx * 0.7,
      Math.sin(a + 0.25) * rx * 0.7,
      Math.cos(a + 0.55) * rx * 0.86,
      Math.sin(a + 0.55) * rx * 0.86,
    );
    c.lineTo(Math.cos(a + 0.95) * rx * 0.8, Math.sin(a + 0.95) * rx * 0.8);
    c.quadraticCurveTo(
      Math.cos(a + 0.7) * rx * 0.4,
      Math.sin(a + 0.7) * rx * 0.4,
      Math.cos(a + 0.6) * rx * 0.16,
      Math.sin(a + 0.6) * rx * 0.16,
    );
    c.closePath();
    c.fillStyle = k % 2 ? "#2f3546" : "#394052";
    c.fill();
  }
  c.restore();
  // The wire guard: rings and spokes.
  c.strokeStyle = "rgba(170,182,206,0.55)";
  c.lineWidth = 0.6;
  c.beginPath();
  for (let k = 1; k <= 4; k++) {
    const t = k / 4.4;
    c.moveTo(x + rx * t, y);
    c.ellipse(x, y, rx * t, ry * t, 0, 0, Math.PI * 2);
  }
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    c.moveTo(x + Math.cos(a) * rx * 0.2, y + Math.sin(a) * ry * 0.2);
    c.lineTo(x + Math.cos(a) * rx * 0.97, y + Math.sin(a) * ry * 0.97);
  }
  c.stroke();
  ellipse(c, x, y, rx * 0.16, ry * 0.16);
  c.fillStyle = css(STEEL[4]);
  c.fill();
  // The rim: lit at the back (it faces the camera), dark at the front lip.
  c.lineWidth = 1;
  c.strokeStyle = "rgba(10,12,22,0.7)";
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95);
  c.stroke();
  c.strokeStyle = "rgba(220,228,245,0.5)";
  c.beginPath();
  c.ellipse(x, y, rx + 1.4, ry + 1, 0, Math.PI * 0.05, Math.PI * 0.95);
  c.stroke();
  // The neon caught on the guard.
  glow(c, x - rx * 0.45, y - ry * 0.3, rx * 0.35, ry * 0.3, PINK, 0.3);
  glow(c, x + rx * 0.5, y - ry * 0.2, rx * 0.3, ry * 0.3, CYAN, 0.25);
}

/** Louvres: slats across a rect, dark gaps with a lit lip under each. */
function louvres(c: Ctx, x: number, y: number, w: number, h: number) {
  c.fillStyle = "#151925";
  c.fillRect(x, y, w, h);
  for (let ly = y + 1; ly < y + h - 1; ly += 3) {
    c.fillStyle = css(STEEL[3]);
    c.fillRect(x, ly, w, 1.5);
    c.fillStyle = "rgba(225,232,248,0.35)";
    c.fillRect(x, ly, w, 0.5);
  }
  c.strokeStyle = css(STEEL[1]);
  c.lineWidth = 1;
  c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

/** A rooftop AC condenser filling footprint f: fans on its top, louvres, a service panel, pipes, rust. */
function acUnit(c: Ctx, f: Rect, seed: number, detail = 1) {
  const r = rng(seed);
  const z = acHeight(f),
    by = f.y + f.h,
    front = by - z,
    td = front - f.y;
  const x0 = f.x,
    x1 = f.x + f.w;
  const rail = Math.max(3, Math.round(z * 0.1));
  // ── top face ──
  c.beginPath();
  c.roundRect(x0, f.y, f.w, td + 1, [2, 2, 0, 0]);
  const tg = c.createLinearGradient(x0, f.y, x1, front);
  tg.addColorStop(0, css(mix(STEEL[4], PINK, 0.1)));
  tg.addColorStop(0.55, css(STEEL[3]));
  tg.addColorStop(1, css(mix(STEEL[3], CYAN, 0.12)));
  c.fillStyle = tg;
  c.fill();
  // Fans: one big one on a deep top, two side by side on a shallow one.
  const deep = td / K >= f.w * 0.75;
  // A panel seam across the top (between the fans, or behind the one).
  c.strokeStyle = "rgba(20,24,38,0.45)";
  c.lineWidth = 0.7;
  c.beginPath();
  if (deep) {
    c.moveTo(x0 + 2, f.y + 4);
    c.lineTo(x1 - 2, f.y + 4);
  } else {
    c.moveTo(x0 + f.w / 2, f.y + 2);
    c.lineTo(x0 + f.w / 2, front - 1);
  }
  c.stroke();
  const fy = f.y + td / 2;
  if (deep) {
    const rx = Math.min(f.w * 0.4, (td - 8) / (2 * K));
    fan(c, x0 + f.w / 2, fy + 1, rx, r);
  } else {
    const rx = Math.min(f.w / 4 - 4, (td - 7) / (2 * K));
    fan(c, x0 + f.w * 0.27, fy + 0.5, rx, r);
    fan(c, x0 + f.w * 0.73, fy + 0.5, rx, r);
  }
  // Bolts at the top's corners, and rainwater pooled at its back.
  for (const [bx, bY] of [
    [x0 + 3.5, f.y + 3],
    [x1 - 3.5, f.y + 3],
    [x0 + 3.5, front - 3],
    [x1 - 3.5, front - 3],
  ]) {
    ellipse(c, bx, bY, 1.2, 0.9);
    c.fillStyle = css(STEEL[1]);
    c.fill();
    ellipse(c, bx - 0.3, bY - 0.3, 0.5, 0.4);
    c.fillStyle = "rgba(240,244,255,0.7)";
    c.fill();
  }
  glow(c, x0 + f.w * 0.2, f.y + 3, f.w * 0.16, 2.4, PINK, 0.4);
  glow(c, x1 - f.w * 0.2, f.y + 3, f.w * 0.14, 2.2, CYAN, 0.35);
  // Top edges: the back lit, the left pink, the right cyan.
  c.fillStyle = "rgba(235,238,255,0.55)";
  c.fillRect(x0 + 2, f.y + 0.3, f.w - 4, 0.9);
  c.fillStyle = css(PINK, 0.55);
  c.fillRect(x0 + 0.2, f.y + 1.5, 1, td - 1);
  c.fillStyle = css(CYAN, 0.45);
  c.fillRect(x1 - 1.2, f.y + 1.5, 1, td - 1);
  // ── front face ──
  const fg = c.createLinearGradient(0, front, 0, by);
  fg.addColorStop(0, css(STEEL[3]));
  fg.addColorStop(1, css(STEEL[1]));
  c.fillStyle = fg;
  c.fillRect(x0, front, f.w, z - rail + 0.5);
  const m = Math.max(3, Math.round(f.w * 0.05));
  const gTop = front + Math.max(3, z * 0.12),
    gBot = by - rail - Math.max(3, z * 0.12);
  const gw = Math.round(f.w * 0.64);
  louvres(c, x0 + m, gTop, gw - m, gBot - gTop);
  // The service panel on the right.
  const px = x0 + gw + 3,
    pw = x1 - m - px;
  if (pw > 6) {
    c.fillStyle = css(mix(STEEL[3], STEEL[4], 0.4));
    c.fillRect(px, gTop, pw, gBot - gTop);
    c.strokeStyle = "rgba(14,16,26,0.6)";
    c.lineWidth = 0.8;
    c.strokeRect(px + 0.4, gTop + 0.4, pw - 0.8, gBot - gTop - 0.8);
    for (const [sx, sy] of [
      [px + 2, gTop + 2],
      [px + pw - 2, gTop + 2],
      [px + 2, gBot - 2],
      [px + pw - 2, gBot - 2],
    ]) {
      ellipse(c, sx, sy, 0.8, 0.8);
      c.fillStyle = "#2a2f3e";
      c.fill();
    }
    if (detail && pw > 12) {
      // A label plate and a warning triangle.
      c.fillStyle = "rgba(226,230,240,0.8)";
      c.fillRect(px + 3, gTop + 4, pw - 6, 5);
      c.fillStyle = "rgba(40,44,60,0.6)";
      c.fillRect(px + 4, gTop + 5.5, pw - 9, 0.6);
      c.fillRect(px + 4, gTop + 7, pw - 12, 0.6);
      const tx = px + pw / 2,
        ty = gTop + 16;
      poly(c, [
        [tx, ty - 3.4],
        [tx + 3.6, ty + 2.6],
        [tx - 3.6, ty + 2.6],
      ]);
      c.fillStyle = "#f2c230";
      c.fill();
      c.fillStyle = "#1a1820";
      c.fillRect(tx - 0.4, ty - 1.4, 0.8, 2.4);
    }
  }
  // Rust weeping from the louvres.
  c.lineWidth = 1;
  for (let k = 0; k < f.w / 9; k++) {
    const sx = x0 + m + r() * (gw - m),
      len = 3 + r() * (by - rail - gBot);
    const g = c.createLinearGradient(0, gBot, 0, gBot + len);
    g.addColorStop(0, "rgba(140,74,40,0.5)");
    g.addColorStop(1, "rgba(140,74,40,0)");
    c.strokeStyle = g;
    c.beginPath();
    c.moveTo(sx, gBot);
    c.lineTo(sx + (r() - 0.5), gBot + len);
    c.stroke();
  }
  // Pipes: insulated suction line and bare copper, out of the panel and down to the frame.
  if (pw > 6) {
    for (const [dx, col, lw] of [
      [pw * 0.3, "#151720", 3.2],
      [pw * 0.66, "#c0703c", 1.8],
    ] as const) {
      const sx = px + dx;
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(sx, gBot - 1);
      c.quadraticCurveTo(sx, by - rail - 0.5, sx + 4, by - rail - 0.5);
      c.stroke();
      c.strokeStyle =
        col === "#151720" ? "rgba(140,150,190,0.45)" : "rgba(255,200,150,0.7)";
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(sx - lw * 0.25, gBot);
      c.quadraticCurveTo(
        sx - lw * 0.25,
        by - rail - 1.2,
        sx + 4,
        by - rail - 1.2,
      );
      c.stroke();
    }
  }
  // Light on the face: pink from the left, cyan from the right, darker toward the roof.
  const side = c.createLinearGradient(x0, 0, x1, 0);
  side.addColorStop(0, css(PINK, 0.22));
  side.addColorStop(0.25, css(PINK, 0));
  side.addColorStop(0.75, css(CYAN, 0));
  side.addColorStop(1, css(CYAN, 0.2));
  c.fillStyle = side;
  c.fillRect(x0, front, f.w, z - rail);
  // The base frame and its feet.
  c.fillStyle = css(STEEL[0]);
  c.fillRect(x0 + 1, by - rail, f.w - 2, rail);
  c.fillStyle = "rgba(200,210,235,0.3)";
  c.fillRect(x0 + 1, by - rail, f.w - 2, 0.6);
  c.fillStyle = "#0c0d14";
  c.fillRect(x0, by - 1.6, 5, 1.6);
  c.fillRect(x1 - 5, by - 1.6, 5, 1.6);
  // Edges: the top's front lip catches the light, rim lights down the sides.
  c.fillStyle = "rgba(230,236,255,0.65)";
  c.fillRect(x0 + 1, front - 0.4, f.w - 2, 1);
  c.fillStyle = css(PINK, 0.7);
  c.fillRect(x0, front, 1, z - rail);
  c.fillStyle = css(CYAN, 0.6);
  c.fillRect(x1 - 1, front, 1, z - rail);
  // Drips hanging off the top's lip.
  if (detail)
    for (let k = 0; k < f.w / 20; k++) {
      const dx = x0 + 3 + r() * (f.w - 6);
      ellipse(c, dx, front + 1.6, 0.6, 0.9);
      c.fillStyle = "rgba(200,236,255,0.8)";
      c.fill();
    }
}

/** Where the water tank's parts sit, from its square footprint. */
function tankFrame(f: Rect) {
  const cx = f.x + f.w / 2,
    by = f.y + f.h;
  /** The steel platform: its top face (a ground square) and its front face. */
  const pz = Math.max(3, Math.round(f.h * 0.036));
  const pd = f.w * K;
  const pTop = by - pz - pd;
  const gcy = by - pz - pd / 2;
  const rx = f.w * 0.39,
    ry = rx * K;
  /** The short legs and beams lifting the tank off the platform. */
  const stand = Math.round(f.h * 0.075);
  const botCy = gcy - stand;
  const topCy = f.y + 2 + ry;
  const rise = ry * 0.52;
  return { cx, by, pz, pd, pTop, gcy, rx, ry, stand, botCy, topCy, rise };
}

/** A railing post line along the platform's edge (back or front). */
function railing(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  h: number,
  step: number,
) {
  c.strokeStyle = "#1c2030";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = x0; x <= x1 + 0.1; x += step) {
    c.moveTo(x, y);
    c.lineTo(x, y - h);
  }
  c.moveTo(x0, y - h);
  c.lineTo(x1, y - h);
  c.moveTo(x0, y - h * 0.5);
  c.lineTo(x1, y - h * 0.5);
  c.stroke();
  c.strokeStyle = "rgba(220,226,250,0.4)";
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(x0, y - h - 0.5);
  c.lineTo(x1, y - h - 0.5);
  c.stroke();
}

/** The rooftop water tank: wooden staves and steel hoops on a steel stand, a cone roof, a ladder, a neon sticker and a tag. */
function waterTank(c: Ctx, f: Rect, seed: number, detail = 1) {
  const r = rng(seed);
  const T = tankFrame(f);
  const { cx, by, pz, pd, pTop, gcy, rx, ry, stand, botCy, topCy, rise } = T;
  const x0 = f.x,
    x1 = f.x + f.w;
  // ── the platform: steel grating on a frame ──
  c.fillStyle = css(STEEL[2]);
  c.fillRect(x0, pTop, f.w, pd);
  c.save();
  c.beginPath();
  c.rect(x0, pTop, f.w, pd);
  c.clip();
  c.strokeStyle = "rgba(14,16,26,0.28)";
  c.lineWidth = 0.6;
  c.beginPath();
  for (let x = x0 + 2; x < x1; x += 2.6) {
    c.moveTo(x, pTop);
    c.lineTo(x, pTop + pd);
  }
  c.stroke();
  c.strokeStyle = "rgba(14,16,26,0.45)";
  c.lineWidth = 0.9;
  c.beginPath();
  for (let y = pTop + 4; y < pTop + pd; y += 6) {
    c.moveTo(x0, y);
    c.lineTo(x1, y);
  }
  c.stroke();
  // The neon on the wet grating.
  glow(c, x0 + f.w * 0.15, pTop + pd * 0.5, f.w * 0.25, pd * 0.5, PINK, 0.25);
  glow(c, x1 - f.w * 0.15, pTop + pd * 0.5, f.w * 0.25, pd * 0.5, CYAN, 0.2);
  // The tank's shade on its platform.
  blob(c, cx + 6, gcy + 2, rx * 1.15, ry * 1.1, NIGHT, 0.6);
  c.restore();
  // The frame's edge beams.
  c.strokeStyle = css(STEEL[4]);
  c.lineWidth = 1.2;
  c.strokeRect(x0 + 0.6, pTop + 0.6, f.w - 1.2, pd - 1.2);
  c.fillStyle = "rgba(240,244,255,0.5)";
  c.fillRect(x0 + 1, pTop, f.w - 2, 0.7);
  // Back railing.
  railing(c, x0 + 2, x1 - 2, pTop + 1.5, 8, (f.w - 4) / 3);
  // ── legs and beams under the tank ──
  const leg = (a: number) => {
    const lx = cx + Math.cos(a) * rx * 0.78,
      ly = gcy + Math.sin(a) * ry * 0.78;
    c.fillStyle = "#1a1d2a";
    c.fillRect(lx - 1.6, ly - stand - 2, 3.2, stand + 2);
    c.fillStyle = "rgba(200,210,240,0.35)";
    c.fillRect(lx - 1.6, ly - stand - 2, 0.8, stand + 2);
  };
  for (const a of [-Math.PI * 0.8, -Math.PI * 0.2]) leg(a);
  // ── the tank's body ──
  const body = () => {
    c.beginPath();
    c.moveTo(cx - rx, topCy);
    c.lineTo(cx - rx, botCy);
    c.ellipse(cx, botCy, rx, ry, 0, Math.PI, 0, true);
    c.lineTo(cx + rx, topCy);
    c.closePath();
  };
  body();
  const bg = c.createLinearGradient(cx - rx, 0, cx + rx, 0);
  bg.addColorStop(0, "#9a4a7a");
  bg.addColorStop(0.16, "#6e3f4a");
  bg.addColorStop(0.5, "#4f3134");
  bg.addColorStop(0.82, "#33232c");
  bg.addColorStop(1, "#2d6b82");
  c.fillStyle = bg;
  c.fill();
  c.save();
  body();
  c.clip();
  // Staves: each its own weathered tone, a dark joint between.
  const n = 22;
  for (let k = 0; k < n; k++) {
    const a = Math.PI - ((k + 0.5) / n) * Math.PI;
    const a1 = Math.PI - (k / n) * Math.PI,
      a2 = Math.PI - ((k + 1) / n) * Math.PI;
    const sx1 = cx + Math.cos(a1) * rx,
      sx2 = cx + Math.cos(a2) * rx;
    const t = r();
    c.fillStyle =
      t < 0.5
        ? `rgba(255,220,200,${0.03 + t * 0.06})`
        : `rgba(10,4,12,${(t - 0.5) * 0.3})`;
    c.fillRect(sx1, topCy, sx2 - sx1, botCy - topCy + ry + 1);
    c.strokeStyle = "rgba(14,6,12,0.55)";
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(sx2, topCy);
    c.lineTo(sx2, botCy + Math.sin(a) * ry);
    c.stroke();
  }
  // Damp at the foot, moss in the joints, wet streaks running down.
  const dg = c.createLinearGradient(0, botCy - 12, 0, botCy + ry);
  dg.addColorStop(0, "rgba(12,8,16,0)");
  dg.addColorStop(1, "rgba(12,8,16,0.55)");
  c.fillStyle = dg;
  c.fillRect(cx - rx, botCy - 12, rx * 2, ry + 12);
  for (let k = 0; k < 10; k++) {
    const sx = cx + (r() - 0.5) * rx * 1.8;
    ellipse(c, sx, botCy + ry * 0.6 - r() * 4, 1.5 + r() * 2.5, 1 + r());
    c.fillStyle = "rgba(60,86,52,0.5)";
    c.fill();
  }
  c.strokeStyle = "rgba(220,230,255,0.12)";
  c.lineWidth = 0.8;
  c.beginPath();
  for (let k = 0; k < 14; k++) {
    const sx = cx + (r() - 0.5) * rx * 1.9,
      sy = topCy + r() * 8;
    c.moveTo(sx, sy);
    c.lineTo(sx, sy + 6 + r() * 18);
  }
  c.stroke();
  // Hoops.
  const hoops = 4;
  for (let k = 0; k < hoops; k++) {
    const hy = topCy + 5 + (k / (hoops - 1)) * (botCy - topCy - 4);
    c.strokeStyle = "#1b1c28";
    c.lineWidth = 1.7;
    c.beginPath();
    c.ellipse(cx, hy, rx + 0.4, ry, 0, 0, Math.PI);
    c.stroke();
    c.strokeStyle = "rgba(200,210,240,0.35)";
    c.lineWidth = 0.5;
    c.beginPath();
    c.ellipse(cx, hy - 0.9, rx + 0.4, ry, 0, Math.PI * 0.08, Math.PI * 0.75);
    c.stroke();
    // A lug where the hoop is tightened.
    const la = Math.PI * (0.3 + ((k * 0.17) % 0.4));
    c.fillStyle = "#2a2c3a";
    c.fillRect(
      cx + Math.cos(la) * rx - 1.5,
      hy + Math.sin(la) * ry - 1.5,
      3,
      3,
    );
  }
  // A tag sprayed on its front, and a glowing sticker.
  if (detail) {
    const gx = cx - rx * 0.32,
      gy = topCy + (botCy - topCy) * 0.5 + ry * 0.75;
    const tag = new Path2D();
    tag.moveTo(gx - 13, gy + 2);
    tag.bezierCurveTo(gx - 14, gy - 9, gx - 4, gy - 9, gx - 5, gy + 1);
    tag.bezierCurveTo(gx - 4, gy - 10, gx + 6, gy - 10, gx + 4, gy + 2);
    tag.bezierCurveTo(gx + 6, gy - 8, gx + 15, gy - 7, gx + 13, gy + 3);
    tag.bezierCurveTo(gx + 8, gy + 6, gx - 8, gy + 7, gx - 13, gy + 2);
    c.fillStyle = "rgba(255,86,182,0.85)";
    c.fill(tag);
    c.strokeStyle = "rgba(90,240,255,0.9)";
    c.lineWidth = 1.1;
    c.stroke(tag);
    c.strokeStyle = "rgba(255,86,182,0.6)";
    c.lineWidth = 0.7;
    c.beginPath();
    for (const d of [-8, -1, 9]) {
      c.moveTo(gx + d, gy + 5);
      c.lineTo(gx + d, gy + 9 + Math.abs(d) * 0.3);
    }
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.7)";
    ellipse(c, gx - 9, gy - 3, 1.3, 1);
    c.fill();
    const sx = cx + rx * 0.3,
      sy = gy - 4;
    glow(c, sx, sy, 11, 11, CYAN, 0.45);
    ellipse(c, sx, sy, 5.6, 5.8);
    c.fillStyle = "#0f2a38";
    c.fill();
    const bolt = new Path2D();
    bolt.moveTo(sx + 1.2, sy - 4);
    bolt.lineTo(sx - 2, sy + 0.6);
    bolt.lineTo(sx + 0.4, sy + 0.6);
    bolt.lineTo(sx - 1, sy + 4);
    neon(c, bolt, AMBER, 0.9);
    const ring = new Path2D();
    ring.ellipse(sx, sy, 5, 5.2, 0, 0, Math.PI * 2);
    neon(c, ring, CYAN, 0.9);
  }
  c.restore();
  // Rim lights down its sides.
  c.lineWidth = 1.2;
  c.strokeStyle = css(PINK, 0.75);
  c.beginPath();
  c.moveTo(cx - rx + 0.6, topCy + 2);
  c.lineTo(cx - rx + 0.6, botCy);
  c.stroke();
  c.strokeStyle = css(CYAN, 0.7);
  c.beginPath();
  c.moveTo(cx + rx - 0.6, topCy + 2);
  c.lineTo(cx + rx - 0.6, botCy);
  c.stroke();
  // The front legs, in front of its foot.
  for (const a of [Math.PI * 0.78, Math.PI * 0.22]) leg(a);
  c.fillStyle = "#1a1d2a";
  c.fillRect(cx - rx * 0.95, gcy + ry * 0.55 - stand - 1, rx * 1.9, 2.4);
  // ── the roof: a low cone of boards inside the rim ──
  const ax = cx,
    ay = topCy - rise;
  ellipse(c, cx, topCy, rx + 1.5, ry + 1);
  const rg = c.createLinearGradient(cx - rx, topCy - ry, cx + rx, topCy + ry);
  rg.addColorStop(0, "#8a5a7e");
  rg.addColorStop(0.45, "#5a3a48");
  rg.addColorStop(1, "#2c3a4c");
  c.fillStyle = rg;
  c.fill();
  c.strokeStyle = "rgba(16,10,18,0.5)";
  c.lineWidth = 0.6;
  c.beginPath();
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * Math.PI * 2;
    c.moveTo(cx + Math.cos(a) * rx, topCy + Math.sin(a) * ry);
    c.lineTo(ax, ay);
  }
  for (const t of [0.35, 0.68]) {
    const ey = topCy + (ay - topCy) * t;
    c.moveTo(cx + rx * (1 - t), ey);
    c.ellipse(cx, ey, rx * (1 - t), ry * (1 - t), 0, 0, Math.PI * 2);
  }
  c.stroke();
  // Light on the roof's left slope, shade on the right; rain pooled in the rim.
  c.save();
  ellipse(c, cx, topCy, rx, ry);
  c.clip();
  glow(c, cx - rx * 0.45, topCy - ry * 0.2, rx * 0.6, ry * 0.7, PINK, 0.25);
  c.fillStyle = "rgba(8,6,20,0.25)";
  c.beginPath();
  c.moveTo(ax, ay);
  c.lineTo(cx + rx, topCy - ry * 0.2);
  c.lineTo(cx + rx, topCy + ry);
  c.lineTo(cx + rx * 0.1, topCy + ry);
  c.closePath();
  c.fill();
  c.restore();
  // A hatch near the front of the roof.
  poly(c, [
    [cx - 7, topCy + ry * 0.45],
    [cx + 6, topCy + ry * 0.45],
    [cx + 7, topCy + ry * 0.78],
    [cx - 8, topCy + ry * 0.78],
  ]);
  c.fillStyle = "#3a2c38";
  c.fill();
  c.strokeStyle = "rgba(230,200,230,0.35)";
  c.lineWidth = 0.6;
  c.stroke();
  // The steel rim.
  c.lineWidth = 2;
  c.strokeStyle = css(STEEL[2]);
  c.beginPath();
  c.ellipse(cx, topCy, rx + 0.8, ry + 0.5, 0, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = 0.8;
  c.strokeStyle = "rgba(235,240,255,0.7)";
  c.beginPath();
  c.ellipse(
    cx,
    topCy - 0.6,
    rx + 0.8,
    ry + 0.5,
    0,
    Math.PI * 0.05,
    Math.PI * 0.95,
  );
  c.stroke();
  c.strokeStyle = css(PINK, 0.6);
  c.beginPath();
  c.ellipse(
    cx,
    topCy - 0.6,
    rx + 0.8,
    ry + 0.5,
    0,
    Math.PI * 1.05,
    Math.PI * 1.45,
  );
  c.stroke();
  // The finial: a vent cap on the cone's point.
  ellipse(c, ax + 2, ay + 1, 4, 1.8);
  c.fillStyle = "rgba(8,6,20,0.4)";
  c.fill();
  c.fillStyle = "#2a2834";
  c.fillRect(ax - 1.5, ay - 6, 3, 6);
  ellipse(c, ax, ay - 6, 3.6, 1.6);
  c.fillStyle = css(STEEL[3]);
  c.fill();
  ellipse(c, ax - 0.8, ay - 6.4, 1.4, 0.6);
  c.fillStyle = "rgba(255,255,255,0.6)";
  c.fill();
  // ── an overflow pipe down its left side ──
  const ox = cx - rx * 0.86;
  c.strokeStyle = "#20222e";
  c.lineWidth = 2.6;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(ox, topCy + ry * 0.5 + 3);
  c.lineTo(ox - 3, topCy + ry * 0.5 + 6);
  c.lineTo(ox - 3, gcy + ry * 0.5);
  c.stroke();
  c.strokeStyle = css(PINK, 0.55);
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(ox - 4, topCy + ry * 0.5 + 6);
  c.lineTo(ox - 4, gcy + ry * 0.5);
  c.stroke();
  // ── the ladder, up its front-right to the rim and over it ──
  const lx = cx + rx * 0.5;
  const lTop = topCy + Math.sqrt(1 - 0.25) * ry - 7,
    lBot = by - pz - 2;
  c.strokeStyle = "#151824";
  c.lineWidth = 1.3;
  c.beginPath();
  for (const d of [-3, 3]) {
    c.moveTo(lx + d, lBot);
    c.lineTo(lx + d, lTop);
    c.quadraticCurveTo(lx + d, lTop - 5, lx + d - 2, lTop - 5);
  }
  for (let y = lBot - 3; y > lTop; y -= 3.6) {
    c.moveTo(lx - 3, y);
    c.lineTo(lx + 3, y);
  }
  c.stroke();
  c.strokeStyle = css(CYAN, 0.55);
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(lx + 3.7, lBot);
  c.lineTo(lx + 3.7, lTop);
  c.stroke();
  c.strokeStyle = "rgba(230,236,255,0.35)";
  c.beginPath();
  c.moveTo(lx - 3.6, lBot);
  c.lineTo(lx - 3.6, lTop);
  c.stroke();
  // ── the platform's front face, and its front railing ──
  const fg = c.createLinearGradient(0, by - pz, 0, by);
  fg.addColorStop(0, css(STEEL[3]));
  fg.addColorStop(1, css(STEEL[1]));
  c.fillStyle = fg;
  c.fillRect(x0, by - pz, f.w, pz);
  c.fillStyle = "rgba(240,244,255,0.6)";
  c.fillRect(x0, by - pz, f.w, 0.7);
  c.fillStyle = css(PINK, 0.6);
  c.fillRect(x0, by - pz, 1, pz);
  c.fillStyle = css(CYAN, 0.5);
  c.fillRect(x1 - 1, by - pz, 1, pz);
  for (let x = x0 + 6; x < x1 - 3; x += 12) {
    ellipse(c, x, by - pz / 2, 0.8, 0.8);
    c.fillStyle = "#1a1d28";
    c.fill();
  }
  c.fillStyle = "rgba(6,4,12,0.6)";
  c.fillRect(x0 + 1, by - 1, f.w - 2, 1);
  railing(c, x0 + 2, x1 - 2, by - pz, 7, (f.w - 4) / 3);
  // Corner posts' rim lights.
  c.fillStyle = css(PINK, 0.6);
  c.fillRect(x0 + 1.5, by - pz - 9, 0.8, 9);
  c.fillStyle = css(CYAN, 0.5);
  c.fillRect(x1 - 2.3, by - pz - 9, 0.8, 9);
  // A drip glinting off the rim.
  if (detail) {
    ellipse(c, cx - rx * 0.6, topCy + ry * 0.85 + 3, 0.7, 1.1);
    c.fillStyle = "rgba(220,245,255,0.85)";
    c.fill();
  }
}

/** A block's ground shadow (into one blurred layer). */
function blockShadow(s: Ctx, f: Rect) {
  if (isTank(f)) {
    const T = tankFrame(f);
    boxShadow(s, { x: f.x, y: T.by - T.pd, w: f.w, h: T.pd }, T.pz + 2);
    const zTop = T.gcy - T.topCy + T.rise;
    for (let z = 0; z <= zTop; z += 6) {
      ellipse(s, T.cx + SUN.x * z, T.gcy + SUN.y * z, T.rx, T.ry);
      s.fill();
    }
  } else {
    const z = acHeight(f);
    boxShadow(s, { x: f.x, y: f.y + z, w: f.w, h: f.h - z }, z);
  }
}

function block(c: Ctx, f: Rect, index: number) {
  if (isTank(f)) waterTank(c, f, 600 + index * 7);
  else acUnit(c, f, 500 + index * 13);
}

// ───────────────────────────── floor ─────────────────────────────

/** The paver field, inside a membrane margin round the roof's edges. */
const PAVE = { x0: 14, x1: W - 14, y0: 36, y1: H - 16 };
const COLS = 20,
  ROWS = 17;
const PW = (PAVE.x1 - PAVE.x0) / COLS,
  PH = (PAVE.y1 - PAVE.y0) / ROWS;
const inPave = (x: number, y: number) =>
  x > PAVE.x0 && x < PAVE.x1 && y > PAVE.y0 && y < PAVE.y1;

/** How wet the roof is (0..1): low patches hold the rain. */
const wetness = (x: number, y: number) =>
  smooth(0.44, 0.7, fbm(x / 260, y / 170, 501, 3));

/** The neon the wet floor mirrors at (x, y), as light to add (RGB, unscaled). */
function reflection(x: number, y: number): RGB {
  let r = 0,
    g = 0,
    b = 0;
  // The signs behind the parapet pour long streaks down the wet roof.
  const fall = Math.exp(-Math.max(0, y - 20) / 210);
  if (fall > 0.03)
    for (const [lx, col, s] of SIGN_LIGHTS) {
      const dx = (x - lx) / 74;
      if (dx * dx > 9) continue;
      const k = Math.exp(-dx * dx) * fall * s;
      r += col[0] * k;
      g += col[1] * k;
      b += col[2] * k;
    }
  return [r, g, b];
}

function roofTone(x: number, y: number): RGB {
  const n = fbm(x / 300, y / 200, 511, 3);
  const m = valueNoise(x / 46, y / 32, 513);
  const wet = wetness(x, y);
  let col: RGB;
  if (inPave(x, y)) {
    let t = 0.6 + (n - 0.5) * 0.5 + (m - 0.5) * 0.12;
    t -= wet * 0.13;
    t -= smooth(170, 40, y) * 0.07;
    col = ramp(FLOOR, t);
    // Grime: oily blotches and old water marks.
    const gr = valueNoise(x / 90, y / 70, 517);
    col = mix(col, hex("#2c2a38"), clamp01((gr - 0.64) * 3) * 0.32);
    col = mix(col, hex("#4a5482"), wet * 0.22);
  } else {
    // The membrane margin: dark bitumen, grit on it.
    const grit = valueNoise(x / 2.4, y / 2.4, 521);
    col = ramp(TAR, 0.62 + (n - 0.5) * 0.3 + (grit - 0.5) * 0.3);
  }
  // The neon mirrored where it's wet, broken into streaks.
  const streak = 0.5 + 0.5 * valueNoise(x / 5, y / 46, 519);
  const [rr, gg, bb] = reflection(x, y);
  const k = (0.12 + wet * 0.55) * streak * 0.5;
  return [col[0] + rr * k, col[1] + gg * k, col[2] + bb * k];
}

/** The pavers: each its own tone, open joints, lit near edges, patched, chipped and cracked here and there. */
function pavers(c: Ctx) {
  const tones = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  const lit = new Path2D(),
    shade = new Path2D(),
    joints = new Path2D(),
    cracks = new Path2D(),
    chips = new Path2D();
  const patches: [number, number][] = [];
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLS; i++) {
      const x = PAVE.x0 + i * PW,
        y = PAVE.y0 + j * PH;
      tones[Math.floor(hash(i, j, 3) * 4)].rect(x + 1, y + 1, PW - 2, PH - 2);
      lit.moveTo(x + 1.5, y + PH - 2);
      lit.lineTo(x + 1.5, y + 1.6);
      lit.lineTo(x + PW - 2, y + 1.6);
      shade.moveTo(x + PW - 1.6, y + 2);
      shade.lineTo(x + PW - 1.6, y + PH - 1.6);
      shade.lineTo(x + 2, y + PH - 1.6);
      const h = hash(i, j, 9);
      if (h < 0.06) patches.push([x, y]);
      else if (h < 0.15) {
        // A crack wandering across.
        const r = srng(i * 131 + j * 7 + 1);
        let cx = x + 6 + r() * (PW - 12),
          cy = y + 2;
        cracks.moveTo(cx, cy);
        while (cy < y + PH - 3) {
          cx += (r() - 0.5) * 9;
          cy += 3 + r() * 5;
          cracks.lineTo(Math.max(x + 3, Math.min(x + PW - 3, cx)), cy);
        }
      } else if (h < 0.3) {
        // A chipped corner.
        const cx = h < 0.22 ? x + 1 : x + PW - 1,
          cy = hash(i, j, 13) < 0.5 ? y + 1 : y + PH - 1;
        const dx = cx < x + PW / 2 ? 1 : -1,
          dy = cy < y + PH / 2 ? 1 : -1;
        const s = 3 + hash(i, j, 15) * 4;
        chips.moveTo(cx, cy);
        chips.lineTo(cx + dx * s, cy);
        chips.lineTo(cx + dx * s * 0.3, cy + dy * s * 0.5);
        chips.lineTo(cx, cy + dy * s * 0.7);
        chips.closePath();
      }
    }
  for (let i = 0; i <= COLS; i++) {
    joints.moveTo(PAVE.x0 + i * PW, PAVE.y0);
    joints.lineTo(PAVE.x0 + i * PW, PAVE.y1);
  }
  for (let j = 0; j <= ROWS; j++) {
    joints.moveTo(PAVE.x0, PAVE.y0 + j * PH);
    joints.lineTo(PAVE.x1, PAVE.y0 + j * PH);
  }
  [
    "rgba(226,230,255,0.07)",
    "rgba(226,230,255,0.03)",
    "rgba(10,8,26,0.05)",
    "rgba(10,8,26,0.11)",
  ].forEach((f, k) => {
    c.fillStyle = f;
    c.fill(tones[k]);
  });
  // Replaced pavers: newer, paler concrete with crisp edges.
  for (const [x, y] of patches) {
    c.fillStyle = "rgba(196,202,232,0.13)";
    c.fillRect(x + 1.5, y + 1.5, PW - 3, PH - 3);
    c.strokeStyle = "rgba(230,234,255,0.22)";
    c.lineWidth = 0.8;
    c.strokeRect(x + 2, y + 2, PW - 4, PH - 4);
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  c.strokeStyle = "rgba(220,226,255,0.16)";
  c.lineWidth = 1;
  c.stroke(lit);
  c.strokeStyle = "rgba(10,8,24,0.28)";
  c.stroke(shade);
  c.strokeStyle = "rgba(12,10,26,0.5)";
  c.lineWidth = 1.8;
  c.stroke(joints);
  c.fillStyle = "rgba(14,12,28,0.55)";
  c.fill(chips);
  c.strokeStyle = "rgba(200,206,240,0.14)";
  c.lineWidth = 1;
  c.save();
  c.translate(0.6, 1);
  c.stroke(cracks);
  c.restore();
  c.strokeStyle = "rgba(14,12,28,0.55)";
  c.lineWidth = 1.1;
  c.stroke(cracks);
}

/**
 * Fine grain over the floor: aggregate in the concrete, painted once into a
 * tile at the bake's own scale and laid as a pattern.
 */
function grain(c: Ctx) {
  const T = 192;
  const t = c.getTransform();
  const k = Math.hypot(t.a, t.b) || 1;
  const cv = document.createElement("canvas");
  cv.width = cv.height = Math.ceil(T * k);
  const g = cv.getContext("2d")!;
  g.scale(cv.width / T, cv.height / T);
  texture(g, 0, 0, T, T, 1.5, (x, y) => {
    const a =
      (wrapNoise(x / 1.6, y / 1.6, 120, 31) - 0.5) * 0.3 +
      (wrapNoise(x / 8, y / 6, 24, 33, 32) - 0.5) * 0.14;
    return a > 0
      ? [200, 204, 236, Math.min(255, a * 280)]
      : [14, 12, 30, Math.min(255, -a * 340)];
  });
  const pat = c.createPattern(cv, "repeat")!;
  pat.setTransform(new DOMMatrix([T / cv.width, 0, 0, T / cv.height, 0, 0]));
  c.fillStyle = pat;
  c.fillRect(0, 0, W, H);
  cv.width = cv.height = 0;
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

const near = (R: Rect, x: number, y: number, pad: number) =>
  x > R.x - pad && x < R.x + R.w + pad && y > R.y - pad && y < R.y + R.h + pad;

/** Painted safety lines: the yellow warning line in from the roof's edges and a dashed ring round the tank. */
function paint(c: Ctx, blocks: readonly Rect[], rails: readonly Rect[]) {
  const r = rng(601);
  const lineStroke = (p: Path2D, col: string, lw: number, dash: number[]) => {
    c.save();
    c.setLineDash(dash);
    c.lineCap = "butt";
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.stroke(p);
    c.restore();
  };
  const edge = new Path2D();
  edge.moveTo(62, 860);
  edge.lineTo(62, 70);
  edge.lineTo(W - 62, 70);
  edge.lineTo(W - 62, 860);
  edge.moveTo(62, 860);
  edge.lineTo(W - 62, 860);
  // Worn paint: the line, then scuffs knocked out of it.
  c.save();
  c.globalAlpha = 0.62;
  lineStroke(edge, "#e6bb36", 4, []);
  c.restore();
  // The scuffs (floor-coloured), so the line reads old.
  c.fillStyle = "rgba(70,72,94,0.7)";
  for (let i = 0; i < 260; i++) {
    const t = r();
    let x: number, y: number;
    if (t < 0.28) [x, y] = [62, 70 + r() * 790];
    else if (t < 0.56) [x, y] = [W - 62, 70 + r() * 790];
    else if (t < 0.78) [x, y] = [62 + r() * (W - 124), 70];
    else [x, y] = [62 + r() * (W - 124), 860];
    c.fillRect(x - 2.5 + r() * 3, y - 2.5 + r() * 3, 1 + r() * 3, 1 + r() * 2);
  }
  // A dashed maintenance ring round each tank.
  for (const f of blocks) {
    if (!isTank(f)) continue;
    const T = tankFrame(f);
    const ring = new Path2D();
    ring.ellipse(
      T.cx,
      T.gcy + T.pz,
      f.w * 0.9,
      f.w * 0.9 * K,
      0,
      0,
      Math.PI * 2,
    );
    c.save();
    c.globalAlpha = 0.5;
    lineStroke(ring, "#e6bb36", 3, [14, 10]);
    c.restore();
  }
}

/** Shallow puddles in the low spots: night-dark mirrors full of neon, rain rings on them. */
const PUDDLES: [number, number, number][] = [
  [150, 812, 40],
  [600, 836, 30],
  [1040, 118, 34],
  [1478, 96, 26],
  [1262, 822, 36],
  [328, 104, 26],
  [1500, 566, 22],
  [100, 338, 20],
  [700, 320, 22],
  [930, 588, 20],
  [1380, 690, 18],
  [228, 560, 18],
];
const puddleOK = (
  [x, y, s]: [number, number, number],
  blocks: readonly Rect[],
  rails: readonly Rect[],
) =>
  !blocks.some((f) => near(f, x, y, s * 1.4 + 6)) &&
  !rails.some((R) => near(R, x, y, s * 1.4 + 8));
function puddleShape(x: number, y: number, s: number) {
  const pts: [number, number][] = [];
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k =
      0.68 + valueNoise(Math.cos(a) * 2 + x, Math.sin(a) * 2, 17) * 0.55;
    pts.push([x + Math.cos(a) * s * k * 1.35, y + Math.sin(a) * s * K * k]);
  }
  return pts;
}
function puddles(c: Ctx, blocks: readonly Rect[], rails: readonly Rect[]) {
  for (const P of PUDDLES) {
    if (!puddleOK(P, blocks, rails)) continue;
    const [x, y, s] = P;
    const r = srng(x * 3 + y);
    const pts = puddleShape(x, y, s);
    // Damp concrete round it.
    c.save();
    c.translate(x, y);
    c.scale(1.3, 1.4);
    c.translate(-x, -y);
    poly(c, pts);
    c.fillStyle = "rgba(18,16,40,0.2)";
    c.fill();
    c.restore();
    // The water: the night sky's dark, with the neon in it.
    poly(c, pts);
    const g = c.createLinearGradient(x, y - s * K, x, y + s * K);
    g.addColorStop(0, "#2a2848");
    g.addColorStop(0.5, "#3a3d62");
    g.addColorStop(1, "#4c5480");
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    const [rr, gg, bb] = reflection(x, y);
    const sum = rr + gg + bb;
    const near1: RGB = sum > 60 ? [rr, gg, bb] : r() < 0.5 ? PINK : CYAN;
    const m = Math.max(near1[0], near1[1], near1[2]) || 1;
    const tint: RGB = [
      (near1[0] / m) * 255,
      (near1[1] / m) * 255,
      (near1[2] / m) * 255,
    ];
    const other = tint[2] > tint[0] ? PINK : CYAN;
    // Neon smeared down the water toward us (reflections stretch toward the eye).
    c.globalCompositeOperation = "lighter";
    for (let k = 0; k < 4; k++) {
      const sx = x + (r() - 0.5) * s * 1.6,
        w = s * (0.25 + r() * 0.35);
      const col = k < 3 ? tint : k < 4 ? other : AMBER;
      const lg = c.createLinearGradient(0, y - s * K, 0, y + s * K);
      lg.addColorStop(0, css(col, 0));
      lg.addColorStop(0.4, css(col, 0.2));
      lg.addColorStop(1, css(col, 0.05));
      blob(c, sx, y + s * K * 0.1, w * 0.6, s * K * 0.95, col, 0.22);
      c.fillStyle = lg;
      c.fillRect(sx - 0.6, y - s * K * 0.6, 1.2, s * K * 1.5);
    }
    c.globalCompositeOperation = "source-over";
    // Rain rings.
    c.strokeStyle = "rgba(210,226,255,0.35)";
    c.lineWidth = 0.6;
    for (let k = 0; k < 3 + s / 8; k++) {
      const rx = x + (r() - 0.5) * s * 1.9,
        ry = y + (r() - 0.5) * s * K * 1.4,
        rs = 1.5 + r() * 4;
      c.beginPath();
      c.ellipse(rx, ry, rs, rs * K * 0.8, 0, 0, Math.PI * 2);
      c.stroke();
      if (rs > 3.5) {
        c.beginPath();
        c.ellipse(rx, ry, rs * 0.5, rs * K * 0.4, 0, 0, Math.PI * 2);
        c.stroke();
      }
    }
    // The far edge's shade on the water.
    const sh = c.createLinearGradient(0, y - s * K, 0, y - s * K * 0.3);
    sh.addColorStop(0, "rgba(8,6,20,0.35)");
    sh.addColorStop(1, "rgba(8,6,20,0)");
    c.fillStyle = sh;
    c.fillRect(x - s * 1.6, y - s * K * 1.2, s * 3.2, s * K);
    c.restore();
    // The near rim, wet and bright.
    c.strokeStyle = "rgba(200,220,255,0.42)";
    c.lineWidth = 0.9;
    c.beginPath();
    pts
      .slice(2, 9)
      .forEach(([px, py], i) =>
        i ? c.lineTo(px, py - 0.4) : c.moveTo(px, py - 0.4),
      );
    c.stroke();
  }
}

/** A domed roof drain: its clamp ring, slotted dome and the dark sump round it. */
function drain(c: Ctx, x: number, y: number, s: number) {
  ellipse(c, x, y, s * 1.5, s * 1.5 * K);
  c.fillStyle = "rgba(8,6,18,0.5)";
  c.fill();
  ellipse(c, x, y, s * 1.25, s * 1.25 * K);
  c.fillStyle = "#2a2a36";
  c.fill();
  c.strokeStyle = "rgba(200,206,236,0.35)";
  c.lineWidth = 0.8;
  c.beginPath();
  c.ellipse(x, y, s * 1.25, s * 1.25 * K, 0, Math.PI * 0.05, Math.PI * 0.95);
  c.stroke();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    ellipse(
      c,
      x + Math.cos(a) * s * 1.05,
      y + Math.sin(a) * s * 1.05 * K,
      0.9,
      0.7,
    );
    c.fillStyle = "#9aa0b8";
    c.fill();
  }
  // The dome, its slots.
  ellipse(c, x, y - s * 0.25, s * 0.8, s * 0.8 * K + s * 0.25);
  const g = c.createRadialGradient(
    x - s * 0.3,
    y - s * 0.6,
    0.5,
    x,
    y - s * 0.2,
    s,
  );
  g.addColorStop(0, "#8c90a8");
  g.addColorStop(0.6, "#3e4052");
  g.addColorStop(1, "#1b1c26");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(6,6,14,0.85)";
  c.lineWidth = 0.9;
  c.beginPath();
  for (let k = -2; k <= 2; k++) {
    c.moveTo(x + k * s * 0.28, y - s * 0.75);
    c.lineTo(x + k * s * 0.3, y + s * 0.3);
  }
  c.stroke();
  glow(c, x - s * 0.3, y - s * 0.5, s * 0.5, s * 0.4, PINK, 0.3);
}

/** A bolted steel hatch plate with diamond tread, lying flush with the pavers. */
function plate(c: Ctx, x: number, y: number, w: number, h: number) {
  c.fillStyle = "rgba(8,6,18,0.45)";
  c.fillRect(x - 1, y - 1, w + 3, h + 3);
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, css(STEEL[4]));
  g.addColorStop(1, css(STEEL[2]));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.save();
  c.beginPath();
  c.rect(x + 2, y + 2, w - 4, h - 4);
  c.clip();
  c.strokeStyle = "rgba(20,22,36,0.45)";
  c.lineWidth = 1;
  c.beginPath();
  for (let j = 0; j * 4 < h; j++)
    for (let i = 0; i * 7 < w + 7; i++) {
      const px = x + i * 7 + (j % 2) * 3.5,
        py = y + 2 + j * 4;
      const d = (i + j) % 2 ? 1 : -1;
      c.moveTo(px - 1.6, py - d * 0.8);
      c.lineTo(px + 1.6, py + d * 0.8);
    }
  c.stroke();
  // Rust bleeding in from the edges, the neon on its wet face.
  const rg = c.createLinearGradient(x, 0, x + w, 0);
  rg.addColorStop(0, "rgba(130,70,40,0.25)");
  rg.addColorStop(0.2, "rgba(130,70,40,0)");
  rg.addColorStop(0.85, "rgba(130,70,40,0)");
  rg.addColorStop(1, "rgba(130,70,40,0.3)");
  c.fillStyle = rg;
  c.fillRect(x, y, w, h);
  glow(c, x + w * 0.3, y + h * 0.4, w * 0.4, h * 0.4, PINK, 0.18);
  c.restore();
  c.strokeStyle = "rgba(235,240,255,0.5)";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(x + 0.5, y + h);
  c.lineTo(x + 0.5, y + 0.5);
  c.lineTo(x + w, y + 0.5);
  c.stroke();
  c.strokeStyle = "rgba(10,10,20,0.6)";
  c.beginPath();
  c.moveTo(x + w - 0.5, y + 1);
  c.lineTo(x + w - 0.5, y + h - 0.5);
  c.lineTo(x + 1, y + h - 0.5);
  c.stroke();
  for (const [bx, by] of [
    [x + 3, y + 2.5],
    [x + w - 3, y + 2.5],
    [x + 3, y + h - 2.5],
    [x + w - 3, y + h - 2.5],
  ]) {
    ellipse(c, bx, by, 1.4, 1.1);
    c.fillStyle = "#23252f";
    c.fill();
    ellipse(c, bx - 0.4, by - 0.3, 0.6, 0.45);
    c.fillStyle = "rgba(240,244,255,0.7)";
    c.fill();
  }
  // A hinge on the far edge and a lifting ring.
  c.fillStyle = "#2a2c38";
  c.fillRect(x + w * 0.3, y - 1, w * 0.4, 2);
  c.strokeStyle = "#1a1c26";
  c.lineWidth = 1.1;
  c.beginPath();
  c.ellipse(x + w / 2, y + h - 6, 3, 1.8, 0, 0, Math.PI * 2);
  c.stroke();
}

/** A rubber cable lying on the roof along a curve, clipped down every so often. */
function cable(
  c: Ctx,
  pts: [number, number][],
  col: string,
  lw: number,
  hi: string,
) {
  const path = new Path2D();
  path.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 4)
    path.bezierCurveTo(
      pts[1][0],
      pts[1][1],
      pts[2][0],
      pts[2][1],
      pts[3][0],
      pts[3][1],
    );
  else pts.slice(1).forEach(([x, y]) => path.lineTo(x, y));
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.translate(1.2, 1.6);
  c.strokeStyle = "rgba(6,4,14,0.45)";
  c.lineWidth = lw + 1;
  c.stroke(path);
  c.restore();
  c.save();
  c.lineCap = "round";
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.stroke(path);
  c.translate(-lw * 0.2, -lw * 0.25);
  c.strokeStyle = hi;
  c.lineWidth = Math.max(0.5, lw * 0.25);
  c.stroke(path);
  c.restore();
}
/** Where the point a fraction t along a polyline is. */
function along(p: [number, number][], t: number): [number, number] {
  let total = 0;
  for (let i = 1; i < p.length; i++)
    total += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  let d = t * total;
  for (let i = 1; i < p.length; i++) {
    const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (d <= l && l > 0)
      return [
        p[i - 1][0] + ((p[i][0] - p[i - 1][0]) * d) / l,
        p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * d) / l,
      ];
    d -= l;
  }
  return p[p.length - 1];
}
/**
 * Each rail's feed cables: out of its junction boxes along the roof, round a
 * corner and straight along a joint to the nearest roof edge.
 */
function railCables(R: Rect) {
  const cy = R.y + R.h / 2 + 3;
  const out: [number, number][][] = [];
  for (const side of [-1, 1]) {
    const x = side < 0 ? R.x : R.x + R.w;
    const pts: [number, number][] = [];
    // A short run with a little slack, out to the roof penetration.
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      pts.push([x + side * t * 54, cy + Math.sin(t * Math.PI) * 3]);
    }
    out.push(pts);
  }
  return out;
}
/** A pitch-pocket penetration: a little curbed box with a rain hood, where the feed goes down through the roof. */
function penetration(c: Ctx, x: number, y: number) {
  const w = 18,
    d = 10,
    h = 9;
  c.fillStyle = "rgba(6,4,14,0.45)";
  c.beginPath();
  c.ellipse(x + 3, y + 4, w * 0.75, d * 0.75, 0, 0, Math.PI * 2);
  c.fill();
  const top = y - h - d / 2;
  // Front face.
  const g = c.createLinearGradient(0, top + d, 0, y + d / 2);
  g.addColorStop(0, "#565b70");
  g.addColorStop(1, "#2c2f3d");
  c.fillStyle = g;
  c.fillRect(x - w / 2, top + d, w, h);
  // Top face.
  c.fillStyle = "#7a8098";
  c.fillRect(x - w / 2, top, w, d);
  c.fillStyle = "rgba(235,240,255,0.55)";
  c.fillRect(x - w / 2, top, w, 0.8);
  // Hood and the gland the cables enter.
  c.fillStyle = "#3c4052";
  c.fillRect(x - w / 2 + 3, top + 2, w - 6, d - 4);
  c.fillStyle = "#14141c";
  c.beginPath();
  c.arc(x, top + d / 2, 2.4, 0, Math.PI * 2);
  c.fill();
  // Sealant collar round the base.
  c.fillStyle = "rgba(20,18,30,0.6)";
  c.fillRect(x - w / 2 - 1.5, y + d / 2 - 1, w + 3, 1.6);
  c.fillStyle = "rgba(38,226,255,0.18)";
  c.fillRect(x - w / 2, top + d, 0.8, h);
}
function cables(c: Ctx, rails: readonly Rect[]) {
  for (const R of rails)
    for (const pts of railCables(R)) {
      cable(c, pts, "#14141c", 3.6, "rgba(150,160,210,0.45)");
      const thin = pts.map(([x, y]) => [x, y + 4]) as [number, number][];
      cable(c, thin, "#b4521e", 1.6, "rgba(255,190,140,0.55)");
      for (const t of [0.35, 0.7]) {
        const [x, y] = along(pts, t);
        c.fillStyle = "#6f7488";
        c.fillRect(x - 1.5, y - 2.5, 3, 9);
        c.fillStyle = "rgba(240,244,255,0.55)";
        c.fillRect(x - 1.5, y - 2.5, 0.6, 9);
      }
      const [ex, ey] = pts[pts.length - 1];
      penetration(c, ex, ey + 4);
    }
  // A grey conduit along the back membrane, clamped, with a pull box.
  c.fillStyle = "rgba(6,4,14,0.4)";
  c.fillRect(20, 30, W - 40, 3);
  c.fillStyle = "#5c6176";
  c.fillRect(20, 27, W - 40, 3.2);
  c.fillStyle = "rgba(220,226,250,0.45)";
  c.fillRect(20, 27, W - 40, 0.7);
  for (let x = 60; x < W - 30; x += 96) {
    c.fillStyle = "#3a3e50";
    c.fillRect(x, 26, 3, 5.5);
  }
  for (const x of [420, 1180]) {
    c.fillStyle = "#4a4f62";
    c.fillRect(x, 23, 22, 10);
    c.fillStyle = "rgba(230,236,255,0.4)";
    c.fillRect(x, 23, 22, 0.8);
    c.fillStyle = "#2a2d3a";
    c.fillRect(x + 2, 25, 18, 1);
  }
}

/** Litter and grime: butts, cans, wet leaves, moss in the joints near the edges, gravel on the membrane. */
function clutter(c: Ctx, blocks: readonly Rect[], rails: readonly Rect[]) {
  const r = rng(611);
  const free = (x: number, y: number, pad: number) =>
    !blocks.some((f) => near(f, x, y, pad)) &&
    !rails.some((R) => near(R, x, y, pad));
  const calm = (x: number, y: number) =>
    clamp01((Math.hypot((x - 800) / 1.3, y - 450) - 120) / 380);
  // Gravel along the membrane margin.
  for (let i = 0; i < 900; i++) {
    const t = r();
    let x: number, y: number;
    if (t < 0.4) [x, y] = [r() * W, 22 + r() * 14];
    else if (t < 0.6) [x, y] = [r() * 14, 30 + r() * 860];
    else if (t < 0.8) [x, y] = [W - r() * 14, 30 + r() * 860];
    else [x, y] = [r() * W, H - 16 + r() * 12];
    const s = 0.8 + r() * 1.6;
    c.fillStyle = r() < 0.5 ? "rgba(150,150,176,0.6)" : "rgba(10,10,20,0.5)";
    c.fillRect(x, y, s, s * 0.75);
  }
  // Moss in the joints by the edges.
  for (let i = 0; i < 70; i++) {
    const vertical = r() < 0.5;
    const j = Math.floor(r() * (vertical ? COLS + 1 : ROWS + 1));
    const x = vertical ? PAVE.x0 + j * PW : PAVE.x0 + r() * (PAVE.x1 - PAVE.x0);
    const y = vertical ? PAVE.y0 + r() * (PAVE.y1 - PAVE.y0) : PAVE.y0 + j * PH;
    if (calm(x, y) < 0.6 || !free(x, y, 8)) continue;
    const len = 4 + r() * 12;
    c.strokeStyle = r() < 0.5 ? "rgba(70,100,58,0.6)" : "rgba(52,78,48,0.6)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (vertical ? 0 : len), y + (vertical ? len * K : 0));
    c.stroke();
  }
  // Wet leaves blown into corners.
  for (let i = 0; i < 46; i++) {
    const x = 20 + r() * (W - 40),
      y = 40 + r() * (H - 70);
    const a = r() * Math.PI * 2,
      s = 2.5 + r() * 2.5,
      tone = r();
    if (calm(x, y) < 0.7 || !free(x, y, 6)) continue;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(1, 0.7);
    ellipse(c, 0, 0, s, s * 0.5);
    c.fillStyle = tone < 0.5 ? "#5a3a26" : "#6e4a22";
    c.fill();
    c.strokeStyle = "rgba(20,10,6,0.5)";
    c.lineWidth = 0.4;
    c.beginPath();
    c.moveTo(-s, 0);
    c.lineTo(s, 0);
    c.stroke();
    c.restore();
  }
  // Cigarette butts and bottle caps.
  for (let i = 0; i < 26; i++) {
    const x = 30 + r() * (W - 60),
      y = 50 + r() * (H - 90);
    const a = r() * Math.PI,
      kind = r();
    if (calm(x, y) < 0.5 || !free(x, y, 6)) continue;
    if (kind < 0.7) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = "#e8e2d6";
      c.fillRect(-2.2, -0.6, 3.2, 1.2);
      c.fillStyle = "#c98a48";
      c.fillRect(1, -0.6, 1.6, 1.2);
      c.restore();
    } else {
      ellipse(c, x, y, 1.6, 1.1);
      c.fillStyle = r() < 0.5 ? "#c23a3a" : "#d8b03a";
      c.fill();
    }
  }
  // Two crushed cans.
  for (const [x, y, col] of [
    [1530, 250, "#d23a4a"],
    [86, 640, "#3aa0c8"],
  ] as const) {
    if (!free(x, y, 8)) continue;
    ellipse(c, x + 1.5, y + 2, 6, 2.4);
    c.fillStyle = "rgba(6,4,14,0.4)";
    c.fill();
    poly(c, [
      [x - 5, y - 1],
      [x - 1, y - 3],
      [x + 5, y - 2],
      [x + 4, y + 2],
      [x - 2, y + 2.6],
      [x - 5, y + 1.4],
    ]);
    c.fillStyle = col;
    c.fill();
    c.fillStyle = "rgba(230,230,240,0.8)";
    c.fillRect(x + 3, y - 2, 1.6, 3.6);
    c.fillStyle = "rgba(255,255,255,0.6)";
    c.fillRect(x - 3, y - 1.6, 4, 0.7);
  }
  // A sprayed tag on the pavers by the back corner.
  const tag = new Path2D();
  tag.moveTo(1440, 788);
  tag.bezierCurveTo(1446, 770, 1462, 772, 1458, 790);
  tag.bezierCurveTo(1466, 770, 1484, 774, 1478, 792);
  tag.bezierCurveTo(1490, 776, 1508, 782, 1500, 798);
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.strokeStyle = "rgba(255,80,180,0.45)";
  c.lineWidth = 4;
  c.stroke(tag);
  c.strokeStyle = "rgba(60,230,255,0.35)";
  c.lineWidth = 1.2;
  c.translate(1.5, -1.5);
  c.stroke(tag);
  c.restore();
}

/** One electric rail at rest, painted exactly over its strip: channel, copper conductors on insulators, striped lips, junction boxes. */
function railArt(c: Ctx, R: Rect) {
  c.save();
  let L = R.w,
    D = R.h;
  if (R.h > R.w) {
    c.translate(R.x + R.w, R.y);
    c.rotate(Math.PI / 2);
    L = R.h;
    D = R.w;
  } else c.translate(R.x, R.y);
  const r = rng(Math.floor(R.x * 7 + R.y * 3) + 9100);
  const lip = Math.max(3, Math.round(D * 0.17));
  const wall = D * 0.2;
  const box = Math.min(30, Math.round(L * 0.05));
  // A faint idle glow on the wet roof round it (light only, the hardware stays inside the strip).
  glow(c, L / 2, D / 2, L * 0.56, D * 1.3, CYAN, 0.08);
  // The channel.
  c.fillStyle = "#090b13";
  c.fillRect(0, 0, L, D);
  const wg = c.createLinearGradient(0, lip, 0, lip + wall);
  wg.addColorStop(0, "#1a1e2c");
  wg.addColorStop(1, "#2c3a50");
  c.fillStyle = wg;
  c.fillRect(0, lip, L, wall);
  const fy0 = lip + wall,
    fy1 = D - lip;
  // Steel ties across the channel's floor.
  for (let x = box + 14; x < L - box - 6; x += 40) {
    c.fillStyle = "#1c2130";
    c.fillRect(x - 3, fy0, 6, fy1 - fy0);
    c.fillStyle = "rgba(150,170,210,0.25)";
    c.fillRect(x - 3, fy0, 6, 0.6);
  }
  // Idle current: a cyan wash along the channel.
  c.save();
  c.globalCompositeOperation = "lighter";
  const ig = c.createLinearGradient(0, lip, 0, D - lip);
  ig.addColorStop(0, css(CYAN, 0.05));
  ig.addColorStop(0.5, css(CYAN, 0.16));
  ig.addColorStop(1, css(CYAN, 0.06));
  c.fillStyle = ig;
  c.fillRect(box, lip, L - box * 2, D - lip * 2);
  c.restore();
  // Conductors on their insulators.
  const bars = [fy0 + 1.4, fy1 - 4.4];
  for (const by of bars) {
    for (let x = box + 34; x < L - box - 20; x += 40) {
      // A ceramic insulator: stacked sheds under the bar.
      for (let k = 0; k < 3; k++) {
        ellipse(c, x, by + 3.6 - k * 1.1, 2.6 - k * 0.4, 1);
        c.fillStyle = k === 2 ? "#e6eee8" : "#a9b8b2";
        c.fill();
      }
      c.fillStyle = "#1a1e28";
      c.fillRect(x - 0.6, by + 3.6, 1.2, Math.min(3, fy1 - by - 3.6));
    }
    const cg = c.createLinearGradient(0, by, 0, by + 2.6);
    cg.addColorStop(0, "#ffd6a2");
    cg.addColorStop(0.45, "#d27a3a");
    cg.addColorStop(1, "#6e3418");
    c.fillStyle = cg;
    c.fillRect(box, by, L - box * 2, 2.6);
    // Splices where lengths meet.
    for (let x = box + 120; x < L - box - 40; x += 150) {
      c.fillStyle = "#8a5a3a";
      c.fillRect(x - 3, by - 0.4, 6, 3.4);
      c.fillStyle = "rgba(255,220,180,0.6)";
      c.fillRect(x - 3, by - 0.4, 6, 0.6);
    }
    c.save();
    c.globalCompositeOperation = "lighter";
    c.strokeStyle = css(CYAN, 0.16);
    c.lineWidth = 3.6;
    c.beginPath();
    c.moveTo(box, by + 1.3);
    c.lineTo(L - box, by + 1.3);
    c.stroke();
    c.strokeStyle = css(mix(CYAN, WHITE, 0.6), 0.22);
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(box, by + 0.4);
    c.lineTo(L - box, by + 0.4);
    c.stroke();
    c.restore();
  }
  // The striped lips, worn.
  const stripes = (y0: number, y1: number) => {
    c.save();
    c.beginPath();
    c.rect(0, y0, L, y1 - y0);
    c.clip();
    c.fillStyle = "#17151d";
    c.fillRect(0, y0, L, y1 - y0);
    const h = y1 - y0;
    c.fillStyle = "#e3b42c";
    for (let sx = -h; sx < L + h; sx += 10) {
      poly(c, [
        [sx, y1],
        [sx + 5, y1],
        [sx + 5 + h, y0],
        [sx + h, y0],
      ]);
      c.fill();
    }
    // Scuffs and grime.
    for (let k = 0; k < L / 7; k++) {
      c.fillStyle =
        r() < 0.6 ? "rgba(20,18,26,0.55)" : "rgba(255,240,200,0.25)";
      c.fillRect(r() * L, y0 + r() * h, 1 + r() * 3, 0.8 + r());
    }
    const sg = c.createLinearGradient(0, y0, 0, y1);
    sg.addColorStop(0, "rgba(255,250,230,0.18)");
    sg.addColorStop(1, "rgba(10,8,20,0.3)");
    c.fillStyle = sg;
    c.fillRect(0, y0, L, h);
    c.restore();
  };
  stripes(0, lip);
  stripes(D - lip, D);
  c.fillStyle = "rgba(255,250,236,0.55)";
  c.fillRect(0, 0, L, 0.7);
  c.fillRect(0, D - lip, L, 0.6);
  c.fillStyle = "rgba(4,4,10,0.6)";
  c.fillRect(0, lip - 0.6, L, 0.9);
  c.fillRect(0, D - 0.8, L, 0.8);
  // Bolts along the lips.
  for (let x = box + 14; x < L - box; x += 40)
    for (const y of [lip / 2, D - lip / 2]) {
      ellipse(c, x, y, 1.1, 0.8);
      c.fillStyle = "#3a3c48";
      c.fill();
      ellipse(c, x - 0.3, y - 0.3, 0.45, 0.35);
      c.fillStyle = "rgba(255,255,255,0.65)";
      c.fill();
    }
  // The junction boxes, one at each end, a warning light on each.
  for (const ex of [0, L - box]) {
    const top = 1,
      front = D - 8;
    const tg = c.createLinearGradient(ex, top, ex + box, front);
    tg.addColorStop(0, css(STEEL[4]));
    tg.addColorStop(1, css(STEEL[3]));
    c.fillStyle = tg;
    c.fillRect(ex, top, box, front - top);
    c.strokeStyle = "rgba(14,16,26,0.55)";
    c.lineWidth = 0.7;
    c.strokeRect(ex + 2, top + 2, box - 4, front - top - 4);
    const fg = c.createLinearGradient(0, front, 0, D);
    fg.addColorStop(0, css(STEEL[2]));
    fg.addColorStop(1, css(STEEL[0]));
    c.fillStyle = fg;
    c.fillRect(ex, front, box, D - front);
    c.fillStyle = "rgba(240,244,255,0.6)";
    c.fillRect(ex, front - 0.4, box, 0.8);
    c.fillRect(ex, top, box, 0.6);
    c.fillStyle = css(PINK, 0.6);
    c.fillRect(ex, top, 0.8, D - top);
    c.fillStyle = css(CYAN, 0.55);
    c.fillRect(ex + box - 0.8, top, 0.8, D - top);
    for (const [sx, sy] of [
      [ex + 3, top + 3],
      [ex + box - 3, top + 3],
      [ex + 3, front - 3],
      [ex + box - 3, front - 3],
    ]) {
      ellipse(c, sx, sy, 0.8, 0.6);
      c.fillStyle = "#23252f";
      c.fill();
    }
    // A lightning warning on its front.
    const tx = ex + box * 0.3,
      ty = front + (D - front) / 2;
    poly(c, [
      [tx, ty - 2.8],
      [tx + 3.2, ty + 2.6],
      [tx - 3.2, ty + 2.6],
    ]);
    c.fillStyle = "#f2c230";
    c.fill();
    c.strokeStyle = "#1a1820";
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(tx + 0.5, ty - 1.4);
    c.lineTo(tx - 0.7, ty + 0.6);
    c.lineTo(tx + 0.6, ty + 0.6);
    c.lineTo(tx - 0.4, ty + 2.1);
    c.stroke();
    // Vents on the front.
    c.fillStyle = "rgba(6,6,12,0.7)";
    for (let k = 0; k < 3; k++)
      c.fillRect(ex + box * 0.55 + k * 3, front + 2, 1.4, D - front - 4);
    // The warning lamp: a red dome in a wire cage.
    const lx = ex + box / 2,
      ly = top + (front - top) * 0.5;
    glow(c, lx, ly, 13, 11, RED, 0.5);
    ellipse(c, lx, ly + 1.4, 4.2, 2.2);
    c.fillStyle = "#1c1e28";
    c.fill();
    ellipse(c, lx, ly, 3.4, 3);
    const lg = c.createRadialGradient(lx - 1, ly - 1, 0.3, lx, ly, 3.4);
    lg.addColorStop(0, "#fff0e8");
    lg.addColorStop(0.4, "#ff5a4a");
    lg.addColorStop(1, "#8a1420");
    c.fillStyle = lg;
    c.fill();
    c.strokeStyle = "rgba(20,20,30,0.8)";
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(lx, ly - 3);
    c.lineTo(lx, ly + 3);
    c.moveTo(lx - 3.4, ly);
    c.lineTo(lx + 3.4, ly);
    c.stroke();
    glow(c, lx, ly, 5, 4, [255, 120, 100], 0.6);
    // A cable gland where the feed comes in.
    const gx = ex === 0 ? 0 : L - 2.5;
    c.fillStyle = "#2a2c38";
    c.fillRect(gx, D / 2 + 1, 2.5, 4);
  }
  c.restore();
}

function floor(c: Ctx, layout: CourtLayout) {
  const blocks = layout.obstacles;
  const rails = layout.hazards
    .filter((h) => h.kind === "rail" && h.rect)
    .map((h) => h.rect!);
  texture(c, 0, 0, W, H, 4, roofTone);
  pavers(c);
  grain(c);
  paint(c, blocks, rails);
  puddles(c, blocks, rails);
  // Drains in three of the puddles, bolted hatches.
  for (const [x, y] of [
    [150, 812],
    [1262, 822],
    [1040, 118],
  ] as const)
    if (puddleOK([x, y, 30], blocks, rails)) drain(c, x, y, 7);
  for (const [x, y, w, h] of [
    [1424, 326, 56, 34],
    [112, 520, 50, 32],
  ] as const)
    if (!blocks.some((f) => near(f, x + w / 2, y + h / 2, 50)))
      plate(c, x, y, w, h);
  cables(c, rails);
  clutter(c, blocks, rails);
  // The neon's light: the signs' spill along the back, the rails' idle glow.
  for (const S of SIGNS) {
    if (S.x < -200 || S.x > W + 200) continue;
    const [a, b] = SIGN_COLS[S.kind];
    glow(c, S.x, 40, S.w * 1.1, 90, a, 0.16);
    glow(c, S.x + S.w * 0.3, 30, S.w * 0.6, 50, b, 0.1);
  }
  for (const R of rails)
    glow(c, R.x + R.w / 2, R.y + R.h / 2, R.w * 0.7, 70, CYAN, 0.07);
  // The parapet's lamps pool warm light at its foot.
  for (const lx of LAMPS) glow(c, lx, WALL_FOOT + 14, 110, 46, WARM, 0.2);
  // The tank's sticker and the AC units' rim lights on the wet roof.
  for (const f of blocks) {
    if (isTank(f)) {
      glow(c, f.x + f.w * 0.62, f.y + f.h + 10, 40, 14, CYAN, 0.12);
      glow(c, f.x + f.w * 0.3, f.y + f.h + 10, 40, 14, PINK, 0.12);
    } else {
      glow(c, f.x - 4, f.y + f.h - 4, 26, 14, PINK, 0.12);
      glow(c, f.x + f.w + 4, f.y + f.h - 4, 26, 14, CYAN, 0.1);
    }
  }
  // Shadows: the blocks, the parapet along the back, the rails' boxes.
  shadowLayer(
    c,
    (s) => {
      blocks.forEach((f) => blockShadow(s, f));
      s.fillRect(0, 0, W, WALL_FOOT + SUN.y * 56 + 4);
      for (const R of rails) {
        const box = Math.min(30, Math.round(R.w * 0.05));
        for (const ex of [R.x, R.x + R.w - box])
          boxShadow(s, { x: ex, y: R.y + 9, w: box, h: R.h - 9 }, 8);
      }
    },
    0.46,
    undefined,
    "8,6,20",
  );
  // Contact shade right where each block stands.
  for (const f of blocks) {
    blob(c, f.x + f.w / 2, f.y + f.h - 1, f.w * 0.6, 4, NIGHT, 0.55);
    blob(c, f.x + f.w / 2 + 4, f.y + f.h + 1, f.w * 0.7, 8, NIGHT, 0.28);
  }
  // Cool light from the clouds over the middle, the edges falling off.
  c.save();
  c.globalCompositeOperation = "soft-light";
  const g = c.createRadialGradient(800, 380, 40, 800, 450, 780);
  g.addColorStop(0, "rgba(200,200,255,0.45)");
  g.addColorStop(1, "rgba(200,200,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
  grade(c, 0, 0, W, H, [255, 120, 210], [60, 200, 255], 0.2);
  vignette(c, 0, 0, W, H, W / 2, H / 2, 480, 1000, NIGHT, 0.34);
  edges(c);
  // The rails after the grade, crisp and exactly on their strips.
  for (const R of rails) railArt(c, R);
  // The parapet's face, after the grade so it meets the stands exactly.
  parapet(c, 0, W, 0, WALL_FOOT + 6, true);
  contact(c, 0, WALL_FOOT - 1, W, 18, 0.4, "8,6,20");
  rain(c, 0, W, 0, WALL_FOOT, 1);
  rain(c, 0, W, WALL_FOOT, H, 0.3);
}

/** The roof's edges: the side and front copings' inner lips. */
function edges(c: Ctx) {
  for (const [x0, w, dir] of [
    [0, 10, 1],
    [W - 10, 10, -1],
  ] as const) {
    const g = c.createLinearGradient(
      dir > 0 ? x0 : x0 + w,
      0,
      dir > 0 ? x0 + w : x0,
      0,
    );
    g.addColorStop(0, "rgba(8,6,20,0.55)");
    g.addColorStop(1, "rgba(8,6,20,0)");
    c.fillStyle = g;
    c.fillRect(x0, 0, w, H);
  }
  // The front coping's back edge, catching the neon.
  c.fillStyle = "#3a3c50";
  c.fillRect(0, H - 6, W, 6);
  const fg = c.createLinearGradient(0, H - 6, 0, H);
  fg.addColorStop(0, "rgba(220,226,255,0.35)");
  fg.addColorStop(1, "rgba(220,226,255,0.05)");
  c.fillStyle = fg;
  c.fillRect(0, H - 6, W, 6);
  c.fillStyle = "rgba(8,6,20,0.6)";
  c.fillRect(0, H - 7, W, 1.2);
  for (let x = 96; x < W; x += 192) {
    c.fillStyle = "rgba(10,10,20,0.45)";
    c.fillRect(x, H - 6, 1, 6);
  }
  for (const S of SIGNS) {
    if (S.x < -100 || S.x > W + 100) continue;
    glow(c, S.x, H - 3, S.w * 0.6, 4, SIGN_COLS[S.kind][0], 0.12);
  }
}

// ───────────────────────────── round the court ─────────────────────────────
// All painted in world coordinates (each strip translates its canvas), so
// stands, beyond, apron and surround are one picture.

const STANDS_H = 96,
  BEYOND_H = 192,
  APRON_H = 96;
/** The top of the world painted (the beyond's top edge). */
const TOP = -STANDS_H - BEYOND_H;
/** The back parapet: its coping's top, its fascia, its brick face down to the roof. */
const COPING = -34,
  FASCIA = -28,
  FACE = -22,
  FOOT = WALL_FOOT - 2;
/** Our roof's parapets end here (the side copings stand just outside the court). */
const ROOF_X0 = -16,
  ROOF_X1 = W + 16;
/** Where the sky meets the far city's glow. */
const HORIZON = -150;
/** How far down the middle row of towers is painted (hidden below by the roofs). */
const MID_BOT = 90;

/** Rain: static streaks from a grid of world cells, so every strip draws the same drops. */
function rain(
  c: Ctx,
  x0: number,
  x1: number,
  ya: number,
  yb: number,
  amount = 1,
) {
  if (yb <= ya || x1 <= x0) return;
  const S = 80;
  const paths = [new Path2D(), new Path2D(), new Path2D()];
  for (let j = Math.floor((ya - 30) / S); j <= Math.floor(yb / S); j++)
    for (
      let i = Math.floor((x0 - 10) / S);
      i <= Math.floor((x1 + 10) / S);
      i++
    ) {
      const r = srng(i * 7919 + j * 104729 + 1234567);
      for (let k = 0; k < 7; k++) {
        const x = i * S + r() * S,
          y = j * S + r() * S,
          len = 8 + r() * 18,
          b = Math.floor(r() * 3),
          keep = r();
        if (keep > amount) continue;
        paths[b].moveTo(x, y);
        paths[b].lineTo(x - len * 0.16, y + len);
      }
    }
  c.save();
  c.beginPath();
  c.rect(x0, ya, x1 - x0, yb - ya);
  c.clip();
  c.lineCap = "round";
  c.lineWidth = 0.7;
  [0.07, 0.12, 0.2].forEach((a, k) => {
    c.strokeStyle = `rgba(196,210,255,${a})`;
    c.stroke(paths[k]);
  });
  c.restore();
}

// ── the far skyline ──
type Bldg = { x0: number; x1: number; top: number; seed: number };
const FAR: Bldg[] = (() => {
  const r = rng(707);
  const list: Bldg[] = [];
  for (let x = -880; x < 2480;) {
    const needle = r() < 0.08;
    const w = needle ? 10 + r() * 8 : 20 + r() * 46;
    const top = needle ? -262 - r() * 14 : -238 + r() * 66;
    list.push({ x0: x, x1: x + w, top, seed: Math.floor(r() * 1e9) });
    x += w;
  }
  return list;
})();
const FAR_TOP = (() => {
  const t = new Float32Array(3400);
  for (const B of FAR)
    for (let x = Math.ceil(B.x0); x < B.x1; x++)
      if (x + 880 >= 0 && x + 880 < 3400) t[x + 880] = B.top;
  return t;
})();
const farTop = (x: number) =>
  FAR_TOP[Math.max(0, Math.min(3399, Math.floor(x) + 880))];

function skyColor(x: number, y: number): RGB {
  const v = clamp01((y - TOP) / (HORIZON - TOP));
  let col = mix(hex("#070514"), hex("#2a1744"), Math.pow(v, 1.5));
  // The city's glow on the low sky: magenta, a breath of teal.
  col = mix(col, hex("#6e2c74"), smooth(0.5, 1.05, v) * 0.55);
  col = mix(
    col,
    hex("#1f5a78"),
    smooth(0.3, 0.9, valueNoise(x / 400, 3, 711)) * v * 0.15,
  );
  // Rain clouds, lit from below by the city.
  const cl = fbm(x / 230, y / 40, 701, 3);
  const k = smooth(0.46, 0.72, cl) * (0.3 + 0.7 * v);
  col = mix(col, mix(hex("#3e2458"), hex("#93407e"), v), k * 0.6);
  // Curtains of rain.
  const veil = valueNoise(x / 26 + y / 90, y / 300, 713);
  col = mix(col, hex("#5a4a8a"), clamp01((veil - 0.6) * 2) * 0.12);
  // The far skyline: hazy blue-violet blocks, glowing at their feet.
  const ft = farTop(x);
  if (y > ft) {
    let b = mix(hex("#30285a"), hex("#251b46"), clamp01((y - ft) / 70));
    b = mix(b, hex("#3e3070"), (valueNoise(x / 9, y / 26, 703) - 0.4) * 0.3);
    b = mix(b, hex("#7a3a7c"), smooth(-170, -100, y) * 0.55);
    // Its top edge catches the glow.
    if (y < ft + 1.5) b = mix(b, hex("#6a5a9a"), 0.5);
    col = b;
  }
  return col;
}

/** The far towers' lit windows (tiny), and the red lights on the tallest. */
function farLights(c: Ctx, x0: number, x1: number) {
  const warm = new Path2D(),
    cool = new Path2D();
  for (const B of FAR) {
    if (B.x1 < x0 || B.x0 > x1) continue;
    const r = rng(B.seed);
    const sx = 4 + Math.floor(r() * 3),
      sy = 6 + Math.floor(r() * 2),
      p = 0.12 + r() * 0.2;
    for (let y = B.top + 4; y < -96; y += sy)
      for (let x = B.x0 + 3; x < B.x1 - 3; x += sx) {
        const t = r();
        if (t > p) continue;
        (r() < 0.65 ? warm : cool).rect(x, y, 1.8, 2.2);
      }
    if (B.top < -248 && !sparse) {
      glow(c, (B.x0 + B.x1) / 2, B.top - 8, 6, 6, RED, 0.6);
      c.strokeStyle = "rgba(60,50,100,0.9)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo((B.x0 + B.x1) / 2, B.top);
      c.lineTo((B.x0 + B.x1) / 2, B.top - 8);
      c.stroke();
    }
  }
  c.fillStyle = "rgba(255,206,150,0.5)";
  c.fill(warm);
  c.fillStyle = "rgba(190,214,255,0.45)";
  c.fill(cool);
}

// ── the middle row of towers ──
type Tower = Bldg & {
  setback: number;
  inset: number;
  lit: number;
  sx: number;
  sy: number;
  tone: number;
  water: boolean;
  mast: boolean;
  blade: RGB | null;
};
const MID: Tower[] = (() => {
  const r = rng(801);
  const list: Tower[] = [];
  for (let x = -880; x < 2480;) {
    const w = 64 + r() * 116;
    const tall = r();
    const top = tall < 0.16 ? -236 - r() * 24 : -130 - r() * 84;
    list.push({
      x0: x,
      x1: x + w,
      top,
      seed: Math.floor(r() * 1e9),
      setback: r() < 0.35 ? 10 + r() * 22 : 0,
      inset: 6 + r() * 12,
      lit: 0.2 + r() * 0.26,
      sx: 9 + Math.floor(r() * 5),
      sy: 11 + Math.floor(r() * 4),
      tone: r(),
      water: r() < 0.32,
      mast: r() < 0.3,
      blade: r() < 0.3 ? pick([PINK, CYAN, AMBER, VIOLET], r()) : null,
    });
    x += w - 1;
  }
  return list;
})();
/** A tall tower in the middle of the view with a big video screen on it. */
const SCREEN_TOWER: Tower = {
  x0: 950,
  x1: 1110,
  top: -258,
  seed: 4242,
  setback: 0,
  inset: 10,
  lit: 0.3,
  sx: 11,
  sy: 13,
  tone: 0.3,
  water: false,
  mast: true,
  blade: null,
};

function tower(c: Ctx, B: Tower, ya: number, yb: number) {
  const r = rng(B.seed);
  const w = B.x1 - B.x0;
  const sb = B.setback;
  const outline = () => {
    c.beginPath();
    if (sb) {
      c.rect(B.x0 + w * 0.18, B.top, w * 0.64, sb + 1);
      c.rect(B.x0, B.top + sb, w, MID_BOT - B.top - sb);
    } else c.rect(B.x0, B.top, w, MID_BOT - B.top);
  };
  if (MID_BOT < ya || B.top > yb) return;
  outline();
  const g = c.createLinearGradient(0, B.top, 0, MID_BOT);
  const base = mix(hex("#1b1530"), hex("#221a3a"), B.tone);
  g.addColorStop(0, css(mix(base, hex("#3a2c5a"), 0.5)));
  g.addColorStop(0.3, css(base));
  g.addColorStop(1, css(mix(base, hex("#0e0a1a"), 0.5)));
  c.fillStyle = g;
  c.fill();
  c.save();
  outline();
  c.clip();
  // Windows: lit in clusters (warm rooms, cool offices, TV blue, a pink one).
  const paths = [
    new Path2D(),
    new Path2D(),
    new Path2D(),
    new Path2D(),
    new Path2D(),
  ];
  const ww = B.sx * 0.55,
    wh = B.sy * 0.58;
  let j = 0;
  for (let y = B.top + B.inset; y < Math.min(yb, 46); y += B.sy, j++) {
    if (y + wh < ya) continue;
    let i = 0;
    for (let x = B.x0 + 5; x < B.x1 - 5 - ww; x += B.sx, i++) {
      const p = B.lit * (0.4 + 1.2 * valueNoise(i / 3 + B.x0, j / 2, 805));
      const h = hash(i, j, B.seed & 0xffff);
      const k = h < p ? Math.floor(hash(i, j, 7) * 4) : 4;
      paths[k].rect(x, y, ww, wh);
    }
  }
  const fills = [
    "rgba(255,200,130,0.62)",
    "rgba(206,226,255,0.55)",
    "rgba(110,160,255,0.55)",
    "rgba(255,130,200,0.55)",
    "rgba(80,90,140,0.18)",
  ];
  paths.forEach((p, k) => {
    c.fillStyle = fills[k];
    c.fill(p);
  });
  // Floor bands every few storeys.
  if (B.tone > 0.5) {
    c.fillStyle = "rgba(6,4,14,0.45)";
    for (let y = B.top + B.inset - 2; y < 46; y += B.sy * 3)
      c.fillRect(B.x0, y, w, 1.5);
  }
  // Its edges: lit by the signs from the left, the street's glow at its foot.
  c.fillStyle = css(PINK, 0.18);
  c.fillRect(B.x0, B.top, 1.5, MID_BOT - B.top);
  c.fillStyle = "rgba(4,2,10,0.35)";
  c.fillRect(B.x1 - 3, B.top, 3, MID_BOT - B.top);
  c.restore();
  // The roof line catching the glow.
  c.fillStyle = "rgba(120,100,170,0.6)";
  if (sb) {
    c.fillRect(B.x0 + w * 0.18, B.top, w * 0.64, 1);
    c.fillRect(B.x0, B.top + sb, w * 0.18, 1);
    c.fillRect(B.x0 + w * 0.82, B.top + sb, w * 0.18, 1);
  } else c.fillRect(B.x0, B.top, w, 1);
  // A blade sign down its face.
  if (B.blade && !sparse) {
    const bx = B.x0 + 8 + r() * (w - 24),
      by = B.top + 18 + r() * 30,
      bh = 34 + r() * 30;
    c.fillStyle = "#120d1e";
    c.fillRect(bx - 4, by, 8, bh);
    const p = new Path2D();
    p.rect(bx - 3, by + 1, 6, bh - 2);
    neon(c, p, B.blade, 0.9);
    const dots = new Path2D();
    for (let y = by + 6; y < by + bh - 4; y += 7) {
      dots.moveTo(bx + 1.6, y);
      dots.arc(bx, y, 1.6, 0, Math.PI * 2);
    }
    neon(c, dots, mix(B.blade, WHITE, 0.3), 0.7);
    glow(c, bx, by + bh / 2, 18, bh * 0.7, B.blade, 0.18);
  }
  // On the roof: a water tower, a mast.
  if (B.water && !sparse)
    waterTower(
      c,
      B.x0 + w * (0.3 + r() * 0.4),
      (sb ? B.top + sb : B.top) + 1,
      0.62,
      0.35,
    );
  if (B.mast && !sparse)
    antenna(c, B.x0 + w * (0.2 + r() * 0.6), B.top + 1, 22 + r() * 30, 0.3);
}

/** The big video screen on the middle tower: an abstract loop frozen mid-frame. */
function videoScreen(c: Ctx) {
  const x = 968,
    y = -246,
    w = 124,
    h = 66;
  glow(c, x + w / 2, y + h / 2, w * 0.9, h * 1.1, VIOLET, 0.25);
  c.fillStyle = "#0c0814";
  c.fillRect(x - 3, y - 3, w + 6, h + 6);
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#ff4fb4");
  g.addColorStop(0.5, "#7a3cff");
  g.addColorStop(1, "#28d6ff");
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  // Big soft shapes: a sun, waves, sparkles.
  ellipse(c, x + w * 0.36, y + h * 0.48, 20, 20);
  c.fillStyle = "rgba(255,236,160,0.85)";
  c.fill();
  c.strokeStyle = "rgba(20,10,60,0.5)";
  c.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    c.beginPath();
    for (let px = x; px <= x + w; px += 4) {
      const py = y + h * (0.62 + k * 0.13) + Math.sin(px / 9 + k) * 3;
      if (px === x) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.stroke();
  }
  neon(c, starPath(x + w * 0.78, y + h * 0.28, 7), WHITE, 1);
  // Scan lines.
  c.fillStyle = "rgba(0,0,0,0.18)";
  for (let py = y; py < y + h; py += 2) c.fillRect(x, py, w, 0.7);
  c.restore();
  c.strokeStyle = "#2a2440";
  c.lineWidth = 2;
  c.strokeRect(x - 2, y - 2, w + 4, h + 4);
}

/** The bulkhead lamps on the parapet's face (their light falls on the roof too). */
const LAMPS = [128, 560, 1040, 1472];

/** Our roof's back parapet: coping, fascia and its brick face down to the roof (on the floor too, so the two meet). */
function parapet(
  c: Ctx,
  x0: number,
  x1: number,
  ya: number,
  yb: number,
  onFloor = false,
) {
  c.save();
  c.beginPath();
  c.rect(x0, ya, x1 - x0, yb - ya);
  c.clip();
  const ca = Math.max(x0, ROOF_X0),
    cb = Math.min(x1, ROOF_X1);
  const fa = Math.max(x0, 0),
    fb = Math.min(x1, W);
  // ── the brick face ──
  if (fb > fa && yb > FACE && ya < FOOT + 1) {
    const top = Math.max(ya, FACE),
      bot = Math.min(yb, FOOT + 1);
    texture(
      c,
      fa,
      top,
      fb - fa,
      bot - top,
      onFloor ? 0.5 : 0.5 * cell,
      (x, y) => {
        const ry = y - FACE;
        const row = Math.floor(ry / 7);
        const off = row % 2 ? 11 : 0;
        const col = Math.floor((x + off) / 22);
        const fy = ry - row * 7,
          fx = x + off - col * 22;
        const v = clamp01(ry / (FOOT - FACE));
        if (fy < 1.1 || fx < 1.1) return mix(hex("#2c2532"), hex("#16111a"), v);
        const h = hash(col, row, 41);
        let t =
          0.62 +
          (h - 0.5) * 0.34 +
          (valueNoise(x / 3, y / 3, 43) - 0.5) * 0.16 -
          v * 0.28;
        if (fy < 2.2) t += 0.1;
        if (fx > 20) t -= 0.06;
        let k = ramp(BRICK, t);
        const st = valueNoise(x / 6, y / 40, 45);
        k = mix(k, hex("#80708a"), clamp01((st - 0.74) * 3) * 0.28);
        return mix(k, hex("#5a4a8a"), 0.12);
      },
    );
    const r = rng(931);
    // Water stains under the coping, damp along the foot.
    const sg = c.createLinearGradient(0, FACE, 0, FACE + 8);
    sg.addColorStop(0, "rgba(6,4,14,0.55)");
    sg.addColorStop(1, "rgba(6,4,14,0)");
    c.fillStyle = sg;
    c.fillRect(fa, FACE, fb - fa, 8);
    for (let x = 6 + r() * 30; x < W; x += 20 + r() * 60) {
      const len = 6 + r() * 26,
        w = 2 + r() * 5;
      if (x < fa - 10 || x > fb + 10) continue;
      const g = c.createLinearGradient(0, FACE, 0, FACE + len);
      g.addColorStop(0, "rgba(10,6,16,0.35)");
      g.addColorStop(1, "rgba(10,6,16,0)");
      c.fillStyle = g;
      c.fillRect(x, FACE, w, len);
    }
    // A conduit along the top, clamped.
    c.fillStyle = "#3a3c4e";
    c.fillRect(fa, FACE + 5, fb - fa, 2.4);
    c.fillStyle = "rgba(220,226,255,0.35)";
    c.fillRect(fa, FACE + 5, fb - fa, 0.6);
    for (let x = 40; x < W; x += 80) {
      if (x < fa - 4 || x > fb + 4) continue;
      c.fillStyle = "#23242e";
      c.fillRect(x, FACE + 4, 2, 4.4);
    }
    // A torn poster, two tags, an electrical box with stickers, scuppers.
    const poster = (x: number, hue: RGB) => {
      const y = FACE + 9;
      c.fillStyle = "rgba(226,214,200,0.82)";
      poly(c, [
        [x, y],
        [x + 24, y + 1],
        [x + 25, y + 21],
        [x + 14, y + 23],
        [x + 10, y + 19],
        [x + 1, y + 22],
      ]);
      c.fill();
      ellipse(c, x + 12, y + 9, 6, 6);
      c.fillStyle = css(hue, 0.85);
      c.fill();
      c.fillStyle = "rgba(30,20,40,0.8)";
      c.fillRect(x + 4, y + 16, 16, 2);
      c.fillRect(x + 4, y + 2.5, 10, 1.4);
    };
    poster(640, PINK);
    poster(668, CYAN);
    const tag = (x: number, col: RGB, edge: RGB) => {
      const y = FACE + 16;
      const p = new Path2D();
      p.moveTo(x, y + 6);
      p.bezierCurveTo(x + 2, y - 6, x + 14, y - 6, x + 12, y + 5);
      p.bezierCurveTo(x + 16, y - 7, x + 30, y - 4, x + 26, y + 6);
      p.bezierCurveTo(x + 34, y - 2, x + 44, y + 2, x + 40, y + 8);
      c.save();
      c.lineCap = "round";
      c.lineJoin = "round";
      c.strokeStyle = css(edge, 0.7);
      c.lineWidth = 5.5;
      c.stroke(p);
      c.strokeStyle = css(col, 0.85);
      c.lineWidth = 3.4;
      c.stroke(p);
      c.strokeStyle = css(col, 0.5);
      c.lineWidth = 0.8;
      c.beginPath();
      for (const d of [6, 19, 33]) {
        c.moveTo(x + d, y + 7);
        c.lineTo(x + d, y + 12 + (d % 5));
      }
      c.stroke();
      c.restore();
    };
    tag(372, PINK, [40, 20, 70]);
    tag(1196, CYAN, [60, 20, 70]);
    const bx = 940;
    c.fillStyle = "rgba(6,4,14,0.5)";
    c.fillRect(bx + 2, FACE + 4, 28, 24);
    c.fillStyle = css(STEEL[3]);
    c.fillRect(bx, FACE + 2, 28, 22);
    c.fillStyle = "rgba(235,240,255,0.5)";
    c.fillRect(bx, FACE + 2, 28, 0.8);
    c.strokeStyle = "rgba(14,16,26,0.6)";
    c.lineWidth = 0.7;
    c.strokeRect(bx + 2, FACE + 4, 24, 18);
    for (const [sx, sy, col] of [
      [bx + 4, FACE + 7, "#ff5ab4"],
      [bx + 15, FACE + 12, "#3ae0ff"],
      [bx + 8, FACE + 15, "#ffd34a"],
    ] as const) {
      c.fillStyle = col;
      c.fillRect(sx, sy, 8, 5);
    }
    c.fillStyle = "#2a2c38";
    c.fillRect(bx + 12, FACE - 2, 3, 5);
    for (const sx of [700, 1300, 260]) {
      if (sx < fa - 20 || sx > fb + 20) continue;
      c.fillStyle = "#0a0810";
      c.fillRect(sx, FOOT - 9, 14, 6);
      c.fillStyle = css(STEEL[3]);
      c.fillRect(sx - 1, FOOT - 10, 16, 1.2);
      const dg = c.createLinearGradient(0, FOOT - 3, 0, FOOT + 1);
      dg.addColorStop(0, "rgba(10,6,16,0.5)");
      dg.addColorStop(1, "rgba(10,6,16,0)");
      c.fillStyle = dg;
      c.fillRect(sx + 3, FOOT - 3, 8, 4);
    }
    // The membrane turned up the wall at its foot, under a termination bar.
    c.fillStyle = "#1d1c27";
    c.fillRect(fa, FOOT - 7, fb - fa, 8);
    c.fillStyle = "#6a6e84";
    c.fillRect(fa, FOOT - 8, fb - fa, 1.4);
    c.fillStyle = "rgba(230,236,255,0.4)";
    c.fillRect(fa, FOOT - 8, fb - fa, 0.5);
    for (let x = 20; x < W; x += 40) {
      if (x < fa - 2 || x > fb + 2) continue;
      c.fillStyle = "#2e3040";
      c.fillRect(x, FOOT - 7.8, 1, 1);
    }
    // Moss at the foot.
    for (let x = r() * 40; x < W; x += 30 + r() * 90) {
      const w = 6 + r() * 20;
      if (x < fa - 30 || x > fb + 10) continue;
      ellipse(c, x + w / 2, FOOT - 0.5, w / 2, 2.2);
      c.fillStyle = "rgba(56,84,50,0.65)";
      c.fill();
    }
    // The lamps: caged bulkheads, their light down the wall.
    for (const lx of LAMPS) {
      if (lx < fa - 60 || lx > fb + 60) continue;
      const ly = FACE + 11;
      glow(c, lx, ly + 10, 34, 22, WARM, 0.3);
      c.fillStyle = "#1c1a24";
      c.fillRect(lx - 5, ly - 4, 10, 8);
      ellipse(c, lx, ly, 3.6, 3);
      const lg = c.createRadialGradient(lx - 1, ly - 1, 0.2, lx, ly, 3.6);
      lg.addColorStop(0, "#fffbea");
      lg.addColorStop(0.6, "#ffd88a");
      lg.addColorStop(1, "#c87a2a");
      c.fillStyle = lg;
      c.fill();
      c.strokeStyle = "rgba(20,16,20,0.85)";
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(lx - 3.6, ly);
      c.lineTo(lx + 3.6, ly);
      c.moveTo(lx, ly - 3);
      c.lineTo(lx, ly + 3);
      c.stroke();
      glow(c, lx, ly, 10, 8, [255, 220, 160], 0.6);
    }
    // Rim light along the face's ends.
    c.fillStyle = css(PINK, 0.35);
    c.fillRect(0, FACE, 1.2, FOOT - FACE);
    c.fillStyle = css(CYAN, 0.3);
    c.fillRect(W - 1.2, FACE, 1.2, FOOT - FACE);
  }
  // ── the fascia: the coping's front edge, a drip lip ──
  if (fb > fa && yb > FASCIA && ya < FACE) {
    const g = c.createLinearGradient(0, FASCIA, 0, FACE);
    g.addColorStop(0, css(STEEL[3]));
    g.addColorStop(1, css(STEEL[1]));
    c.fillStyle = g;
    c.fillRect(fa, FASCIA, fb - fa, FACE - FASCIA);
    c.fillStyle = "rgba(10,10,20,0.7)";
    c.fillRect(fa, FACE - 0.8, fb - fa, 1);
    c.fillStyle = "rgba(220,228,255,0.35)";
    c.fillRect(fa, FACE - 1.8, fb - fa, 0.6);
    for (let x = 0; x <= W; x += 96) {
      if (x < fa - 2 || x > fb + 2) continue;
      c.fillStyle = "rgba(10,10,20,0.5)";
      c.fillRect(x, FASCIA, 1, FACE - FASCIA);
    }
  }
  // ── the coping's top: wet steel, the signs behind mirrored in it ──
  if (cb > ca && yb > COPING && ya < FASCIA) {
    const g = c.createLinearGradient(0, COPING, 0, FASCIA);
    g.addColorStop(0, css(STEEL[2]));
    g.addColorStop(0.6, css(STEEL[4]));
    g.addColorStop(1, css(STEEL[5]));
    c.fillStyle = g;
    c.fillRect(ca, COPING, cb - ca, FASCIA - COPING);
    for (const S of SIGNS) {
      if (S.x + S.w < ca || S.x - S.w > cb) continue;
      const [a, b] = SIGN_COLS[S.kind];
      glow(c, S.x - S.w * 0.1, COPING + 3, S.w * 0.55, 3.5, a, 0.6);
      glow(c, S.x + S.w * 0.3, COPING + 3, S.w * 0.3, 3, b, 0.4);
    }
    for (let x = 0; x <= W; x += 96) {
      if (x < ca - 2 || x > cb + 2) continue;
      c.fillStyle = "rgba(10,10,20,0.55)";
      c.fillRect(x, COPING, 1, FASCIA - COPING);
      c.fillStyle = "rgba(240,244,255,0.4)";
      c.fillRect(x + 1, COPING, 0.6, FASCIA - COPING);
    }
    c.fillStyle = "rgba(10,8,20,0.6)";
    c.fillRect(ca, COPING, cb - ca, 0.8);
    c.fillStyle = "rgba(245,248,255,0.7)";
    c.fillRect(ca, FASCIA - 0.8, cb - ca, 0.8);
    // Drops beaded on it.
    const r = rng(941);
    for (let i = 0; i < 160; i++) {
      const x = ROOF_X0 + r() * (ROOF_X1 - ROOF_X0),
        y = COPING + 1 + r() * 4;
      if (x < ca || x > cb) continue;
      c.fillStyle = "rgba(240,246,255,0.6)";
      c.fillRect(x, y, 0.8, 0.6);
    }
  }
  c.restore();
}

/** Behind the court: the sky, the far skyline, the middle towers, our roof's signs, towers and masts, the parapet. */
function backdrop(c: Ctx, x0: number, x1: number, ya: number, yb: number) {
  c.save();
  c.beginPath();
  c.rect(x0, ya, x1 - x0, yb - ya);
  c.clip();
  const top = Math.max(ya, TOP - 2),
    bot = Math.min(yb, -100);
  if (bot > top) {
    texture(c, x0, top, x1 - x0, bot - top, 2 * cell, skyColor);
    farLights(c, x0, x1);
    // The haze over the far city.
    c.save();
    c.globalCompositeOperation = "screen";
    const g = c.createLinearGradient(0, -230, 0, -120);
    g.addColorStop(0, "rgba(120,70,150,0)");
    g.addColorStop(1, "rgba(120,70,150,0.35)");
    c.fillStyle = g;
    c.fillRect(x0, -230, x1 - x0, 130);
    c.restore();
  }
  for (const B of MID) if (B.x1 > x0 && B.x0 < x1) tower(c, B, ya, yb);
  if (SCREEN_TOWER.x1 > x0 && SCREEN_TOWER.x0 < x1) {
    tower(c, SCREEN_TOWER, ya, yb);
    videoScreen(c);
  }
  // Rain haze over the towers, so the signs in front stand out.
  c.fillStyle = "rgba(52,38,88,0.24)";
  c.fillRect(x0, Math.max(ya, TOP), x1 - x0, MID_BOT - TOP);
  // The street's glow rising between the towers and our roof.
  c.save();
  c.globalCompositeOperation = "screen";
  const lg = c.createLinearGradient(0, -130, 0, 40);
  lg.addColorStop(0, "rgba(130,50,140,0)");
  lg.addColorStop(0.7, "rgba(130,50,140,0.42)");
  lg.addColorStop(1, "rgba(150,70,150,0.5)");
  c.fillStyle = lg;
  c.fillRect(x0, -130, x1 - x0, 170);
  c.restore();
  rain(c, x0, x1, ya, Math.min(yb, COPING), 0.8);
  // Behind our parapet: water towers and masts on the roof.
  if (!sparse) {
    for (const [x, s] of [
      [568, 1],
      [1064, 0.9],
    ] as const)
      if (x + 40 > x0 && x - 40 < x1) waterTower(c, x, COPING - 2, s);
    for (const [x, h] of [
      [118, 104],
      [1500, 86],
      [-60, 70],
    ] as const)
      if (x + 30 > x0 && x - 30 < x1) antenna(c, x, COPING - 2, h);
  }
  for (const S of SIGNS)
    if (S.base < 0 && S.x + S.w > x0 && S.x - S.w < x1) sign(c, S);
  parapet(c, x0, x1, ya, yb);
  rain(c, x0, x1, Math.max(ya, COPING), yb, 1);
  c.restore();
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

// ── in front and all round: the facades, the neighbours' roofs, the street ──

/** Street level: where the facades meet the sidewalk, the curbs, the far side. */
const STREET = 1480,
  CURB = 1516,
  FAR_CURB = 1668,
  FAR_WALK = 1700;

/**
 * A building's front: our own (drop 0) and the neighbours', whose roofs lie
 * `drop` px lower (so drawn that much further down). Its roof runs from its
 * back coping (COPING + drop) to its front edge (H + drop); its facade from
 * there down to the street.
 */
type Facade = {
  x0: number;
  x1: number;
  drop: number;
  seed: number;
  /** Window columns: spacing, width and the first one's left edge. */
  col: number;
  colW: number;
  off: number;
  tone: RGB;
  /** Where a fire escape climbs its face (x of its left edge), if it has one. */
  escape?: number;
};
const FACADES: Facade[] = [
  {
    x0: ROOF_X0,
    x1: ROOF_X1,
    drop: 0,
    seed: 11,
    col: 100,
    colW: 50,
    off: 30,
    tone: hex("#2c2742"),
    escape: 1176,
  },
  {
    x0: -716,
    x1: -76,
    drop: 64,
    seed: 12,
    col: 84,
    colW: 42,
    off: 22,
    tone: hex("#36222e"),
    escape: -566,
  },
  {
    x0: 1678,
    x1: 2318,
    drop: 40,
    seed: 13,
    col: 92,
    colW: 46,
    off: 24,
    tone: hex("#1e2b38"),
  },
  {
    x0: -1000,
    x1: -770,
    drop: 150,
    seed: 14,
    col: 80,
    colW: 40,
    off: 20,
    tone: hex("#272236"),
  },
  {
    x0: 2370,
    x1: 2640,
    drop: 130,
    seed: 15,
    col: 88,
    colW: 44,
    off: 20,
    tone: hex("#2a2030"),
  },
];
const OURS = FACADES[0];
const facadeAt = (x: number) => FACADES.find((F) => x >= F.x0 && x < F.x1);
const frontOf = (F: Facade) => H + F.drop;
const backOf = (F: Facade) => COPING + F.drop;
/** Window rows: tops from under the cornice, a storey apart, above the shops. */
const STOREY = 112,
  WIN_H = 58;
const rowsOf = (F: Facade) => {
  const out: number[] = [];
  for (let y = frontOf(F) + 64; y + WIN_H < STREET - 100; y += STOREY)
    out.push(y);
  return out;
};

function streetTone(x: number, y: number): RGB {
  const n = valueNoise(x / 40, y / 14, 951);
  if (y < CURB) {
    const v = (y - STREET) / (CURB - STREET);
    return mix(
      mix(hex("#3c3752"), hex("#2e2a42"), v),
      hex("#4a4462"),
      (n - 0.5) * 0.3,
    );
  }
  if (y < FAR_CURB) {
    let col = mix(hex("#1e1b2c"), hex("#15121f"), n * 0.7);
    // The wet road mirrors the neon in long streaks.
    const st = 0.4 + 0.6 * valueNoise(x / 6, y / 50, 953);
    const p = smooth(0.5, 0.85, valueNoise(x / 150, 1, 955)) * st;
    const q = smooth(0.5, 0.85, valueNoise(x / 130, 2, 957)) * st;
    const a = smooth(0.62, 0.9, valueNoise(x / 110, 3, 959)) * st;
    col = [
      col[0] + PINK[0] * p * 0.22 + CYAN[0] * q * 0.16 + AMBER[0] * a * 0.14,
      col[1] + PINK[1] * p * 0.22 + CYAN[1] * q * 0.16 + AMBER[1] * a * 0.14,
      col[2] + PINK[2] * p * 0.22 + CYAN[2] * q * 0.16 + AMBER[2] * a * 0.14,
    ];
    return col;
  }
  if (y < FAR_WALK) return mix(hex("#2e2a40"), hex("#3a3550"), n * 0.5);
  return mix(hex("#17121f"), hex("#0e0a16"), valueNoise(x / 120, y / 80, 961));
}

/** The city's ground colour anywhere round the roof (world px): one function for the apron and the surround. */
function cityTone(
  x: number,
  y: number,
): RGB | [number, number, number, number] {
  if (y >= STREET) return streetTone(x, y);
  const F = facadeAt(x);
  if (F) {
    if (y < frontOf(F)) {
      if (F === OURS || y < backOf(F)) return [0, 0, 0, 0];
      // A neighbour's roof: bitumen and gravel, wet in patches.
      const n = fbm(x / 140, y / 100, 963, 2);
      const grit = valueNoise(x / 3, y / 3, 965);
      let col = ramp(TAR, 0.62 + (n - 0.5) * 0.5 + (grit - 0.5) * 0.2);
      const wet = smooth(0.55, 0.75, valueNoise(x / 90, y / 60, 967));
      col = mix(col, hex("#3c4266"), wet * 0.35);
      return col;
    }
    // The facade: stucco panels, rain streaks down them, the street's glow at the foot.
    const v = clamp01((y - frontOf(F)) / (STREET - frontOf(F)));
    let col = mix(F.tone, mix(F.tone, NIGHT, 0.35), v * 0.6);
    col = mix(
      col,
      hex("#4a3a62"),
      (valueNoise(x / 60, y / 50, 969) - 0.5) * 0.3,
    );
    const st = valueNoise(x / 3.5, y / 70, 971);
    col = mix(col, NIGHT, clamp01((st - 0.6) * 2) * 0.25);
    col = mix(col, hex("#5a2c5c"), smooth(0.75, 1, v) * 0.4);
    return col;
  }
  // An alley: a dark drop between buildings, the street's glow far below.
  if (y < COPING - 4) return [0, 0, 0, 0];
  const v = clamp01((y - COPING) / (STREET - COPING));
  let col = mix(hex("#1a1228"), hex("#22182e"), v);
  // Brick walls far down either side, a lit window or two, the street's glow.
  const wall = valueNoise(x / 6, y / 30, 973);
  col = mix(col, hex("#3a2440"), clamp01((wall - 0.55) * 2) * 0.35);
  col = mix(col, hex("#4a2450"), smooth(0.8, 1, v) * 0.6);
  // It opens at the back onto the street behind: fade in from the backdrop.
  const a = Math.round(smooth(COPING - 4, COPING + 60, y) * 255);
  return [col[0], col[1], col[2], a];
}

/** One window: frame, glass (a lit room or the night mirrored), sill and lintel. */
function cityWindow(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: () => number,
  detail: boolean,
) {
  const lit = r(),
    hue = r(),
    blind = r(),
    extra = r();
  c.fillStyle = "rgba(10,6,18,0.85)";
  c.fillRect(x - 2, y - 2, w + 4, h + 4);
  if (lit < 0.42) {
    const col: RGB =
      hue < 0.55
        ? [255, 196, 122]
        : hue < 0.8
          ? [210, 226, 255]
          : hue < 0.93
            ? [110, 150, 255]
            : [255, 130, 200];
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, css(mix(col, NIGHT, 0.25)));
    g.addColorStop(1, css(mix(col, NIGHT, 0.55)));
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    if (detail) {
      if (blind < 0.4) {
        // Blinds half down.
        c.fillStyle = "rgba(40,24,30,0.35)";
        const bh = h * (0.2 + blind);
        for (let by = y; by < y + bh; by += 3) c.fillRect(x, by, w, 1.6);
      } else if (blind < 0.8) {
        // Curtains drawn to the sides.
        c.fillStyle = css(mix(col, [90, 30, 60], 0.6), 0.85);
        c.fillRect(x, y, w * 0.22, h);
        c.fillRect(x + w * 0.8, y, w * 0.2, h);
      }
      if (extra < 0.25) {
        // A plant on the sill inside.
        ellipse(c, x + w * 0.7, y + h - 6, 5, 5);
        c.fillStyle = "rgba(30,50,30,0.85)";
        c.fill();
      } else if (extra < 0.4) {
        // A lamp's bright spot.
        glow(c, x + w * 0.3, y + h * 0.4, 9, 9, [255, 240, 200], 0.5);
      }
    }
    glow(c, x + w / 2, y + h + 6, w * 0.7, 10, col, 0.18);
  } else {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#1a1a30");
    g.addColorStop(1, "#0c0a18");
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    // The neon across the street, mirrored in the dark glass.
    c.save();
    c.globalCompositeOperation = "lighter";
    const sx = x + r() * w * 0.7;
    c.fillStyle = css(hue < 0.5 ? PINK : CYAN, 0.18);
    c.fillRect(sx, y, w * 0.18, h);
    c.restore();
  }
  // Mullion, sill, lintel.
  c.fillStyle = "rgba(12,8,20,0.9)";
  c.fillRect(x + w / 2 - 1, y, 2, h);
  c.fillRect(x, y + h * 0.42, w, 1.6);
  c.fillStyle = "#4a4460";
  c.fillRect(x - 4, y + h + 2, w + 8, 3);
  c.fillStyle = "rgba(220,226,255,0.4)";
  c.fillRect(x - 4, y + h + 2, w + 8, 0.7);
  c.fillStyle = "rgba(6,4,12,0.5)";
  c.fillRect(x - 3, y - 6, w + 6, 4);
}

/** A fire escape: a landing under each row of windows, zigzag stairs, a drop ladder. */
function fireEscape(c: Ctx, F: Facade, x: number) {
  const rows = rowsOf(F);
  const w = 130;
  c.save();
  c.strokeStyle = "#0e0b16";
  c.fillStyle = "#0e0b16";
  rows.forEach((wy, i) => {
    const ly = wy + WIN_H + 8;
    // The landing: grating (seen from above a little) and its rail.
    c.fillStyle = "#151020";
    c.fillRect(x, ly - 4, w, 5);
    c.strokeStyle = "rgba(20,14,28,0.95)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(x, ly - 22);
    c.lineTo(x + w, ly - 22);
    c.moveTo(x, ly - 12);
    c.lineTo(x + w, ly - 12);
    for (let px = x; px <= x + w; px += 8) {
      c.moveTo(px, ly - 22);
      c.lineTo(px, ly);
    }
    c.stroke();
    c.strokeStyle = css(PINK, 0.35);
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(x, ly - 22.6);
    c.lineTo(x + w, ly - 22.6);
    c.moveTo(x, ly - 4.4);
    c.lineTo(x + w, ly - 4.4);
    c.stroke();
    // Stairs down to the next landing.
    if (i < rows.length - 1) {
      const ny = rows[i + 1] + WIN_H + 8;
      const left = i % 2 === 0;
      const sx0 = left ? x + 10 : x + w - 10,
        sx1 = left ? x + w - 30 : x + 30;
      c.strokeStyle = "#120d1c";
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(sx0, ly);
      c.lineTo(sx1, ny - 4);
      c.moveTo(sx0, ly - 14);
      c.lineTo(sx1, ny - 18);
      c.stroke();
      c.lineWidth = 1;
      c.beginPath();
      for (let t = 0.08; t < 1; t += 0.08) {
        const px = sx0 + (sx1 - sx0) * t,
          py = ly + (ny - 4 - ly) * t;
        c.moveTo(px - 3, py);
        c.lineTo(px + 3, py);
      }
      c.stroke();
      c.strokeStyle = css(CYAN, 0.25);
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(sx0, ly - 14.6);
      c.lineTo(sx1, ny - 18.6);
      c.stroke();
    }
  });
  // The drop ladder off the last landing.
  const last = rows[rows.length - 1] + WIN_H + 8;
  c.strokeStyle = "#120d1c";
  c.lineWidth = 1.2;
  c.beginPath();
  for (const d of [w - 24, w - 14]) {
    c.moveTo(x + d, last);
    c.lineTo(x + d, last + 50);
  }
  for (let y = last + 5; y < last + 50; y += 5) {
    c.moveTo(x + w - 24, y);
    c.lineTo(x + w - 14, y);
  }
  c.stroke();
  c.restore();
}

/** A building's front, from its roof's front edge down to the street: parapet, cornice, windows, shops. */
function facade(c: Ctx, F: Facade, x0: number, x1: number, detail: boolean) {
  const top = frontOf(F);
  const a = Math.max(x0, F.x0),
    b = Math.min(x1, F.x1);
  if (b <= a) return;
  // The parapet's outer face under the coping, the cornice, its shadow.
  c.fillStyle = css(mix(F.tone, hex("#8a84a6"), 0.25));
  c.fillRect(a, top + 5, b - a, 23);
  const sg = c.createLinearGradient(0, top + 5, 0, top + 28);
  sg.addColorStop(0, "rgba(255,255,255,0.06)");
  sg.addColorStop(1, "rgba(6,4,14,0.3)");
  c.fillStyle = sg;
  c.fillRect(a, top + 5, b - a, 23);
  // The coping's top edge (the roof's lip) and its drip.
  const cg = c.createLinearGradient(0, top, 0, top + 6);
  cg.addColorStop(0, css(STEEL[5]));
  cg.addColorStop(1, css(STEEL[2]));
  c.fillStyle = cg;
  c.fillRect(a, top, b - a, 6);
  c.fillStyle = "rgba(6,4,14,0.6)";
  c.fillRect(a, top + 6, b - a, 1.2);
  const r = rng(F.seed * 977);
  // Scuppers with their stains down the face.
  for (let x = F.x0 + 60 + r() * 60; x < F.x1 - 30; x += 180 + r() * 160) {
    const sx = x;
    if (sx < a - 20 || sx > b + 20) continue;
    c.fillStyle = css(STEEL[3]);
    c.fillRect(sx - 4, top + 8, 8, 4);
    c.fillStyle = "#07050c";
    c.fillRect(sx - 3, top + 9, 6, 2.4);
    const dg = c.createLinearGradient(0, top + 12, 0, top + 60);
    dg.addColorStop(0, "rgba(8,4,14,0.45)");
    dg.addColorStop(1, "rgba(8,4,14,0)");
    c.fillStyle = dg;
    c.fillRect(sx - 3, top + 12, 6, 48);
  }
  // The cornice: a lit top, its face, and the shadow it throws.
  c.fillStyle = css(mix(F.tone, hex("#a8a2c6"), 0.4));
  c.fillRect(a, top + 28, b - a, 3);
  c.fillStyle = css(mix(F.tone, hex("#6a6488"), 0.3));
  c.fillRect(a, top + 31, b - a, 8);
  c.fillStyle = "rgba(6,4,14,0.25)";
  for (let x = F.x0 + 6; x < F.x1; x += 14)
    if (x > a - 8 && x < b + 8) c.fillRect(x, top + 33, 6, 5);
  const shg = c.createLinearGradient(0, top + 39, 0, top + 52);
  shg.addColorStop(0, "rgba(6,4,14,0.55)");
  shg.addColorStop(1, "rgba(6,4,14,0)");
  c.fillStyle = shg;
  c.fillRect(a, top + 39, b - a, 13);
  // Windows, storey by storey.
  const rows = rowsOf(F);
  for (const [j, wy] of rows.entries())
    for (let x = F.x0 + F.off, i = 0; x + F.colW < F.x1; x += F.col, i++) {
      if (x + F.colW + 8 < a || x - 8 > b) continue;
      const rr = srng(F.seed * 1000 + i * 31 + j * 7);
      cityWindow(c, x, wy, F.colW, WIN_H, rr, detail);
      // An AC box under some windows.
      if (detail && rr() < 0.22) {
        const ax = x + F.colW * (0.15 + rr() * 0.4),
          ay = wy + WIN_H + 6;
        c.fillStyle = "#4a4e62";
        c.fillRect(ax, ay, 22, 5);
        c.fillStyle = "#33364a";
        c.fillRect(ax, ay + 5, 22, 10);
        c.fillStyle = "rgba(10,10,20,0.6)";
        for (let k = 0; k < 4; k++) c.fillRect(ax + 2, ay + 7 + k * 2, 12, 0.8);
        c.fillStyle = "rgba(230,236,255,0.4)";
        c.fillRect(ax, ay, 22, 0.6);
        c.strokeStyle = "rgba(8,4,14,0.35)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(ax + 18, ay + 15);
        c.lineTo(ax + 18, ay + 40);
        c.stroke();
      }
    }
  if (F.escape !== undefined && F.escape + 140 > a && F.escape - 10 < b)
    fireEscape(c, F, F.escape);
  // The shops at street level: awnings, lit windows, small neon.
  const sy = STREET - 92;
  for (let x = F.x0 + 8, k = 0; x < F.x1 - 40; x += 150, k++) {
    const w = Math.min(138, F.x1 - 8 - x);
    if (x + w < a || x > b) continue;
    const rr = srng(F.seed * 50 + k);
    const col = pick([PINK, CYAN, AMBER, VIOLET, WARM], rr());
    const lit = rr() < 0.75;
    // The window.
    c.fillStyle = "#0c0814";
    c.fillRect(x, sy + 22, w, 66);
    if (lit) {
      const g = c.createLinearGradient(0, sy + 24, 0, sy + 86);
      g.addColorStop(0, "rgba(255,214,160,0.85)");
      g.addColorStop(1, "rgba(200,120,90,0.7)");
      c.fillStyle = g;
      c.fillRect(x + 3, sy + 25, w - 32, 58);
      if (detail) {
        // Shelves and goods.
        c.fillStyle = "rgba(60,30,40,0.55)";
        for (let sh = sy + 40; sh < sy + 80; sh += 13)
          c.fillRect(x + 3, sh, w - 32, 2);
        for (let q = 0; q < 10; q++) {
          c.fillStyle = css(pick([PINK, CYAN, AMBER, WHITE], rr()), 0.55);
          c.fillRect(
            x + 6 + rr() * (w - 42),
            sy + 30 + Math.floor(rr() * 4) * 13,
            4,
            7,
          );
        }
      }
    }
    // The door.
    c.fillStyle = lit ? "rgba(255,200,150,0.5)" : "#1a1424";
    c.fillRect(x + w - 26, sy + 30, 20, 58);
    c.fillStyle = "#0c0814";
    c.fillRect(x + w - 17, sy + 30, 2, 58);
    // The awning: stripes, its lit front edge, scalloped hem.
    const ag = sy + 4;
    c.fillStyle = css(mix(col, NIGHT, 0.45));
    c.fillRect(x - 4, ag, w + 8, 16);
    c.fillStyle = "rgba(255,255,255,0.18)";
    for (let s = x - 4; s < x + w + 4; s += 14) c.fillRect(s, ag, 7, 16);
    c.fillStyle = css(mix(col, WHITE, 0.3), 0.7);
    c.fillRect(x - 4, ag + 15, w + 8, 1.4);
    for (let s = x - 4; s < x + w + 4; s += 10) {
      ellipse(c, s + 5, ag + 17, 5, 2.6);
      c.fillStyle = css(mix(col, NIGHT, 0.5));
      c.fill();
    }
    // A small neon in the window, its light on the sidewalk.
    if (lit && detail) {
      const ic = new Path2D();
      const ix = x + 20,
        iy = sy + 46;
      if (k % 3 === 0) ic.arc(ix, iy, 8, 0, Math.PI * 2);
      else if (k % 3 === 1) {
        ic.moveTo(ix, iy + 7);
        ic.bezierCurveTo(ix - 11, iy - 1, ix - 6, iy - 11, ix, iy - 5);
        ic.bezierCurveTo(ix + 6, iy - 11, ix + 11, iy - 1, ix, iy + 7);
      } else ic.addPath(starPath(ix, iy, 9));
      neon(c, ic, col, 1.2);
    }
    if (lit) glow(c, x + w / 2, STREET + 14, w * 0.6, 20, col, 0.2);
  }
  // The corners: lit edges where the walls turn.
  c.fillStyle = css(PINK, 0.35);
  if (F.x0 >= a - 1 && F.x0 <= b) c.fillRect(F.x0, top, 1.4, STREET - top);
  c.fillStyle = css(CYAN, 0.3);
  if (F.x1 >= a && F.x1 <= b + 1)
    c.fillRect(F.x1 - 1.4, top, 1.4, STREET - top);
}

/** Our roof's side copings, just outside the court: their tops from the back coping to the front edge. */
function sideCopings(c: Ctx, x0: number, x1: number) {
  for (const [a, b, lit] of [
    [ROOF_X0, 0, 1],
    [W, ROOF_X1, -1],
  ] as const) {
    if (b < x0 || a > x1) continue;
    const g = c.createLinearGradient(a, 0, b, 0);
    g.addColorStop(0, css(lit > 0 ? STEEL[2] : STEEL[5]));
    g.addColorStop(0.5, css(STEEL[4]));
    g.addColorStop(1, css(lit > 0 ? STEEL[5] : STEEL[2]));
    c.fillStyle = g;
    c.fillRect(a, FASCIA, b - a, H - FASCIA);
    for (let y = 0; y < H; y += 96) {
      c.fillStyle = "rgba(10,10,20,0.5)";
      c.fillRect(a, y, b - a, 1);
      c.fillStyle = "rgba(240,244,255,0.35)";
      c.fillRect(a, y + 1, b - a, 0.6);
    }
    c.fillStyle = lit > 0 ? "rgba(6,4,12,0.6)" : "rgba(6,4,12,0.6)";
    c.fillRect(lit > 0 ? a : b - 1, FASCIA, 1, H - FASCIA);
    for (const S of SIGNS) {
      const d = Math.abs(S.x - (a + b) / 2);
      if (d > 500) continue;
      glow(
        c,
        (a + b) / 2,
        40,
        6,
        80,
        SIGN_COLS[S.kind][0],
        0.3 * (1 - d / 500),
      );
    }
  }
}

/** A box on a neighbour's roof (a stair hut): a wall with a lit door, a tar top. */
function hut(c: Ctx, f: Rect, z: number) {
  const by = f.y + f.h,
    front = by - z;
  c.fillStyle = css(TAR[3]);
  c.fillRect(f.x, f.y, f.w, front - f.y);
  c.fillStyle = "rgba(220,226,255,0.3)";
  c.fillRect(f.x, f.y, f.w, 1);
  c.fillStyle = css(STEEL[3]);
  c.fillRect(f.x, front - 3, f.w, 3);
  const g = c.createLinearGradient(0, front, 0, by);
  g.addColorStop(0, "#4a3444");
  g.addColorStop(1, "#24182a");
  c.fillStyle = g;
  c.fillRect(f.x, front, f.w, z);
  c.fillStyle = "rgba(6,4,12,0.3)";
  for (let y = front + 6; y < by; y += 7) c.fillRect(f.x, y, f.w, 0.8);
  const dx = f.x + f.w * 0.3;
  c.fillStyle = "#1a1220";
  c.fillRect(dx, by - z * 0.72, 22, z * 0.72);
  c.fillStyle = "rgba(255,210,150,0.25)";
  c.fillRect(dx + 2, by - z * 0.72 + 2, 18, z * 0.72 - 2);
  glow(c, dx + 11, by - z * 0.8, 22, 16, WARM, 0.45);
  ellipse(c, dx + 11, by - z * 0.8, 2.4, 1.8);
  c.fillStyle = "#fff0d0";
  c.fill();
  glow(c, dx + 11, by + 8, 30, 10, WARM, 0.25);
  c.fillStyle = css(PINK, 0.5);
  c.fillRect(f.x, front, 1, z);
  c.fillStyle = css(CYAN, 0.4);
  c.fillRect(f.x + f.w - 1, front, 1, z);
}

/** A low skylight: a glass top with mullions, the warm room under it showing through. */
function skylight(c: Ctx, f: Rect) {
  const z = 8,
    by = f.y + f.h,
    front = by - z;
  c.fillStyle = css(STEEL[2]);
  c.fillRect(f.x, f.y, f.w, front - f.y);
  const g = c.createLinearGradient(0, f.y, 0, front);
  g.addColorStop(0, "rgba(255,200,140,0.75)");
  g.addColorStop(1, "rgba(200,120,100,0.65)");
  c.fillStyle = g;
  c.fillRect(f.x + 3, f.y + 3, f.w - 6, front - f.y - 6);
  c.fillStyle = "rgba(30,24,40,0.85)";
  for (let x = f.x + f.w / 4; x < f.x + f.w - 2; x += f.w / 4)
    c.fillRect(x - 1, f.y + 2, 2, front - f.y - 4);
  glow(
    c,
    f.x + f.w / 2,
    f.y + (front - f.y) / 2,
    f.w * 0.6,
    f.h * 0.6,
    WARM,
    0.25,
  );
  c.fillStyle = "rgba(255,255,255,0.25)";
  c.fillRect(f.x + 4, f.y + 4, f.w * 0.3, 1);
  c.fillStyle = css(STEEL[1]);
  c.fillRect(f.x, front, f.w, z);
  c.fillStyle = "rgba(230,236,255,0.5)";
  c.fillRect(f.x, front, f.w, 0.7);
}

/** Rows of solar panels, tilted toward the front. */
function solar(c: Ctx, f: Rect) {
  const rows = 3;
  const rh = f.h / rows;
  for (let j = 0; j < rows; j++) {
    const y = f.y + j * rh;
    const g = c.createLinearGradient(0, y, 0, y + rh - 6);
    g.addColorStop(0, "#2a3a6a");
    g.addColorStop(1, "#141c3a");
    c.fillStyle = g;
    c.fillRect(f.x, y, f.w, rh - 8);
    c.strokeStyle = "rgba(150,170,230,0.35)";
    c.lineWidth = 0.6;
    c.beginPath();
    for (let x = f.x + 12; x < f.x + f.w; x += 12) {
      c.moveTo(x, y);
      c.lineTo(x, y + rh - 8);
    }
    c.moveTo(f.x, y + (rh - 8) / 2);
    c.lineTo(f.x + f.w, y + (rh - 8) / 2);
    c.stroke();
    glow(c, f.x + f.w * 0.3, y + rh * 0.3, f.w * 0.2, rh * 0.25, PINK, 0.25);
    glow(c, f.x + f.w * 0.75, y + rh * 0.3, f.w * 0.15, rh * 0.2, CYAN, 0.2);
    c.fillStyle = "#9aa2b8";
    c.fillRect(f.x, y + rh - 8, f.w, 1.2);
    c.fillStyle = "#151520";
    c.fillRect(f.x, y + rh - 6.8, f.w, 4);
  }
}

/** A vent stack (a short capped pipe) and a satellite dish. */
function vent(c: Ctx, x: number, y: number) {
  ellipse(c, x + 6, y + 1, 7, 3);
  c.fillStyle = "rgba(6,4,12,0.5)";
  c.fill();
  c.fillStyle = "#3a3c4e";
  c.fillRect(x - 3.5, y - 14, 7, 14);
  c.fillStyle = "rgba(255,90,180,0.4)";
  c.fillRect(x - 3.5, y - 14, 1, 14);
  ellipse(c, x, y - 15, 6, 2.6);
  c.fillStyle = "#5a5e74";
  c.fill();
  ellipse(c, x, y - 15.8, 4, 1.4);
  c.fillStyle = "#1a1a24";
  c.fill();
}
function dish(c: Ctx, x: number, y: number) {
  ellipse(c, x + 6, y + 1, 9, 3);
  c.fillStyle = "rgba(6,4,12,0.5)";
  c.fill();
  c.strokeStyle = "#2a2c3a";
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - 12);
  c.stroke();
  c.save();
  c.translate(x - 2, y - 18);
  c.rotate(-0.4);
  ellipse(c, 0, 0, 10, 7);
  const g = c.createRadialGradient(-3, -2, 1, 0, 0, 10);
  g.addColorStop(0, "#d6dae8");
  g.addColorStop(1, "#7a8098");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "#3a3e50";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(8, -6);
  c.stroke();
  c.restore();
}

type Item = {
  kind: "ac" | "tank" | "hut" | "sky" | "solar" | "vent" | "dish";
  f: Rect;
};
const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
/** What stands on the neighbours' roofs. */
const ITEMS: Item[] = [
  { kind: "hut", f: box(-432, 64, 124, 96) },
  { kind: "tank", f: box(-650, 214, 100, 100) },
  { kind: "ac", f: box(-300, 300, 92, 60) },
  { kind: "ac", f: box(-570, 520, 72, 96) },
  { kind: "ac", f: box(-262, 768, 96, 62) },
  { kind: "sky", f: box(-470, 400, 112, 58) },
  { kind: "sky", f: box(-470, 640, 112, 58) },
  { kind: "vent", f: box(-180, 170, 0, 0) },
  { kind: "vent", f: box(-206, 540, 0, 0) },
  { kind: "vent", f: box(-660, 880, 0, 0) },
  { kind: "dish", f: box(-146, 660, 0, 0) },
  { kind: "tank", f: box(2160, 300, 104, 104) },
  { kind: "solar", f: box(1760, 470, 230, 170) },
  { kind: "ac", f: box(1726, 150, 100, 64) },
  { kind: "ac", f: box(2200, 640, 80, 100) },
  { kind: "ac", f: box(1786, 770, 96, 60) },
  { kind: "sky", f: box(1950, 222, 124, 60) },
  { kind: "vent", f: box(1720, 420, 0, 0) },
  { kind: "vent", f: box(2110, 836, 0, 0) },
  { kind: "dish", f: box(2270, 150, 0, 0) },
  { kind: "ac", f: box(-930, 300, 90, 60) },
  { kind: "hut", f: box(-960, 600, 120, 90) },
  { kind: "ac", f: box(2420, 360, 92, 60) },
  { kind: "sky", f: box(2440, 640, 120, 60) },
];
function itemShadow(s: Ctx, I: Item) {
  const f = I.f;
  if (I.kind === "ac" || I.kind === "tank") blockShadow(s, f);
  else if (I.kind === "hut")
    boxShadow(s, { x: f.x, y: f.y + 50, w: f.w, h: f.h - 50 }, 50);
  else if (I.kind === "sky")
    boxShadow(s, { x: f.x, y: f.y + 8, w: f.w, h: f.h - 8 }, 8);
  else if (I.kind === "solar")
    boxShadow(s, { x: f.x, y: f.y + 10, w: f.w, h: f.h - 10 }, 10);
}
function item(c: Ctx, I: Item, k: number) {
  const f = I.f;
  if (I.kind === "ac") acUnit(c, f, 7000 + k * 17, 0);
  else if (I.kind === "tank") waterTank(c, f, 7100 + k * 17, 0);
  else if (I.kind === "hut") hut(c, f, 50);
  else if (I.kind === "sky") skylight(c, f);
  else if (I.kind === "solar") solar(c, f);
  else if (I.kind === "vent") vent(c, f.x, f.y);
  else dish(c, f.x, f.y);
}

/** A neighbour's roof membrane: lap seams, patches and grit (near the court only). */
function roofSurface(
  c: Ctx,
  F: Facade,
  x0: number,
  x1: number,
  ya: number,
  yb: number,
) {
  const back = backOf(F),
    front = frontOf(F);
  const a = Math.max(x0, F.x0 + 10),
    b = Math.min(x1, F.x1 - 10);
  if (b <= a || front < ya || back > yb) return;
  c.save();
  c.beginPath();
  c.rect(a, back + 6, b - a, front - back - 6);
  c.clip();
  // Membrane laid in strips, their lapped seams catching the light.
  for (let x = F.x0 + 10 + 88; x < F.x1; x += 88) {
    if (x < a - 2 || x > b + 2) continue;
    c.fillStyle = "rgba(200,206,240,0.12)";
    c.fillRect(x, back, 1.2, front - back);
    c.fillStyle = "rgba(6,4,14,0.3)";
    c.fillRect(x + 1.2, back, 1.5, front - back);
  }
  const r = srng(F.seed * 31);
  // Patches.
  for (let i = 0; i < 10; i++) {
    const px = F.x0 + r() * (F.x1 - F.x0),
      py = back + r() * (front - back),
      w = 30 + r() * 50,
      h = 20 + r() * 30;
    c.fillStyle = r() < 0.5 ? "rgba(10,8,20,0.18)" : "rgba(200,206,240,0.06)";
    c.fillRect(px, py, w, h);
    c.strokeStyle = "rgba(200,206,240,0.1)";
    c.lineWidth = 0.8;
    c.strokeRect(px, py, w, h);
  }
  // Gravel, only where a camera can reach.
  const n = Math.round(((b - a) * (front - back)) / 90);
  for (let i = 0; i < n; i++) {
    const x = a + r() * (b - a),
      y = back + r() * (front - back),
      s = 0.8 + r() * 1.4;
    c.fillStyle = r() < 0.5 ? "rgba(160,160,190,0.45)" : "rgba(6,6,14,0.4)";
    c.fillRect(x, y, s, s * 0.8);
  }
  c.restore();
}

/** A neighbour's roof edges: copings round it. */
function roofEdges(c: Ctx, F: Facade, x0: number, x1: number) {
  const back = backOf(F),
    front = frontOf(F);
  const a = Math.max(x0, F.x0),
    b = Math.min(x1, F.x1);
  if (b <= a) return;
  c.fillStyle = css(STEEL[3]);
  c.fillRect(a, back, b - a, 6);
  c.fillStyle = "rgba(240,244,255,0.5)";
  c.fillRect(a, back + 5, b - a, 1);
  c.fillStyle = "rgba(6,4,12,0.4)";
  c.fillRect(a, back + 6, b - a, 6);
  for (const [ex, dir] of [
    [F.x0, 1],
    [F.x1 - 10, -1],
  ] as const) {
    if (ex + 10 < a || ex > b) continue;
    const g = c.createLinearGradient(ex, 0, ex + 10, 0);
    g.addColorStop(0, css(dir > 0 ? STEEL[2] : STEEL[4]));
    g.addColorStop(1, css(dir > 0 ? STEEL[4] : STEEL[2]));
    c.fillStyle = g;
    c.fillRect(ex, back, 10, front - back);
  }
}

/** Car light streaks along a lane (a long exposure), with a glow. */
function streak(
  c: Ctx,
  x: number,
  y: number,
  len: number,
  col: RGB,
  a: number,
) {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const dy of [0, 5]) {
    const g = c.createLinearGradient(x, 0, x + len, 0);
    g.addColorStop(0, css(col, 0));
    g.addColorStop(0.3, css(col, a));
    g.addColorStop(0.8, css(col, a));
    g.addColorStop(1, css(col, 0));
    c.strokeStyle = g;
    c.lineWidth = 3.2;
    c.globalAlpha = 0.35;
    c.beginPath();
    c.moveTo(x, y + dy);
    c.lineTo(x + len, y + dy);
    c.stroke();
    c.lineWidth = 1;
    c.globalAlpha = 1;
    c.stroke();
  }
  c.restore();
}

/** A car seen from above: roof, glass, its lights. */
function car(c: Ctx, x: number, y: number, col: string, dir: number) {
  ellipse(c, x + 4, y + 6, 30, 8);
  c.fillStyle = "rgba(4,2,10,0.5)";
  c.fill();
  c.beginPath();
  c.roundRect(x - 26, y - 10, 52, 20, 7);
  c.fillStyle = col;
  c.fill();
  c.beginPath();
  c.roundRect(x - 12, y - 8, 22, 16, 4);
  c.fillStyle = "rgba(20,24,40,0.9)";
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.35)";
  c.fillRect(x - 24, y - 9, 46, 1.2);
  const fx = x + dir * 26,
    bx = x - dir * 26;
  glow(c, fx + dir * 30, y, 44, 12, [255, 240, 210], 0.35);
  glow(c, bx, y, 10, 8, RED, 0.6);
  for (const dy of [-6, 6]) {
    ellipse(c, fx, y + dy, 2, 2.4);
    c.fillStyle = "#fff6e0";
    c.fill();
    ellipse(c, bx, y + dy, 1.6, 2.2);
    c.fillStyle = "#ff3a3a";
    c.fill();
  }
}

/** The street: sidewalks, the road's markings, lamps, cars and their light trails. */
function streetDetails(c: Ctx, x0: number, x1: number, detail: boolean) {
  // Sidewalk slabs and the curbs.
  c.strokeStyle = "rgba(10,8,20,0.45)";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = Math.floor(x0 / 48) * 48; x < x1; x += 48) {
    c.moveTo(x, STREET);
    c.lineTo(x, CURB);
    c.moveTo(x, FAR_CURB);
    c.lineTo(x, FAR_WALK);
  }
  c.stroke();
  c.fillStyle = "#6a6680";
  c.fillRect(x0, CURB - 3, x1 - x0, 3);
  c.fillRect(x0, FAR_CURB, x1 - x0, 3);
  c.fillStyle = "rgba(6,4,12,0.6)";
  c.fillRect(x0, CURB, x1 - x0, 2);
  // Lane markings: a double yellow down the middle, dashes between lanes.
  const mid = (CURB + FAR_CURB) / 2;
  c.fillStyle = "rgba(230,190,70,0.7)";
  c.fillRect(x0, mid - 3, x1 - x0, 1.6);
  c.fillRect(x0, mid + 1.4, x1 - x0, 1.6);
  c.fillStyle = "rgba(230,230,240,0.55)";
  for (let x = Math.floor(x0 / 80) * 80; x < x1; x += 80) {
    c.fillRect(x, CURB + 36, 40, 2);
    c.fillRect(x + 40, FAR_CURB - 38, 40, 2);
  }
  // Crosswalks at the alley mouths.
  for (const cx of [-46, 1647]) {
    if (cx + 50 < x0 || cx - 50 > x1) continue;
    c.fillStyle = "rgba(230,230,245,0.55)";
    for (let y = CURB + 6; y < FAR_CURB - 6; y += 13)
      c.fillRect(cx - 36, y, 72, 7);
  }
  // Light trails: tail lights one way, headlights the other.
  const r = rng(991);
  for (let i = 0; i < 26; i++) {
    const lane = Math.floor(r() * 4),
      x = -900 + r() * 3300,
      len = 140 + r() * 420;
    if (x + len < x0 || x > x1) continue;
    const y = [CURB + 14, CURB + 50, FAR_CURB - 56, FAR_CURB - 22][lane];
    streak(c, x, y, len, lane < 2 ? [255, 60, 60] : [255, 236, 200], 0.55);
  }
  if (detail) {
    car(c, 360, CURB + 20, "#e0b23a", 1);
    car(c, 1240, FAR_CURB - 22, "#3a4a7a", -1);
  }
  // Street lamps on the near sidewalk: their poles stand up in front of the facades.
  for (let x = -760; x < 2400; x += 330) {
    if (x + 80 < x0 || x - 80 > x1) continue;
    const by = CURB - 5;
    glow(c, x, by + 24, 120, 40, WARM, 0.22);
    ellipse(c, x + 6, by + 1, 6, 2.4);
    c.fillStyle = "rgba(4,2,10,0.6)";
    c.fill();
    c.fillStyle = "#151220";
    c.fillRect(x - 1.6, by - 120, 3.2, 120);
    c.fillStyle = "rgba(255,100,190,0.35)";
    c.fillRect(x - 1.6, by - 120, 1, 120);
    c.strokeStyle = "#151220";
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(x, by - 118);
    c.quadraticCurveTo(x, by - 128, x + 14, by - 126);
    c.stroke();
    glow(c, x + 16, by - 124, 30, 24, WARM, 0.5);
    ellipse(c, x + 16, by - 124, 6, 2.6);
    c.fillStyle = "#fff2d0";
    c.fill();
  }
}

/** Strings of bulbs across an alley, slung between the roofs. */
function stringLights(
  c: Ctx,
  xa: number,
  ya: number,
  xb: number,
  yb: number,
  seed: number,
) {
  const r = rng(seed);
  const sag = 16;
  const pt = (t: number): [number, number] => [
    xa + (xb - xa) * t,
    ya + (yb - ya) * t + Math.sin(t * Math.PI) * sag,
  ];
  c.strokeStyle = "rgba(10,8,16,0.9)";
  c.lineWidth = 0.8;
  c.beginPath();
  for (let t = 0; t <= 1.001; t += 0.05) {
    const [x, y] = pt(t);
    if (t) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.stroke();
  for (let t = 0.08; t < 0.95; t += 0.12) {
    const [x, y] = pt(t);
    const col = pick([WARM, PINK, CYAN, AMBER], r());
    glow(c, x, y + 2, 7, 7, col, 0.6);
    ellipse(c, x, y + 2, 1.3, 1.6);
    c.fillStyle = css(mix(col, WHITE, 0.6));
    c.fill();
  }
}

/** Everything round the roof but behind it: the facades, the neighbours' roofs, the alleys and the street. */
function city(
  c: Ctx,
  x0: number,
  x1: number,
  ya: number,
  yb: number,
  tc: number,
  hole: number,
) {
  c.save();
  c.beginPath();
  c.rect(x0, ya, x1 - x0, yb - ya);
  c.clip();
  // Under the court and the apron nothing is painted (they cover it): a texel's margin kept.
  texture(c, x0, ya, x1 - x0, yb - ya, tc, (x, y) =>
    hole && x > 12 && x < W - 12 && y < hole - 12
      ? [0, 0, 0, 0]
      : cityTone(x, y),
  );
  const far = (x: number, y: number) =>
    Math.hypot(Math.max(0, -x, x - W), Math.max(0, y - (H + APRON_H)));
  // The neighbours' roofs: shadows, then the signs at their backs, then what stands on them.
  const items = ITEMS.map((I, k) => ({ I, k })).filter(
    ({ I }) =>
      I.f.x + I.f.w + 30 > x0 &&
      I.f.x - 30 < x1 &&
      I.f.y < yb &&
      I.f.y + I.f.h + 30 > ya,
  );
  for (const F of FACADES)
    if (F !== OURS) {
      roofSurface(c, F, x0, x1, ya, yb);
      roofEdges(c, F, x0, x1);
    }
  if (items.length)
    shadowLayer(
      c,
      (s) => items.forEach(({ I }) => itemShadow(s, I)),
      0.5,
      undefined,
      "8,6,20",
    );
  for (const S of SIGNS)
    if (S.base >= 0 && S.x + S.w > x0 && S.x - S.w < x1) sign(c, S);
  items
    .sort((p, q) => p.I.f.y + p.I.f.h - (q.I.f.y + q.I.f.h))
    .forEach(({ I, k }) => item(c, I, k));
  // Puddles on the neighbours' roofs, holding the neon.
  const rp = rng(981);
  for (let i = 0; i < 18; i++) {
    const F = FACADES[1 + Math.floor(rp() * 2)];
    const x = F.x0 + 30 + rp() * (F.x1 - F.x0 - 60),
      y = backOf(F) + 30 + rp() * (frontOf(F) - backOf(F) - 60),
      s = 10 + rp() * 18;
    if (x < x0 - 40 || x > x1 + 40) continue;
    if (ITEMS.some((I) => near(I.f, x, y, s * 1.4 + 10))) continue;
    poly(c, puddleShape(x, y, s));
    c.fillStyle = "rgba(30,30,60,0.75)";
    c.fill();
    glow(c, x, y, s * 1.2, s * 0.5, rp() < 0.5 ? PINK : CYAN, 0.35);
  }
  // Our roof's side copings, and the facades.
  sideCopings(c, x0, x1);
  for (const F of FACADES) {
    const d = far(F.x0 < 0 ? F.x1 : F.x0, frontOf(F));
    facade(c, F, x0, x1, d < 420);
  }
  streetDetails(c, x0, x1, true);
  // String lights across the alleys.
  for (const [xa, xb, dropB, ys] of [
    [ROOF_X0, -76, 64, [140, 420, 700]],
    [ROOF_X1, 1678, 40, [200, 520, 800]],
  ] as const)
    for (const y of ys)
      if (Math.max(xa, xb) > x0 && Math.min(xa, xb) < x1)
        stringLights(c, xa, y - 30, xb, y - 30 + dropB, Math.floor(y + xa));
  // Steam rising out of the alleys, mist over the street.
  c.save();
  c.globalCompositeOperation = "screen";
  for (const [x, y, rx, ry] of [
    [-46, 1180, 40, 90],
    [1647, 1300, 40, 80],
    [600, 1600, 260, 30],
    [1500, 1620, 300, 30],
    [-500, 1600, 300, 30],
  ] as const)
    if (x + rx > x0 && x - rx < x1) blob(c, x, y, rx, ry, [110, 80, 150], 0.18);
  c.restore();
  rain(c, x0, x1, Math.max(ya, H), yb, 1);
  // Beside our roof, the rain over the alleys and neighbours (the backdrop has its own above).
  if (x0 < 0)
    rain(c, x0, Math.min(x1, 0), Math.max(ya, 60), Math.min(yb, H), 1);
  if (x1 > W)
    rain(c, Math.max(x0, W), x1, Math.max(ya, 60), Math.min(yb, H), 1);
  c.restore();
}

function apron(c: Ctx) {
  c.save();
  c.translate(0, -H);
  city(c, 0, W, H, H + APRON_H, 1.5, 0);
  c.restore();
}

/** Everything round the court: the city behind to the sides, the neighbours, the street below. */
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
  // The city behind, to the court's sides; coarse throughout, past FAR only
  // the big shapes. A few px into the court too (under the strips).
  const FAR = 540;
  for (const [a, b, sp] of [
    [SR.x, -FAR, true],
    [-FAR, 8, false],
    [W - 8, W + FAR, false],
    [W + FAR, SR.x + SR.w, true],
  ] as const) {
    cell = 2.5;
    sparse = sp;
    backdrop(c, a, b, SR.y, 60);
    cell = 1;
    sparse = false;
  }
  city(c, SR.x, SR.x + SR.w, TOP, bottom, 6, A);
  // The night closes in away from the court.
  const far = (x: number, y: number) =>
    Math.hypot(Math.max(0, -x, x - W), Math.max(0, y - A));
  texture(c, SR.x, SR.y, SR.w, SR.h, 16, (x, y) => {
    const d = far(x, y);
    return [6, 4, 14, Math.round(clamp01((d - 220) / 600) * 0.72 * 255)];
  });
  c.restore();
}

export const NEON_ROOFTOP: CourtArt = {
  floor,
  block: (c, f, i) => block(c, f, i),
  stands,
  apron,
  beyond,
  surround,
};
