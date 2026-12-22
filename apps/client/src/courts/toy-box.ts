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
  hex,
  mix,
  css,
  ramp,
  ellipse,
  poly,
  shadowLayer,
  boxShadow,
  contact,
  blob,
  glow,
  texture,
  speckle,
  vignette,
  drum,
  clamp01,
} from "./kit";

/**
 * Toy Box (shifting-ruins): the fighters are tiny, playing on a child's
 * playroom floor. A felt play rug printed with roads, a railway, a pond and
 * parks lies over warm floorboards. Stacks of painted wooden blocks and a
 * wooden toy train are the cover; a jack-in-the-box chest pops up out of a
 * star hatch in the middle. A low toy shelf and the wallpapered wall with
 * its windows stand behind, the rug's fringe and a few crayons in front, and
 * floorboards with scattered toys all round.
 */

// ── palette ──
const BOARDS: RGB[] = [
  hex("#94603a"),
  hex("#ad7647"),
  hex("#c28d58"),
  hex("#d4a46c"),
  hex("#e2ba84"),
];
type Paint = { lit: RGB; base: RGB; dark: RGB };
/** Painted wood in primary pastels: each with a light and a shade. */
const PAINT: Paint[] = [
  ["#f5a093", "#e8796b", "#b9554b"], // coral red
  ["#fbdc84", "#f2c255", "#c4932f"], // butter yellow
  ["#9fcbf0", "#6fa9df", "#4a7db3"], // sky blue
  ["#a6e0bf", "#71c39a", "#4b936f"], // mint green
  ["#cbb6ee", "#a68bdb", "#7963ad"], // lilac
  ["#fbc39a", "#f39f66", "#c47340"], // peach
].map(([l, b, d]) => ({ lit: hex(l), base: hex(b), dark: hex(d) }));
const MAPLE: [string, string] = ["#f1d3a2", "#cf9f66"];
const MAPLE_TOP = "#f6dfb6";
const CREAM = "#fff5df";
const FELT = hex("#e9e1ca");
const SHELF = "#f4ece0",
  SHELF_SHADE = "#d9cbb6",
  SHELF_DARK = "#b9a68c";
const WARM: RGB = [255, 214, 160];

/** The rug: inset from the boards at the back and sides, running under the front edge. */
const RUG = { x: 44, y: 58, w: W - 88, h: H - 58 };
const BAND = 24;
/** The windows in the back wall (x, width): the beyond draws them, the floor their light. */
const WINDOWS = [
  [250, 300],
  [1060, 260],
] as const;

// ── tiny tools ──
function hash(a: number, b = 0, c = 0) {
  let h =
    (Math.imul(a | 0, 374761393) +
      Math.imul(b | 0, 668265263) +
      Math.imul(c | 0, 1440662683)) |
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
type Shape = "star" | "circle" | "triangle" | "heart" | "moon" | "diamond";
const SHAPES: Shape[] = [
  "star",
  "circle",
  "heart",
  "triangle",
  "moon",
  "diamond",
];

/** A shape's outline centred on (x, y), s px in radius, squashed to sy vertically. */
function shapePath(
  c: Ctx,
  kind: Shape,
  x: number,
  y: number,
  s: number,
  sy = 1,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, sy);
  c.beginPath();
  if (kind === "star") {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        d = i % 2 ? s * 0.46 : s;
      if (i) c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      else c.moveTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    c.closePath();
  } else if (kind === "circle") c.arc(0, 0, s * 0.82, 0, Math.PI * 2);
  else if (kind === "triangle") {
    c.moveTo(0, -s * 0.9);
    c.lineTo(s * 0.92, s * 0.7);
    c.lineTo(-s * 0.92, s * 0.7);
    c.closePath();
  } else if (kind === "diamond") {
    c.moveTo(0, -s);
    c.lineTo(s * 0.72, 0);
    c.lineTo(0, s);
    c.lineTo(-s * 0.72, 0);
    c.closePath();
  } else if (kind === "heart") {
    c.moveTo(0, s * 0.85);
    c.bezierCurveTo(-s * 1.25, s * 0.05, -s * 0.72, -s * 0.95, 0, -s * 0.38);
    c.bezierCurveTo(s * 0.72, -s * 0.95, s * 1.25, s * 0.05, 0, s * 0.85);
    c.closePath();
  } else {
    c.arc(-s * 0.08, 0, s * 0.85, Math.PI * 0.3, Math.PI * 1.7);
    c.arc(s * 0.34, 0, s * 0.7, -1.38, 1.38, true);
    c.closePath();
  }
  c.restore();
}

// ── floorboards (world-anchored, so every strip that shows them agrees) ──
const PL = 28;
const rowLen = (row: number) => 210 + hash(row, 1) * 230;
/** Where a row's s-th butt joint falls (world x, on an even px). */
const jointX = (s: number, len: number, off: number) =>
  2 * Math.round((s * len - off) / 2);
/**
 * The boards' grain at a world point, as a light or dark wash over the board's
 * flat tone: streaks along the board, slow growth rings, fine pores.
 */
function boardGrain(
  wx: number,
  wy: number,
  fine: boolean,
): [number, number, number, number] {
  const row = Math.floor(wy / PL);
  const len = rowLen(row),
    off = hash(row, 2) * len;
  let seg = Math.floor((wx + off) / len);
  if (wx < jointX(seg, len, off)) seg--;
  else if (wx >= jointX(seg + 1, len, off)) seg++;
  const u = wx - jointX(seg, len, off);
  const streak = valueNoise(u / 130 + seg * 7.1, wy / 2.4, 5);
  const ring =
    0.5 +
    0.5 *
      Math.sin(
        wy * 0.55 + valueNoise(u / 200, wy / 34 + seg, 9) * 14 + seg * 2.3,
      );
  const pore = fine ? valueNoise(wx / 7, wy / 1.3, 13) - 0.5 : 0;
  const v = (streak - 0.5) * 0.3 + (ring - 0.5) * 0.12 + pore * 0.08;
  return v > 0
    ? [255, 236, 200, Math.round(v * 420)]
    : [70, 38, 18, Math.round(-v * 380)];
}
/**
 * Boards over a world rect, drawn at (world + o). Every piece is anchored to
 * the world (rows of PL from y 0, each row's joints from its hash) and drawn
 * as vectors, so the floor, apron and surround agree at any bake density:
 * flat board tones, the grain washed over them, eased edges, seams, joints.
 */
function boards(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  ox: number,
  oy: number,
  cell: number,
) {
  const fine = cell <= 2;
  const r0 = Math.floor(y0 / PL),
    r1 = Math.floor((y0 + h) / PL);
  const each = (
    fn: (row: number, y: number, len: number, off: number) => void,
  ) => {
    for (let row = r0; row <= r1; row++) {
      const len = rowLen(row);
      fn(row, row * PL + oy, len, hash(row, 2) * len);
    }
  };
  c.save();
  c.beginPath();
  c.rect(x0 + ox, y0 + oy, w, h);
  c.clip();
  // Each board's own tone.
  each((row, y, len, off) => {
    for (let s = Math.floor((x0 + off) / len); s * len - off <= x0 + w; s++) {
      const a = jointX(s, len, off),
        b = jointX(s + 1, len, off);
      c.fillStyle = css(ramp(BOARDS, 0.3 + hash(row, s, 3) * 0.42));
      c.fillRect(a + ox, y, b - a, PL);
    }
  });
  texture(c, x0 + ox, y0 + oy, w, h, cell, (lx, ly) =>
    boardGrain(lx - ox, ly - oy, fine),
  );
  // Eased edges: each board darkens toward its long sides.
  each((_row, y) => {
    const g = c.createLinearGradient(0, y, 0, y + PL);
    g.addColorStop(0, "rgba(60,30,12,0.3)");
    g.addColorStop(0.1, "rgba(60,30,12,0)");
    g.addColorStop(0.9, "rgba(60,30,12,0)");
    g.addColorStop(1, "rgba(60,30,12,0.3)");
    c.fillStyle = g;
    c.fillRect(x0 + ox, y, w, PL);
  });
  // Seams and butt joints: the same world px at every density, on even world
  // px so a half-density bake keeps them crisp.
  each((_row, y, len, off) => {
    c.fillStyle = "rgba(52,28,14,0.42)";
    c.fillRect(x0 + ox, y - 2, w, 2);
    c.fillStyle = "rgba(255,230,190,0.09)";
    c.fillRect(x0 + ox, y, w, 2);
    for (let s = Math.floor((x0 + off) / len); s * len - off <= x0 + w; s++) {
      const x = jointX(s, len, off) + ox;
      c.fillStyle = "rgba(52,28,14,0.38)";
      c.fillRect(x - 2, y, 2, PL - 2);
      c.fillStyle = "rgba(255,230,190,0.08)";
      c.fillRect(x, y, 2, PL - 2);
      for (const dx of [-8, 8]) {
        ellipse(c, x + dx, y + PL * 0.5, 1.6, 1.3);
        c.fillStyle = "rgba(70,38,18,0.45)";
        c.fill();
      }
    }
  });
  c.restore();
}

/** The shelf and the wall's foot shade the boards just in front of them (world x0..x1, drawn at +o). */
function wallShade(c: Ctx, x0: number, x1: number, ox: number, oy: number) {
  const g = c.createLinearGradient(0, oy + WALL_FOOT, 0, oy + WALL_FOOT + 30);
  g.addColorStop(0, "rgba(30,18,10,0.42)");
  g.addColorStop(0.35, "rgba(30,18,10,0.2)");
  g.addColorStop(1, "rgba(30,18,10,0)");
  c.fillStyle = g;
  c.fillRect(x0 + ox, oy + WALL_FOOT, x1 - x0, 30);
}

/** The painted skirting along the back wall (world y 0..WALL_FOOT), for world x0..x1 drawn at +o. */
function skirting(c: Ctx, x0: number, x1: number, ox: number, oy: number) {
  const g = c.createLinearGradient(0, oy, 0, oy + WALL_FOOT);
  g.addColorStop(0, SHELF);
  g.addColorStop(0.7, SHELF_SHADE);
  g.addColorStop(1, SHELF_DARK);
  c.fillStyle = g;
  c.fillRect(x0 + ox, oy, x1 - x0, WALL_FOOT);
  c.fillStyle = "rgba(255,255,255,0.7)";
  c.fillRect(x0 + ox, oy + 3, x1 - x0, 1.2);
  c.fillStyle = "rgba(120,96,70,0.35)";
  c.fillRect(x0 + ox, oy + 6, x1 - x0, 1);
  c.fillStyle = "rgba(60,40,24,0.55)";
  c.fillRect(x0 + ox, oy + WALL_FOOT - 1.5, x1 - x0, 1.5);
}

// ── wallpaper (world-anchored: the stands, the beyond and the surround share it) ──
function wallpaper(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  ox: number,
  oy: number,
) {
  c.save();
  c.beginPath();
  c.rect(x0 + ox, y0 + oy, w, h);
  c.clip();
  c.fillStyle = "#f7e9d8";
  c.fillRect(x0 + ox, y0 + oy, w, h);
  const S = 56;
  for (let x = Math.floor(x0 / S) * S; x < x0 + w; x += S) {
    c.fillStyle = "#f1dcc6";
    c.fillRect(x + ox, y0 + oy, S / 2, h);
    c.fillStyle = "rgba(150,200,180,0.45)";
    c.fillRect(x + ox - 1, y0 + oy, 1.4, h);
    c.fillRect(x + S / 2 + ox - 0.4, y0 + oy, 1.4, h);
  }
  // Little stars and dots in the light stripes, clouds in the dark ones.
  for (let x = Math.floor(x0 / S) * S; x < x0 + w; x += S)
    for (let j = Math.floor(y0 / 44) - 1; j * 44 < y0 + h + 44; j++) {
      const y = j * 44 + (Math.abs(Math.floor(x / S)) % 2 ? 22 : 0);
      shapePath(c, "star", x + S * 0.75 + ox, y + oy, 4.2);
      c.fillStyle = "rgba(236,190,110,0.75)";
      c.fill();
      ellipse(c, x + S * 0.75 + ox, y + 22 + oy, 1.6, 1.6);
      c.fillStyle = "rgba(230,140,130,0.5)";
      c.fill();
      const cx = x + S * 0.25 + ox,
        cy = y + 11 + oy;
      c.fillStyle = "rgba(255,255,255,0.55)";
      for (const [dx, dy, r] of [
        [-4, 1, 3.2],
        [0, -1.5, 4],
        [4.5, 1, 3],
      ]) {
        ellipse(c, cx + dx, cy + dy, r, r * 0.85);
        c.fill();
      }
    }
  c.restore();
}

/**
 * The room's warm grade, anchored to the court (world 0,0 to W,H) so the floor,
 * apron and surround agree where they meet. Drawn over a world rect at +o.
 */
function roomGrade(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  ox: number,
  oy: number,
) {
  c.save();
  c.globalCompositeOperation = "soft-light";
  const g = c.createLinearGradient(ox, oy, ox + W, oy + H);
  g.addColorStop(0, css([255, 232, 196], 0.2));
  g.addColorStop(1, css([120, 80, 110], 0.2));
  c.fillStyle = g;
  c.fillRect(x0 + ox, y0 + oy, w, h);
  c.restore();
}

// ───────────────────────────── what each block is ─────────────────────────────

type Piece = "train" | "blocks" | "chest";
function pieceOf(f: Rect, shifting = false): Piece {
  if (shifting) return "chest";
  if (f.w >= f.h * 3.2) return "train";
  return "blocks";
}
/** How tall a piece's front face stands (its top face fills the rest of the footprint). */
function heightOf(f: Rect, shifting = false): number {
  const p = pieceOf(f, shifting);
  if (p === "chest") return Math.min(Math.round(f.h * 0.62), 84);
  if (p === "train") return Math.min(f.h - 10, 38);
  return Math.round(Math.min(f.h - 12, Math.max(48, f.h * 0.55)));
}

// ───────────────────────────── floor ─────────────────────────────

/** The rug's printed picture: roads, a railway, a pond, parks and little houses (muted, soft). */
function rugPrint(c: Ctx, layout: CourtLayout) {
  const r = rng(51);
  const field = c.createLinearGradient(
    RUG.x,
    RUG.y,
    RUG.x + RUG.w,
    RUG.y + RUG.h,
  );
  field.addColorStop(0, css(mix(FELT, [255, 250, 236], 0.25)));
  field.addColorStop(1, css(mix(FELT, [214, 200, 176], 0.25)));
  c.fillStyle = field;
  c.fillRect(RUG.x, RUG.y, RUG.w, RUG.h);
  // Soft mottling: felt pressed unevenly.
  for (let i = 0; i < 70; i++) {
    const x = RUG.x + r() * RUG.w,
      y = RUG.y + r() * RUG.h,
      s = 60 + r() * 120;
    blob(
      c,
      x,
      y,
      s,
      s * K,
      r() < 0.5 ? [255, 252, 240] : [170, 150, 120],
      0.09,
    );
  }
  const P = (x: number, y: number, rx: number, ry: number, col: string) => {
    ellipse(c, x, y, rx, ry);
    c.fillStyle = col;
    c.fill();
  };
  // Parks: soft sage meadows (trees and flowers are printed on them below).
  const parks: [number, number, number, number][] = [
    [230, 255, 175, 110],
    [1370, 650, 180, 112],
    [1395, 205, 120, 80],
    [215, 600, 110, 70],
  ];
  {
    const l = c;
    {
      for (const [x, y, rx, ry] of parks) {
        l.beginPath();
        for (let i = 0; i <= 24; i++) {
          const a = (i / 24) * Math.PI * 2,
            k = 0.88 + valueNoise(i * 0.7, x * 0.01, 3) * 0.24;
          const px = x + Math.cos(a) * rx * k,
            py = y + Math.sin(a) * ry * k;
          if (i) l.lineTo(px, py);
          else l.moveTo(px, py);
        }
        l.closePath();
        l.fillStyle = "#c9d6a9";
        l.fill();
        l.strokeStyle = "#b8c999";
        l.lineWidth = 3;
        l.stroke();
      }
    }
  }
  // The pond, bottom left: a soft blue with a paler shore, ripples and lily pads.
  const pond = { x: 300, y: 765, rx: 128, ry: 62 };
  P(pond.x, pond.y, pond.rx + 9, pond.ry + 7, "rgba(214,206,170,0.9)");
  P(pond.x, pond.y, pond.rx, pond.ry, "rgba(160,198,212,0.85)");
  P(
    pond.x - 14,
    pond.y - 6,
    pond.rx * 0.7,
    pond.ry * 0.62,
    "rgba(186,216,226,0.6)",
  );
  c.strokeStyle = "rgba(240,250,255,0.55)";
  c.lineWidth = 1.6;
  for (const [dx, dy, s] of [
    [-50, -10, 18],
    [30, 14, 24],
    [62, -18, 14],
  ]) {
    c.beginPath();
    c.ellipse(
      pond.x + dx,
      pond.y + dy,
      s,
      s * K * 0.6,
      0,
      Math.PI * 1.1,
      Math.PI * 1.9,
    );
    c.stroke();
  }
  for (const [dx, dy] of [
    [-84, 18],
    [-70, 30],
    [78, 26],
    [10, -32],
  ]) {
    P(pond.x + dx, pond.y + dy, 9, 9 * K, "rgba(132,176,120,0.85)");
    c.fillStyle = "rgba(160,198,212,0.85)";
    poly(c, [
      [pond.x + dx, pond.y + dy],
      [pond.x + dx + 9, pond.y + dy - 2],
      [pond.x + dx + 9, pond.y + dy + 2],
    ]);
    c.fill();
  }
  // A little printed duck.
  P(pond.x + 40, pond.y - 4, 7, 4.5, "rgba(250,228,150,0.95)");
  P(pond.x + 46, pond.y - 9, 3.6, 3.2, "rgba(250,228,150,0.95)");
  P(pond.x + 49.5, pond.y - 8.5, 1.8, 1, "rgba(236,150,100,0.95)");
  // Roads: a loop round the middle, spurs to the rug's edges and a roundabout round the hatch.
  const roadW = 34;
  const ring = { x: 800, y: 450, r: 150 };
  const roads = (l: Ctx) => {
    l.beginPath();
    l.roundRect(420, 110, 760, 680, 90);
    l.moveTo(RUG.x + BAND + 8, 450);
    l.lineTo(ring.x - ring.r, 450);
    l.moveTo(ring.x + ring.r, 450);
    l.lineTo(RUG.x + RUG.w - BAND - 8, 450);
    l.moveTo(ring.x + ring.r, ring.y);
    l.ellipse(ring.x, ring.y, ring.r, ring.r * K, 0, 0, Math.PI * 2);
  };
  {
    const l = c;
    {
      l.lineJoin = "round";
      roads(l);
      l.strokeStyle = "#c2baae";
      l.lineWidth = roadW + 4;
      l.stroke();
      l.strokeStyle = "#d1c9bc";
      l.lineWidth = roadW;
      l.stroke();
      // The roundabout's island: a round lawn.
      const ir = ring.r - roadW / 2 - 2;
      l.beginPath();
      l.ellipse(ring.x, ring.y, ir, ir * K, 0, 0, Math.PI * 2);
      l.fillStyle = "#cbd8ac";
      l.fill();
      // Dashed centre lines.
      l.setLineDash([12, 10]);
      l.strokeStyle = "#f3ecdc";
      l.lineWidth = 2.4;
      roads(l);
      l.stroke();
      l.setLineDash([]);
      // Zebra crossings on the spurs, beside the loop.
      l.fillStyle = "#f3ecdc";
      for (const x of [372, 1212])
        for (let k = 0; k < 4; k++) l.fillRect(x + k * 5, 436, 2.6, 28);
    }
  }
  // The railway: two rails on sleepers, buffers at each end.
  for (const y of [175, 725]) {
    const x0 = 250,
      x1 = 1350;
    {
      const l = c;
      {
        for (let x = x0; x <= x1; x += 13) {
          l.fillStyle = "#d3bf9f";
          l.fillRect(x - 2.5, y - 12, 5, 24);
        }
        l.fillStyle = "#aea79e";
        l.fillRect(x0 - 4, y - 8, x1 - x0 + 8, 2.4);
        l.fillRect(x0 - 4, y + 6, x1 - x0 + 8, 2.4);
        for (const x of [x0 - 10, x1 + 4]) {
          l.fillStyle = "#e6b3a2";
          l.fillRect(x, y - 13, 6, 26);
        }
      }
    }
  }
  // Little printed houses and trees, away from the fight's middle.
  const houses: [number, number, number][] = [
    [470, 160, 0],
    [1120, 760, 2],
    [1240, 540, 1],
    [330, 375, 3],
    [1265, 310, 5],
    [560, 560, 4],
    [1060, 350, 1],
  ];
  for (const [x, y, k] of houses) {
    const p = PAINT[k % PAINT.length];
    c.fillStyle = css(mix(p.base, FELT, 0.45), 0.9);
    c.fillRect(x - 13, y - 9, 26, 18);
    c.fillStyle = css(mix(p.dark, FELT, 0.35), 0.9);
    poly(c, [
      [x - 16, y - 8],
      [x, y - 20],
      [x + 16, y - 8],
    ]);
    c.fill();
    c.fillStyle = "rgba(250,244,226,0.9)";
    c.fillRect(x - 8, y - 4, 6, 6);
    c.fillRect(x + 3, y - 2, 5, 11);
  }
  const tree = (x: number, y: number, s: number) => {
    P(x + 2, y + 3, s, s * 0.8, "rgba(120,140,90,0.35)");
    P(x, y, s, s * 0.85, "rgba(150,184,118,0.95)");
    P(x - s * 0.3, y - s * 0.3, s * 0.45, s * 0.38, "rgba(196,220,160,0.8)");
  };
  for (const [x, y, rx, ry] of parks)
    for (let i = 0; i < 7; i++) {
      const a = r() * Math.PI * 2,
        d = 0.25 + r() * 0.55;
      tree(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 9 + r() * 6);
    }
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) / 10) * Math.PI * 2;
    tree(
      ring.x + Math.cos(a) * 208,
      ring.y + Math.sin(a) * 208 * K,
      7 + (i % 3) * 2,
    );
  }
  // Flower dots in the parks.
  for (const [x, y, rx, ry] of parks)
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2,
        d = Math.sqrt(r()) * 0.85;
      P(
        x + Math.cos(a) * rx * d,
        y + Math.sin(a) * ry * d,
        2,
        1.6,
        i % 2 ? "rgba(240,170,160,0.8)" : "rgba(255,240,200,0.9)",
      );
    }
  // Stitched seam round the hatch (the lid is cut into the rug).
  const sh = layout.shifting?.rect;
  if (sh) {
    c.strokeStyle = "rgba(150,130,104,0.5)";
    c.setLineDash([5, 4]);
    c.lineWidth = 1.4;
    c.beginPath();
    c.roundRect(sh.x - 9, sh.y - 9, sh.w + 18, sh.h + 18, 16);
    c.stroke();
    c.setLineDash([]);
  }
}

/** Felt: fine fibres and soft pills over the rug (not over the hatch). */
function felt(c: Ctx, hole?: Rect) {
  texture(c, RUG.x, RUG.y, RUG.w, RUG.h, 2, (x, y) => {
    if (
      hole &&
      x > hole.x - 1 &&
      x < hole.x + hole.w + 1 &&
      y > hole.y - 1 &&
      y < hole.y + hole.h + 1
    )
      return [0, 0, 0, 0];
    const fine = valueNoise(x / 1.7, y / 1.3, 3),
      mid = valueNoise(x / 9, y / 6, 4);
    const v = fine * 0.6 + mid * 0.4 - 0.5;
    return v > 0
      ? [255, 252, 242, Math.round(v * 130)]
      : [120, 96, 70, Math.round(-v * 70)];
  });
  speckle(
    c,
    rng(62),
    RUG.x,
    RUG.y,
    RUG.w,
    RUG.h,
    2600,
    "rgba(255,252,240,0.3)",
    "rgba(150,124,96,0.1)",
    1.4,
  );
}

/** The rug's bound edge: a dusty-blue band with stitching, cream and coral piping inside it. */
function rugBorder(c: Ctx) {
  const { x, y, w, h } = RUG;
  c.save();
  c.beginPath();
  c.rect(x, y, w, h + 10);
  c.rect(x + BAND, y + BAND, w - BAND * 2, h - BAND * 2);
  c.clip("evenodd");
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#a7bdd3");
  g.addColorStop(1, "#8aa2bd");
  c.fillStyle = g;
  c.fillRect(x, y, w, h + 10);
  // Felt in the band too.
  const r = rng(63);
  const fl = "rgba(255,255,255,0.22)",
    fd = "rgba(40,60,90,0.18)";
  speckle(c, r, x, y, w, BAND, 900, fl, fd, 1.3);
  speckle(c, r, x, y + h - BAND, w, BAND, 900, fl, fd, 1.3);
  speckle(c, r, x, y, BAND, h, 500, fl, fd, 1.3);
  speckle(c, r, x + w - BAND, y, BAND, h, 500, fl, fd, 1.3);
  // Hearts and stars printed along the band.
  let k = 0;
  for (let px = x + 40; px < x + w - 20; px += 46, k++)
    for (const py of [y + BAND / 2, y + h - BAND / 2]) {
      shapePath(c, k % 2 ? "heart" : "star", px, py, 5.5, 0.85);
      c.fillStyle = "rgba(255,246,226,0.55)";
      c.fill();
    }
  k = 0;
  for (let py = y + 50; py < y + h - 40; py += 46, k++)
    for (const px of [x + BAND / 2, x + w - BAND / 2]) {
      shapePath(c, k % 2 ? "star" : "heart", px, py, 5.5, 0.85);
      c.fillStyle = "rgba(255,246,226,0.55)";
      c.fill();
    }
  c.restore();
  // Stitching just inside both edges of the band.
  c.setLineDash([6, 4]);
  c.lineWidth = 1.5;
  c.strokeStyle = "rgba(255,248,232,0.85)";
  c.beginPath();
  c.moveTo(x + 5, y + h + 2);
  c.lineTo(x + 5, y + 5);
  c.lineTo(x + w - 5, y + 5);
  c.lineTo(x + w - 5, y + h + 2);
  c.moveTo(x + 6, y + h - 5);
  c.lineTo(x + w - 6, y + h - 5);
  c.stroke();
  c.beginPath();
  c.rect(x + BAND - 5, y + BAND - 5, w - (BAND - 5) * 2, h - (BAND - 5) * 2);
  c.stroke();
  c.setLineDash([]);
  // Cream and coral piping.
  c.strokeStyle = "rgba(255,244,222,0.95)";
  c.lineWidth = 3;
  c.strokeRect(
    x + BAND + 1.5,
    y + BAND + 1.5,
    w - BAND * 2 - 3,
    h - BAND * 2 - 3,
  );
  c.strokeStyle = "rgba(226,150,132,0.8)";
  c.lineWidth = 2;
  c.strokeRect(
    x + BAND + 5,
    y + BAND + 5,
    w - BAND * 2 - 10,
    h - BAND * 2 - 10,
  );
  // The rug's thickness: a lit lip at the back and left, a shaded one on the right.
  c.fillStyle = "rgba(255,250,236,0.5)";
  c.fillRect(x, y, w, 1.5);
  c.fillRect(x, y, 1.5, h);
  c.fillStyle = "rgba(40,50,70,0.35)";
  c.fillRect(x + w - 1.5, y, 1.5, h);
}

/** The star hatch the toy box sinks into: a painted lid flush with the rug. */
function hatch(c: Ctx, p: Rect) {
  const r = rng(71);
  const rad = 12;
  // The groove round it.
  c.beginPath();
  c.roundRect(p.x - 3, p.y - 3, p.w + 6, p.h + 6, rad + 2);
  c.fillStyle = "rgba(60,40,26,0.55)";
  c.fill();
  // Wooden frame.
  c.beginPath();
  c.roundRect(p.x, p.y, p.w, p.h, rad);
  const fg = c.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
  fg.addColorStop(0, "#efcf9c");
  fg.addColorStop(1, "#c79a62");
  c.fillStyle = fg;
  c.fill();
  c.save();
  c.clip();
  c.strokeStyle = "rgba(140,96,52,0.22)";
  c.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    const y = p.y + r() * p.h;
    c.beginPath();
    c.moveTo(p.x, y);
    c.bezierCurveTo(
      p.x + p.w * 0.3,
      y + 3,
      p.x + p.w * 0.7,
      y - 3,
      p.x + p.w,
      y + 1,
    );
    c.stroke();
  }
  c.restore();
  // The lid, painted teal.
  const m = Math.max(7, Math.round(Math.min(p.w, p.h) * 0.08));
  const lx = p.x + m,
    ly = p.y + m,
    lw = p.w - m * 2,
    lh = p.h - m * 2;
  c.beginPath();
  c.roundRect(lx - 1, ly - 1, lw + 2, lh + 2, rad - 4);
  c.fillStyle = "rgba(70,44,22,0.5)";
  c.fill();
  c.beginPath();
  c.roundRect(lx, ly, lw, lh, rad - 5);
  const lg = c.createLinearGradient(lx, ly, lx + lw, ly + lh);
  lg.addColorStop(0, "#9fd0cf");
  lg.addColorStop(1, "#6fa8ae");
  c.fillStyle = lg;
  c.fill();
  c.save();
  c.clip();
  // Brush strokes in the paint, and a soft sheen from the window.
  c.strokeStyle = "rgba(255,255,255,0.08)";
  for (let i = 0; i < 30; i++) {
    const y = ly + r() * lh;
    c.lineWidth = 1 + r() * 2;
    c.beginPath();
    c.moveTo(lx, y);
    c.lineTo(lx + lw, y + (r() - 0.5) * 4);
    c.stroke();
  }
  blob(
    c,
    lx + lw * 0.3,
    ly + lh * 0.25,
    lw * 0.6,
    lh * 0.45,
    [255, 255, 255],
    0.22,
  );
  c.restore();
  // The star medallion: a cream ring with a yellow star.
  const cx = p.x + p.w / 2,
    cy = p.y + p.h / 2,
    R = Math.min(lw, lh) * 0.36;
  ellipse(c, cx + 1, cy + 1.5, R, R);
  c.fillStyle = "rgba(40,70,72,0.35)";
  c.fill();
  ellipse(c, cx, cy, R, R);
  c.fillStyle = "#f8eedb";
  c.fill();
  c.strokeStyle = "#e48f7f";
  c.lineWidth = 2.5;
  ellipse(c, cx, cy, R - 4, R - 4);
  c.stroke();
  shapePath(c, "star", cx + 0.8, cy + 1.6, R * 0.8);
  c.fillStyle = "rgba(160,110,40,0.4)";
  c.fill();
  shapePath(c, "star", cx, cy, R * 0.8);
  const sg = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  sg.addColorStop(0, "#ffe08a");
  sg.addColorStop(1, "#efb64a");
  c.fillStyle = sg;
  c.fill();
  c.strokeStyle = "rgba(170,110,40,0.7)";
  c.lineWidth = 1.2;
  c.stroke();
  // Dots round the medallion, brass screws in the corners.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ellipse(c, cx + Math.cos(a) * (R + 9), cy + Math.sin(a) * (R + 9), 2, 2);
    c.fillStyle = "rgba(248,238,219,0.75)";
    c.fill();
  }
  for (const [sx, sy] of [
    [p.x + m / 2 + 2, p.y + m / 2 + 2],
    [p.x + p.w - m / 2 - 2, p.y + m / 2 + 2],
    [p.x + m / 2 + 2, p.y + p.h - m / 2 - 2],
    [p.x + p.w - m / 2 - 2, p.y + p.h - m / 2 - 2],
  ]) {
    ellipse(c, sx, sy, 2.4, 2.4);
    c.fillStyle = "#b08840";
    c.fill();
    c.strokeStyle = "rgba(255,240,200,0.7)";
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(sx - 1.6, sy);
    c.lineTo(sx + 1.6, sy);
    c.stroke();
  }
  // A finger notch at the front, and the frame's lit edges.
  ellipse(c, cx, p.y + p.h - m / 2, 9, 2.4);
  c.fillStyle = "rgba(70,44,22,0.45)";
  c.fill();
  c.strokeStyle = "rgba(255,246,222,0.6)";
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(p.x + rad, p.y + 0.8);
  c.lineTo(p.x + p.w - rad, p.y + 0.8);
  c.moveTo(p.x + 0.8, p.y + rad);
  c.lineTo(p.x + 0.8, p.y + p.h - rad);
  c.stroke();
}

/** Window light: a soft slanted pane of sun from each window, the frame's cross in it. */
function windowLight(c: Ctx) {
  const q = 0.25;
  const cv = document.createElement("canvas");
  cv.width = W * q;
  cv.height = H * q;
  const l = cv.getContext("2d")!;
  l.filter = "blur(2px)";
  l.scale(q, q);
  for (const [x0, w] of WINDOWS) {
    const top = WALL_FOOT,
      run = 220,
      bottom = H - 30;
    l.save();
    poly(l, [
      [x0, top],
      [x0 + w, top],
      [x0 + w + run, bottom],
      [x0 + run, bottom],
    ]);
    l.clip();
    const g = l.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, "rgba(255,236,196,1)");
    g.addColorStop(0.7, "rgba(255,236,196,0.4)");
    g.addColorStop(1, "rgba(255,236,196,0)");
    l.fillStyle = g;
    l.fillRect(x0, top, w + run, bottom);
    l.globalCompositeOperation = "destination-out";
    l.strokeStyle = "rgba(0,0,0,0.7)";
    l.lineWidth = 9;
    l.beginPath();
    l.moveTo(x0 + w / 2, top);
    l.lineTo(x0 + w / 2 + run, bottom);
    const my = top + (bottom - top) * 0.42;
    l.moveTo(x0 + run * 0.42, my);
    l.lineTo(x0 + run * 0.42 + w, my);
    l.stroke();
    l.restore();
  }
  c.save();
  c.globalAlpha = 0.1;
  c.globalCompositeOperation = "lighter";
  c.imageSmoothingQuality = "high";
  c.drawImage(cv, 0, 0, W, H);
  c.restore();
  cv.width = cv.height = 0;
}

/** Which way a train's engine faces: toward the right on the back half of the court. */
const engineRight = (f: Rect) => f.y + f.h / 2 < H / 2;

/** The ground shadow each piece casts (into one blurred layer). */
function pieceShadow(s: Ctx, f: Rect) {
  const p = pieceOf(f),
    z = heightOf(f);
  if (p === "train") {
    boxShadow(s, { x: f.x + 4, y: f.y + f.h - 14, w: f.w - 8, h: 12 }, z);
    // The engine's chimney.
    const cx = engineRight(f) ? f.x + f.w - 24 : f.x + 24;
    s.save();
    s.lineCap = "round";
    s.lineWidth = 10;
    s.beginPath();
    s.moveTo(cx + SUN.x * z, f.y + f.h - 8 + SUN.y * z);
    s.lineTo(cx + SUN.x * (z + 20), f.y + f.h - 8 + SUN.y * (z + 20));
    s.stroke();
    s.restore();
  } else boxShadow(s, { x: f.x, y: f.y + f.h * 0.4, w: f.w, h: f.h * 0.6 }, z);
}

/** The rug lies a little proud of the boards: its soft shade on them, to the right and behind. */
function rugShade(c: Ctx) {
  const x1 = RUG.x + RUG.w;
  const g = c.createLinearGradient(x1, 0, x1 + 9, 0);
  g.addColorStop(0, "rgba(40,24,12,0.42)");
  g.addColorStop(1, "rgba(40,24,12,0)");
  c.fillStyle = g;
  c.fillRect(x1, RUG.y + 4, 9, H);
  const b = c.createLinearGradient(0, RUG.y - 3, 0, RUG.y);
  b.addColorStop(0, "rgba(40,24,12,0)");
  b.addColorStop(1, "rgba(40,24,12,0.25)");
  c.fillStyle = b;
  c.fillRect(RUG.x + 2, RUG.y - 3, RUG.w, 3);
}

function floor(c: Ctx, layout: CourtLayout) {
  // Boards show only round the rug.
  boards(c, 0, 0, RUG.x + 2, H, 0, 0, 2);
  boards(c, RUG.x + RUG.w - 2, 0, W - RUG.x - RUG.w + 2, H, 0, 0, 2);
  boards(c, RUG.x, 0, RUG.w, RUG.y + 2, 0, 0, 2);
  // The rug lies a little proud of the boards: its shade on them.
  rugShade(c);
  const sh = layout.shifting?.rect;
  rugPrint(c, layout);
  felt(c, sh);
  rugBorder(c);
  if (sh) hatch(c, sh);
  const pieces = layout.obstacles;
  shadowLayer(c, (s) => {
    for (const f of pieces) pieceShadow(s, f);
  });
  for (const f of pieces)
    contact(
      c,
      f.x + 2,
      f.y + f.h - 1,
      f.w - 4,
      pieceOf(f) === "train" ? 6 : 8,
      0.34,
    );
  windowLight(c);
  // The wall's foot: the shelf's painted plinth.
  skirting(c, 0, W, 0, 0);
  wallShade(c, 0, W, 0, 0);
  roomGrade(c, 0, 0, W, H, 0, 0);
  // A lens falloff on the rug only, so the boards at its sides meet the surround's evenly.
  c.save();
  c.beginPath();
  c.rect(RUG.x, RUG.y, RUG.w, RUG.h);
  c.clip();
  vignette(c, 0, 0, W, H, W / 2, H / 2, 560, 1050, [60, 34, 20], 0.2);
  c.restore();
}

// ───────────────────────────── blocks ─────────────────────────────

/** One wooden cube's front: a maple frame, a painted panel and an embossed shape. */
function cubeFront(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  p: Paint,
  shape: Shape,
  r: () => number,
) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, MAPLE[0]);
  g.addColorStop(1, MAPLE[1]);
  c.beginPath();
  c.roundRect(x, y, w, h, 3);
  c.fillStyle = g;
  c.fill();
  const b = Math.max(3, Math.min(w, h) * 0.13);
  c.beginPath();
  c.roundRect(x + b, y + b, w - b * 2, h - b * 2, 2);
  const pg = c.createLinearGradient(0, y + b, 0, y + h - b);
  pg.addColorStop(0, css(p.base));
  pg.addColorStop(1, css(mix(p.base, p.dark, 0.55)));
  c.fillStyle = pg;
  c.fill();
  // The panel sits a hair deeper: shade under its top edge.
  c.fillStyle = "rgba(70,40,20,0.25)";
  c.fillRect(x + b, y + b, w - b * 2, 1.4);
  const s = Math.min(w - b * 2, h - b * 2) * 0.36;
  const cx = x + w / 2,
    cy = y + h / 2;
  shapePath(c, shape, cx + 0.9, cy + 1.1, s);
  c.fillStyle = css(p.dark, 0.7);
  c.fill();
  shapePath(c, shape, cx, cy, s);
  c.fillStyle = CREAM;
  c.fill();
  // Chips where little hands knocked it.
  for (let i = 0; i < 2; i++) {
    if (r() < 0.5) continue;
    const ex = x + b + r() * (w - b * 2 - 3),
      ey = r() < 0.5 ? y + b + 0.5 : y + h - b - 1.5;
    c.fillStyle = MAPLE[0];
    c.fillRect(ex, ey, 1.5 + r() * 2, 1.2);
  }
  // Edges: lit top-left, shaded right and foot.
  c.fillStyle = "rgba(255,248,230,0.6)";
  c.fillRect(x + 1.5, y + 0.6, w - 3, 1);
  c.fillRect(x + 0.6, y + 1.5, 1, h - 3);
  c.fillStyle = "rgba(70,40,20,0.35)";
  c.fillRect(x + w - 1.4, y + 1.5, 1.4, h - 2);
  c.fillRect(x + 1.5, y + h - 1.4, w - 2, 1.4);
}

/** A long painted brick block's front: solid colour, rounded, a painted band with dots. */
function brickFront(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  p: Paint,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, 3);
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, css(p.lit));
  g.addColorStop(0.35, css(p.base));
  g.addColorStop(1, css(mix(p.base, p.dark, 0.7)));
  c.fillStyle = g;
  c.fill();
  c.fillStyle = "rgba(255,250,236,0.5)";
  c.fillRect(x + 4, y + h * 0.5 - 1, w - 8, 2);
  const n = Math.round(w / 18);
  for (let k = 1; k < n; k++) {
    const dx = x + (k * w) / n;
    ellipse(c, dx, y + h * 0.5, 2.6, 2.6);
    c.fillStyle = css(p.dark, 0.6);
    c.fill();
    ellipse(c, dx - 0.4, y + h * 0.5 - 0.4, 1.8, 1.8);
    c.fillStyle = "rgba(255,250,236,0.85)";
    c.fill();
  }
  c.fillStyle = "rgba(255,250,236,0.55)";
  c.fillRect(x + 1.5, y + 0.6, w - 3, 1);
  c.fillRect(x + 0.6, y + 1.5, 1, h - 3);
  c.fillStyle = "rgba(60,30,14,0.35)";
  c.fillRect(x + w - 1.4, y + 1.5, 1.4, h - 2);
  c.fillRect(x + 1.5, y + h - 1.4, w - 2, 1.4);
}

/** The top of a cube: lit maple frame, a lighter panel, its shape squashed by the camera. */
function cubeTop(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  d: number,
  p: Paint,
  shape: Shape,
) {
  c.beginPath();
  c.roundRect(x, y, w, d, 2.5);
  c.fillStyle = MAPLE_TOP;
  c.fill();
  const b = Math.max(2.5, w * 0.12),
    bd = Math.max(1.5, b * (d / w) * 1.2);
  const panel = css(mix(p.lit, [255, 255, 255], 0.12));
  if (d - bd * 2 > 3) {
    c.beginPath();
    c.roundRect(x + b, y + bd, w - b * 2, d - bd * 2, 2);
    c.fillStyle = panel;
    c.fill();
    const sy = Math.min(1, d / w);
    const s = Math.min((w - b * 2) * 0.34, ((d - bd * 2) / sy) * 0.34);
    shapePath(c, shape, x + w / 2, y + d / 2, s, sy);
    c.fillStyle = "rgba(255,250,236,0.9)";
    c.fill();
  } else {
    c.fillStyle = panel;
    c.fillRect(x + b, y + bd * 0.5, w - b * 2, Math.max(1, d - bd));
  }
  c.fillStyle = "rgba(255,255,255,0.55)";
  c.fillRect(x + 1.5, y + 0.4, w - 3, 1);
  c.fillStyle = "rgba(120,80,40,0.3)";
  c.fillRect(x + w - 1.2, y + 1, 1.2, d - 1);
}

/** A stack of painted wooden toy blocks filling its footprint: cubes on top, long bricks below. */
function blocks(c: Ctx, f: Rect, index: number) {
  const r = rng(800 + index * 13);
  const z = heightOf(f),
    front = f.y + f.h - z,
    by = f.y + f.h,
    td = front - f.y;
  const n = Math.max(1, Math.round(f.w / 30)),
    cw = f.w / n;
  const nr = Math.max(1, Math.round(z / 25)),
    rh = z / nr;
  const nd = Math.max(1, Math.round(td / 18)),
    dd = td / nd;
  let last = -1;
  const pick = () => {
    let k = Math.floor(r() * PAINT.length);
    if (k === last) k = (k + 1 + Math.floor(r() * 3)) % PAINT.length;
    last = k;
    return k;
  };
  const shape = () => SHAPES[Math.floor(r() * SHAPES.length)];
  // The top layer's cubes (the front row of tops belongs to the top row of fronts).
  const tops: { p: number; s: Shape }[][] = [];
  for (let j = 0; j < nd; j++) {
    tops.push([]);
    for (let i = 0; i < n; i++) tops[j].push({ p: pick(), s: shape() });
  }
  for (let j = 0; j < nd; j++)
    for (let i = 0; i < n; i++) {
      const t = tops[j][i];
      cubeTop(c, f.x + i * cw, f.y + j * dd, cw, dd + 0.6, PAINT[t.p], t.s);
    }
  // Front: rows from the top. The top row is cubes; lower rows alternate bricks and cubes.
  for (let k = 0; k < nr; k++) {
    const y = front + k * rh;
    if (k % 2 === 0) {
      for (let i = 0; i < n; i++) {
        const t = k === 0 ? tops[nd - 1][i] : { p: pick(), s: shape() };
        cubeFront(c, f.x + i * cw, y, cw, rh + 0.5, PAINT[t.p], t.s, r);
      }
    } else {
      // Long bricks, two cubes wide; an odd one out at a random end.
      let i = 0;
      if (n % 2 && r() < 0.5) {
        cubeFront(c, f.x, y, cw, rh + 0.5, PAINT[pick()], shape(), r);
        i = 1;
      }
      for (; i + 1 < n; i += 2)
        brickFront(c, f.x + i * cw, y, cw * 2, rh + 0.5, PAINT[pick()]);
      if (i < n)
        cubeFront(c, f.x + i * cw, y, cw, rh + 0.5, PAINT[pick()], shape(), r);
    }
    if (k > 0) {
      c.fillStyle = "rgba(50,28,14,0.3)";
      c.fillRect(f.x, y, f.w, 1.5);
    }
  }
  // The top's front edge catches the light.
  c.fillStyle = "rgba(255,250,236,0.7)";
  c.fillRect(f.x + 1, front - 0.5, f.w - 2, 1);
  // Shade gathering toward the ground, the sun on the left side.
  const g = c.createLinearGradient(0, front, 0, by);
  g.addColorStop(0, "rgba(40,20,10,0)");
  g.addColorStop(1, "rgba(40,20,10,0.22)");
  c.fillStyle = g;
  c.fillRect(f.x, front, f.w, z);
  const side = c.createLinearGradient(f.x, 0, f.x + f.w, 0);
  side.addColorStop(0, "rgba(255,240,210,0.1)");
  side.addColorStop(1, "rgba(40,20,40,0.12)");
  c.fillStyle = side;
  c.fillRect(f.x, f.y, f.w, f.h);
  c.fillStyle = "rgba(30,16,8,0.55)";
  c.fillRect(f.x + 1, by - 1.2, f.w - 2, 1.2);
}

// ── the toy train ──

function wheel(c: Ctx, x: number, cy: number, rad: number) {
  ellipse(c, x, cy, rad, rad);
  const g = c.createRadialGradient(
    x - rad * 0.3,
    cy - rad * 0.3,
    0,
    x,
    cy,
    rad,
  );
  g.addColorStop(0, "#5d6e94");
  g.addColorStop(1, "#2c3552");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(200,215,240,0.4)";
  c.lineWidth = 1;
  ellipse(c, x, cy, rad - 1.2, rad - 1.2);
  c.stroke();
  ellipse(c, x, cy, rad * 0.45, rad * 0.45);
  c.fillStyle = "#e9c48f";
  c.fill();
  ellipse(c, x - 0.4, cy - 0.4, rad * 0.16, rad * 0.16);
  c.fillStyle = "#c4932f";
  c.fill();
}

/** A natural-wood chassis plank under one unit: a lit top lip and a grained front. */
function chassis(c: Ctx, x0: number, x1: number, by: number) {
  c.fillStyle = MAPLE_TOP;
  c.fillRect(x0, by - 19, x1 - x0, 3);
  const g = c.createLinearGradient(0, by - 16, 0, by - 9);
  g.addColorStop(0, MAPLE[0]);
  g.addColorStop(1, MAPLE[1]);
  c.fillStyle = g;
  c.fillRect(x0, by - 16, x1 - x0, 7);
  c.fillStyle = "rgba(140,96,52,0.35)";
  for (let x = x0 + 6; x < x1 - 16; x += 17)
    c.fillRect(x, by - 13 + (Math.round(x / 17) % 2), 10, 0.7);
  c.fillStyle = "rgba(60,36,20,0.4)";
  c.fillRect(x0, by - 9.5, x1 - x0, 0.8);
}

/** A painted box body on a unit: its top face from ty, its front from yTop down to the chassis. */
function body(
  c: Ctx,
  x0: number,
  x1: number,
  ty: number,
  yTop: number,
  by: number,
  p: Paint,
  topCol?: string,
) {
  if (yTop > ty) {
    c.beginPath();
    c.roundRect(x0, ty, x1 - x0, yTop - ty + 2, [3, 3, 0, 0]);
    c.fillStyle = topCol ?? css(mix(p.lit, [255, 255, 255], 0.15));
    c.fill();
  }
  const g = c.createLinearGradient(0, yTop, 0, by - 16);
  g.addColorStop(0, css(p.base));
  g.addColorStop(1, css(mix(p.base, p.dark, 0.6)));
  c.fillStyle = g;
  c.fillRect(x0, yTop, x1 - x0, by - 16 - yTop);
  c.fillStyle = "rgba(255,250,236,0.6)";
  c.fillRect(x0 + 1, yTop - 0.5, x1 - x0 - 2, 1);
  c.fillRect(x0 + 0.5, yTop, 1, by - 16 - yTop);
  c.fillStyle = css(p.dark, 0.6);
  c.fillRect(x1 - 1.5, yTop, 1.5, by - 16 - yTop);
}

/** A little wooden peg person: a round face and a painted cap. */
function pegDoll(c: Ctx, x: number, y: number, s: number, hat: string) {
  ellipse(c, x, y, s, s);
  c.fillStyle = "#f4d6b4";
  c.fill();
  c.beginPath();
  c.arc(x, y - s * 0.15, s * 1.02, Math.PI, 0);
  c.fillStyle = hat;
  c.fill();
  c.fillStyle = "#3b2a22";
  c.fillRect(x - s * 0.45, y + s * 0.05, s * 0.22, s * 0.28);
  c.fillRect(x + s * 0.25, y + s * 0.05, s * 0.22, s * 0.28);
  for (const d of [-1, 1]) {
    ellipse(c, x + d * s * 0.62, y + s * 0.5, s * 0.22, s * 0.14);
    c.fillStyle = "rgba(240,140,130,0.6)";
    c.fill();
  }
}

type Car = "coach" | "wagon" | "flatbed";

function car(
  c: Ctx,
  kind: Car,
  x0: number,
  x1: number,
  f: Rect,
  z: number,
  p: Paint,
  r: () => number,
) {
  const by = f.y + f.h,
    yTop = by - z;
  chassis(c, x0, x1, by);
  if (kind === "coach") {
    // A painted coach with round windows and passengers, a roof slab over it.
    body(c, x0 + 2, x1 - 2, f.y + 2, yTop, by, p);
    const roof = PAINT[(PAINT.indexOf(p) + 1) % PAINT.length];
    c.beginPath();
    c.roundRect(x0, f.y, x1 - x0, yTop - f.y + 1, 4);
    c.fillStyle = css(roof.lit);
    c.fill();
    c.fillStyle = css(roof.dark);
    c.fillRect(x0, yTop - 1, x1 - x0, 3.5);
    c.fillStyle = "rgba(255,255,255,0.5)";
    c.fillRect(x0 + 3, f.y + 1.5, x1 - x0 - 6, 1.2);
    const nW = Math.max(2, Math.round((x1 - x0) / 26));
    for (let k = 0; k < nW; k++) {
      const wx = x0 + ((k + 0.5) * (x1 - x0)) / nW,
        wy = (yTop + by - 16) / 2 + 1;
      ellipse(c, wx, wy, 6.5, 6.5);
      c.fillStyle = css(p.dark);
      c.fill();
      ellipse(c, wx, wy, 5.2, 5.2);
      c.fillStyle = "#fff3da";
      c.fill();
      if (k % 2 === 0)
        pegDoll(c, wx, wy + 1, 3.2, css(PAINT[(k + 2) % PAINT.length].base));
      c.fillStyle = "rgba(255,255,255,0.7)";
      c.fillRect(wx - 3, wy - 3.5, 2, 1);
    }
  } else if (kind === "wagon") {
    // An open wagon heaped with bright wooden balls.
    c.fillStyle = css(p.dark);
    c.fillRect(x0 + 2, f.y + 2, x1 - x0 - 4, yTop - f.y + 1);
    const g = c.createLinearGradient(0, f.y + 3, 0, yTop);
    g.addColorStop(0, "#5a3f2c");
    g.addColorStop(1, "#7a5638");
    c.fillStyle = g;
    c.fillRect(x0 + 5, f.y + 4, x1 - x0 - 10, yTop - f.y - 3);
    const balls: [number, number, number, number][] = [];
    for (let i = 0; i < Math.round((x1 - x0) / 7); i++)
      balls.push([
        x0 + 9 + r() * (x1 - x0 - 18),
        f.y + 3 + r() * (yTop - f.y - 2),
        4 + r() * 2.2,
        Math.floor(r() * PAINT.length),
      ]);
    balls.sort((a, b) => a[1] - b[1]);
    for (const [bx, bY, br, k] of balls) {
      ellipse(c, bx, bY, br, br);
      const bg = c.createRadialGradient(
        bx - br * 0.4,
        bY - br * 0.4,
        0,
        bx,
        bY,
        br,
      );
      bg.addColorStop(0, css(PAINT[k].lit));
      bg.addColorStop(1, css(PAINT[k].dark));
      c.fillStyle = bg;
      c.fill();
      ellipse(c, bx - br * 0.35, bY - br * 0.4, br * 0.3, br * 0.22);
      c.fillStyle = "rgba(255,255,255,0.7)";
      c.fill();
    }
    body(c, x0 + 2, x1 - 2, yTop, yTop, by, p);
    c.fillStyle = css(p.dark, 0.45);
    for (let k = 1; k < 3; k++)
      c.fillRect(x0 + 2, yTop + ((by - 16 - yTop) * k) / 3, x1 - x0 - 4, 1);
    c.fillStyle = css(p.dark, 0.7);
    c.fillRect(x0 + 2, yTop, 3, by - 16 - yTop);
    c.fillRect(x1 - 5, yTop, 3, by - 16 - yTop);
    c.fillRect((x0 + x1) / 2 - 1.5, yTop, 3, by - 16 - yTop);
  } else {
    // A flatbed carrying a row of little blocks.
    body(
      c,
      x0 + 1,
      x1 - 1,
      f.y + 1,
      by - 26,
      by,
      p,
      css(mix(p.lit, [255, 255, 255], 0.2)),
    );
    const nB = Math.max(2, Math.round((x1 - x0) / 26));
    const bw = (x1 - x0 - 10) / nB;
    for (let k = 0; k < nB; k++) {
      const bx = x0 + 5 + k * bw,
        s = Math.min(bw - 1, 20);
      const q = PAINT[(k * 2 + 1) % PAINT.length];
      const bt = by - 26 - s + 4;
      cubeTop(c, bx, f.y + 2, s, bt - f.y - 2, q, SHAPES[k % SHAPES.length]);
      cubeFront(c, bx, bt, s, s - 4, q, SHAPES[(k + 2) % SHAPES.length], r);
    }
  }
  for (const wx of [x0 + 11, x1 - 11]) wheel(c, wx, by - 7, 7);
}

function engine(
  c: Ctx,
  x0: number,
  x1: number,
  f: Rect,
  z: number,
  right: boolean,
) {
  const by = f.y + f.h;
  const L = x1 - x0;
  const red = PAINT[0],
    blue = PAINT[2],
    yellow = PAINT[1];
  chassis(c, x0, x1, by);
  // Where the parts sit, measured from the engine's back end toward its front.
  const at = (u: number) => (right ? x0 + u : x1 - u);
  const span = (u0: number, u1: number): [number, number] =>
    right ? [x0 + u0, x0 + u1] : [x1 - u1, x1 - u0];
  const cabLen = Math.round(L * 0.36);
  // Boiler: a cylinder lying along the train, smokebox at the front.
  const [bx0, bx1] = span(cabLen - 2, L - 8);
  const bTop = f.y + 6,
    bBot = by - 16;
  const corners = right ? [0, 10, 4, 0] : [10, 0, 0, 4];
  c.beginPath();
  c.roundRect(bx0, bTop, bx1 - bx0, bBot - bTop, corners);
  const bg = c.createLinearGradient(0, bTop, 0, bBot);
  bg.addColorStop(0, css(red.dark));
  bg.addColorStop(0.18, css(red.lit));
  bg.addColorStop(0.45, css(red.base));
  bg.addColorStop(1, css(mix(red.base, red.dark, 0.85)));
  c.fillStyle = bg;
  c.fill();
  const [sx0, sx1] = span(L - 22, L - 8);
  c.save();
  c.beginPath();
  c.roundRect(bx0, bTop, bx1 - bx0, bBot - bTop, corners);
  c.clip();
  const sg = c.createLinearGradient(0, bTop, 0, bBot);
  sg.addColorStop(0, "#2c3552");
  sg.addColorStop(0.25, "#6a7aa0");
  sg.addColorStop(1, "#283048");
  c.fillStyle = sg;
  c.fillRect(sx0, bTop, sx1 - sx0, bBot - bTop);
  for (const u of [cabLen + 14, cabLen + 34, L - 24]) {
    const bx = at(u);
    const g = c.createLinearGradient(0, bTop, 0, bBot);
    g.addColorStop(0, "#a8803a");
    g.addColorStop(0.25, "#ffe08a");
    g.addColorStop(1, "#9a742e");
    c.fillStyle = g;
    c.fillRect(bx - 1.5, bTop, 3, bBot - bTop);
  }
  c.restore();
  // Headlamp on the smokebox.
  const lx = at(L - 7);
  ellipse(c, lx, bTop + 9, 3.6, 3.6);
  c.fillStyle = "#3a3a44";
  c.fill();
  ellipse(c, lx, bTop + 9, 2.4, 2.4);
  c.fillStyle = "#fff2b8";
  c.fill();
  glow(c, lx, bTop + 9, 10, 8, [255, 230, 150], 0.5);
  // Steam dome, then the chimney (the one thing that stands a little above the footprint).
  const dx = at(cabLen + 24);
  c.beginPath();
  c.ellipse(dx, bTop + 4, 6.5, 6, 0, Math.PI, 0);
  c.lineTo(dx + 6.5, bTop + 6);
  c.lineTo(dx - 6.5, bTop + 6);
  c.closePath();
  const dg = c.createLinearGradient(dx - 6, 0, dx + 6, 0);
  dg.addColorStop(0, "#ffe9a8");
  dg.addColorStop(0.5, "#e7b850");
  dg.addColorStop(1, "#a37a2c");
  c.fillStyle = dg;
  c.fill();
  const cx = at(L - 16);
  drum(c, cx, f.y - 2, bTop + 6, 5.5, 2.2, ["#56658a", "#262e46"], "#1d2236");
  drum(c, cx, f.y - 7, f.y - 1, 7.5, 3, ["#6a7aa0", "#2c3552"], "#151a2a");
  ellipse(c, cx, f.y - 7, 5, 1.8);
  c.fillStyle = "#0e1220";
  c.fill();
  // Cab: a taller box with a roof, a window and the driver.
  const [cx0, cx1] = span(2, cabLen);
  const cabTop = Math.max(f.y + 3, by - z - 10);
  body(c, cx0, cx1, f.y + 1, cabTop, by, blue);
  c.beginPath();
  c.roundRect(cx0 - 2, f.y, cx1 - cx0 + 4, cabTop - f.y + 1, 3);
  c.fillStyle = css(yellow.lit);
  c.fill();
  c.fillStyle = css(yellow.dark);
  c.fillRect(cx0 - 2, cabTop - 1, cx1 - cx0 + 4, 3);
  c.fillStyle = "rgba(255,255,255,0.55)";
  c.fillRect(cx0, f.y + 1, cx1 - cx0, 1);
  const wx0 = (cx0 + cx1) / 2 - 8,
    wy0 = cabTop + 5;
  c.beginPath();
  c.roundRect(wx0, wy0, 16, 12, 3);
  c.fillStyle = css(blue.dark);
  c.fill();
  c.beginPath();
  c.roundRect(wx0 + 1.5, wy0 + 1.5, 13, 9, 2);
  c.fillStyle = "#fff3da";
  c.fill();
  pegDoll(c, wx0 + 8, wy0 + 7, 3.6, "#e8796b");
  c.fillStyle = "rgba(255,255,255,0.7)";
  c.fillRect(wx0 + 3, wy0 + 3, 3, 1);
  // Buffer beam and cowcatcher at the front.
  const [fx0, fx1] = span(L - 9, L);
  c.fillStyle = css(red.dark);
  c.fillRect(fx0, by - 18, fx1 - fx0, 6);
  c.beginPath();
  if (right) {
    c.moveTo(fx0 - 4, by - 12);
    c.lineTo(fx1, by - 12);
    c.lineTo(fx1 - 2, by - 3);
    c.lineTo(fx0 - 6, by - 3);
  } else {
    c.moveTo(fx1 + 4, by - 12);
    c.lineTo(fx0, by - 12);
    c.lineTo(fx0 + 2, by - 3);
    c.lineTo(fx1 + 6, by - 3);
  }
  c.closePath();
  c.fillStyle = css(yellow.base);
  c.fill();
  c.strokeStyle = css(yellow.dark);
  c.lineWidth = 1;
  for (let k = 0; k < 4; k++) {
    const x = (right ? fx0 - 3 : fx0 + 1) + k * 3.2;
    c.beginPath();
    c.moveTo(x, by - 11.5);
    c.lineTo(x + (right ? -1 : 1), by - 3.5);
    c.stroke();
  }
  // Drive wheels with their coupling rod, and a little leading wheel.
  const w1 = at(14),
    w2 = at(cabLen + 10),
    w3 = at(L - 26);
  for (const wx of [w1, w2]) wheel(c, wx, by - 9, 9);
  wheel(c, w3, by - 6, 6);
  c.fillStyle = "#e7c070";
  c.fillRect(Math.min(w1, w2), by - 10, Math.abs(w2 - w1), 2.4);
  for (const wx of [w1, w2]) {
    ellipse(c, wx, by - 9, 1.6, 1.6);
    c.fillStyle = "#8a6a2a";
    c.fill();
  }
}

/** A wooden toy train lying along its footprint: an engine at one end and its carriages. */
function train(c: Ctx, f: Rect, index: number) {
  const r = rng(900 + index * 7);
  const right = engineRight(f);
  const z = heightOf(f),
    by = f.y + f.h;
  const engineLen = Math.min(Math.round(f.w * 0.36), 104);
  const gap = 7;
  const nCar = Math.max(1, Math.round((f.w - engineLen) / 92));
  const carLen = (f.w - engineLen - gap * nCar) / nCar;
  const kinds: Car[] = ["coach", "wagon", "flatbed"];
  const units: { x0: number; x1: number; k: number }[] = [];
  let x = f.x;
  const cars = [...Array(nCar).keys()];
  for (const k of right ? [...cars, -1] : [-1, ...cars]) {
    const len = k < 0 ? engineLen : carLen;
    units.push({ x0: x, x1: x + len, k });
    x += len + gap;
  }
  // Couplers in the gaps.
  for (let i = 0; i + 1 < units.length; i++) {
    const g0 = units[i].x1,
      g1 = units[i + 1].x0;
    c.fillStyle = "#3a3236";
    c.fillRect(g0 - 2, by - 14, g1 - g0 + 4, 3);
    ellipse(c, (g0 + g1) / 2, by - 12.5, 3, 3.2);
    c.fillStyle = "#565063";
    c.fill();
    ellipse(c, (g0 + g1) / 2 - 0.8, by - 13.3, 1.2, 1);
    c.fillStyle = "rgba(255,255,255,0.5)";
    c.fill();
  }
  for (const u of units) {
    if (u.k < 0) engine(c, u.x0, u.x1, f, z, right);
    else {
      const j = (u.k + index) % 6;
      car(
        c,
        kinds[j % kinds.length],
        u.x0,
        u.x1,
        f,
        z,
        PAINT[[2, 3, 4, 5][j % 4]],
        r,
      );
    }
  }
  c.fillStyle = "rgba(30,16,8,0.35)";
  c.fillRect(f.x + 4, by - 1, f.w - 8, 1);
}

// ── the jack-in-the-box chest ──

/** The toy box in the middle, risen: a sturdy painted chest with a crank, filling its footprint. */
function chest(c: Ctx, f: Rect) {
  const r = rng(1001);
  const z = heightOf(f, true),
    front = f.y + f.h - z,
    by = f.y + f.h;
  const red = PAINT[0],
    yellow = PAINT[1],
    teal = { lit: hex("#a9dcd9"), base: hex("#7cc0bf"), dark: hex("#4f8f93") };
  // Its own shade on the rug, in the pad to its right and below (its floor shadow is not baked).
  const sh = c.createLinearGradient(f.x + f.w, 0, f.x + f.w + 14, 0);
  sh.addColorStop(0, "rgba(40,24,14,0.38)");
  sh.addColorStop(1, "rgba(40,24,14,0)");
  c.fillStyle = sh;
  poly(c, [
    [f.x + f.w, f.y + 8],
    [f.x + f.w + 14, f.y + 14],
    [f.x + f.w + 14, by + 4],
    [f.x + f.w, by],
  ]);
  c.fill();
  const sb = c.createLinearGradient(0, by, 0, by + 6);
  sb.addColorStop(0, "rgba(40,24,14,0.4)");
  sb.addColorStop(1, "rgba(40,24,14,0)");
  c.fillStyle = sb;
  c.fillRect(f.x + 2, by, f.w + 10, 6);
  // Lid top: teal, quilted, with a big star in a ring.
  const post = Math.max(7, Math.round(f.w * 0.07));
  c.beginPath();
  c.roundRect(f.x, f.y, f.w, front - f.y + 4, [8, 8, 0, 0]);
  c.fillStyle = MAPLE_TOP;
  c.fill();
  const lx = f.x + 3,
    ly = f.y + 2,
    lw = f.w - 6,
    lh = front - f.y - 2;
  c.beginPath();
  c.roundRect(lx, ly, lw, lh, 6);
  const lg = c.createLinearGradient(lx, ly, lx + lw, ly + lh);
  lg.addColorStop(0, css(mix(teal.lit, [255, 255, 255], 0.2)));
  lg.addColorStop(1, css(teal.base));
  c.fillStyle = lg;
  c.fill();
  c.save();
  c.clip();
  c.strokeStyle = "rgba(255,255,255,0.35)";
  c.lineWidth = 1.2;
  c.setLineDash([3, 2.5]);
  for (let k = -6; k < 12; k++) {
    c.beginPath();
    c.moveTo(lx + k * 18, ly);
    c.lineTo(lx + k * 18 + lh * 1.2, ly + lh);
    c.moveTo(lx + k * 18, ly);
    c.lineTo(lx + k * 18 - lh * 1.2, ly + lh);
    c.stroke();
  }
  c.setLineDash([]);
  blob(
    c,
    lx + lw * 0.3,
    ly + lh * 0.3,
    lw * 0.5,
    lh * 0.6,
    [255, 255, 255],
    0.25,
  );
  c.restore();
  const mx = f.x + f.w / 2,
    my = ly + lh / 2,
    mr = Math.min(lw * 0.3, (lh * 0.42) / K);
  ellipse(c, mx + 1, my + 1.5, mr, mr * K);
  c.fillStyle = "rgba(40,80,80,0.3)";
  c.fill();
  ellipse(c, mx, my, mr, mr * K);
  c.fillStyle = "#fbf1dc";
  c.fill();
  c.strokeStyle = css(red.base);
  c.lineWidth = 2;
  ellipse(c, mx, my, mr - 3.5, (mr - 3.5) * K);
  c.stroke();
  shapePath(c, "star", mx + 0.8, my + 1.2, mr * 0.72, K);
  c.fillStyle = "rgba(150,100,30,0.4)";
  c.fill();
  shapePath(c, "star", mx, my, mr * 0.72, K);
  c.fillStyle = css(yellow.base);
  c.fill();
  // Corner knobs: wooden balls on the back posts' tops.
  for (const kx of [f.x + post / 2, f.x + f.w - post / 2]) {
    const ky = f.y + 2;
    ellipse(c, kx, ky, post * 0.55, post * 0.5);
    const kg = c.createRadialGradient(kx - 2, ky - 2, 0, kx, ky, post * 0.6);
    kg.addColorStop(0, "#fbe6bf");
    kg.addColorStop(1, "#c8955a");
    c.fillStyle = kg;
    c.fill();
  }
  // The lid's front lip.
  const lip = 9;
  const lpg = c.createLinearGradient(0, front, 0, front + lip);
  lpg.addColorStop(0, css(teal.base));
  lpg.addColorStop(1, css(teal.dark));
  c.fillStyle = lpg;
  c.fillRect(f.x, front, f.w, lip);
  c.fillStyle = "rgba(255,255,255,0.6)";
  c.fillRect(f.x + 2, front, f.w - 4, 1.2);
  // Box front: coral, framed by maple corner posts and a foot rail.
  const bTop = front + lip,
    rail = 7;
  const fg = c.createLinearGradient(0, bTop, 0, by - rail);
  fg.addColorStop(0, css(red.lit));
  fg.addColorStop(0.3, css(red.base));
  fg.addColorStop(1, css(mix(red.base, red.dark, 0.6)));
  c.fillStyle = fg;
  c.fillRect(f.x, bTop, f.w, by - rail - bTop);
  c.save();
  c.beginPath();
  c.rect(f.x + post, bTop, f.w - post * 2, by - rail - bTop);
  c.clip();
  // Polka dots, and a scalloped valance hanging from the lid.
  for (let y = bTop + 12; y < by - rail; y += 11)
    for (
      let x = f.x + post + (Math.round((y - bTop) / 11) % 2 ? 11.5 : 6);
      x < f.x + f.w - post;
      x += 11
    ) {
      ellipse(c, x, y, 1.9, 1.9);
      c.fillStyle = "rgba(255,240,222,0.55)";
      c.fill();
    }
  c.fillStyle = css(teal.dark);
  for (let x = f.x + post; x < f.x + f.w - post; x += 10) {
    c.beginPath();
    c.arc(x + 5, bTop, 5, 0, Math.PI);
    c.fill();
  }
  c.restore();
  c.fillStyle = "rgba(20,40,40,0.45)";
  c.fillRect(f.x, bTop - 1, f.w, 1.5);
  // The medallion on the front: a cream ring with a star.
  const fcx = f.x + f.w / 2,
    fcy = (bTop + by - rail) / 2 + 3,
    fr = Math.min((by - rail - bTop) * 0.36, f.w * 0.22);
  ellipse(c, fcx + 1, fcy + 1.5, fr + 2, fr + 2);
  c.fillStyle = "rgba(90,30,24,0.35)";
  c.fill();
  ellipse(c, fcx, fcy, fr + 2, fr + 2);
  c.fillStyle = css(yellow.dark);
  c.fill();
  ellipse(c, fcx, fcy, fr, fr);
  c.fillStyle = "#fbf1dc";
  c.fill();
  shapePath(c, "star", fcx + 0.8, fcy + 1.2, fr * 0.78);
  c.fillStyle = "rgba(150,100,30,0.4)";
  c.fill();
  shapePath(c, "star", fcx, fcy, fr * 0.78);
  const stg = c.createLinearGradient(fcx - fr, fcy - fr, fcx + fr, fcy + fr);
  stg.addColorStop(0, "#ffe7a0");
  stg.addColorStop(1, css(yellow.base));
  c.fillStyle = stg;
  c.fill();
  c.strokeStyle = css(yellow.dark);
  c.lineWidth = 1.2;
  c.stroke();
  // The brass latch hangs from the lip over the box.
  c.beginPath();
  c.roundRect(fcx - 6, front + 3, 12, 13, 2.5);
  const brass = c.createLinearGradient(fcx - 6, 0, fcx + 6, 0);
  brass.addColorStop(0, "#ffe08a");
  brass.addColorStop(1, "#a8803a");
  c.fillStyle = brass;
  c.fill();
  ellipse(c, fcx, front + 11, 2, 2);
  c.fillStyle = "#6a4a1a";
  c.fill();
  // Corner posts and the foot rail (maple).
  for (const px of [f.x, f.x + f.w - post]) {
    const left = px === f.x;
    const pg = c.createLinearGradient(px, 0, px + post, 0);
    pg.addColorStop(0, left ? MAPLE[0] : "#e2b880");
    pg.addColorStop(1, left ? "#e0b37a" : MAPLE[1]);
    c.fillStyle = pg;
    c.fillRect(px, front + lip, post, by - front - lip);
    c.fillStyle = "rgba(140,96,52,0.3)";
    for (let k = 0; k < 4; k++)
      c.fillRect(
        px + 2 + r() * (post - 4),
        front + lip + 4 + r() * 30,
        0.8,
        10 + r() * 14,
      );
  }
  const rg = c.createLinearGradient(0, by - rail, 0, by);
  rg.addColorStop(0, MAPLE[0]);
  rg.addColorStop(1, MAPLE[1]);
  c.fillStyle = rg;
  c.fillRect(f.x, by - rail, f.w, rail);
  c.fillStyle = "rgba(255,250,236,0.6)";
  c.fillRect(f.x + 1, by - rail, f.w - 2, 1);
  c.fillRect(f.x + 0.6, front + lip, 1, by - front - lip);
  c.fillStyle = "rgba(60,30,14,0.4)";
  c.fillRect(f.x + f.w - 1.5, front, 1.5, z);
  const ao = c.createLinearGradient(0, bTop, 0, by);
  ao.addColorStop(0, "rgba(40,20,10,0)");
  ao.addColorStop(1, "rgba(40,20,10,0.2)");
  c.fillStyle = ao;
  c.fillRect(f.x, bTop, f.w, by - bTop);
  c.fillStyle = "rgba(30,16,8,0.6)";
  c.fillRect(f.x + 1, by - 1.2, f.w - 2, 1.2);
  // The crank on its right side, sticking out into the pad.
  const ky = front + z * 0.45;
  c.fillStyle = "#a8803a";
  c.fillRect(f.x + f.w, ky - 1.5, 5, 3);
  c.fillStyle = "#c79a45";
  c.fillRect(f.x + f.w + 4, ky - 12, 3, 13);
  ellipse(c, f.x + f.w + 5.5, ky - 12, 3.6, 3.6);
  const kg = c.createRadialGradient(
    f.x + f.w + 4.5,
    ky - 13,
    0,
    f.x + f.w + 5.5,
    ky - 12,
    3.6,
  );
  kg.addColorStop(0, "#ff9f90");
  kg.addColorStop(1, css(red.dark));
  c.fillStyle = kg;
  c.fill();
}

function block(c: Ctx, f: Rect, index: number, shifting: boolean) {
  const p = pieceOf(f, shifting);
  if (p === "chest") chest(c, f);
  else if (p === "train") train(c, f, index);
  else blocks(c, f, index);
}

// ───────────────────────────── round the court ─────────────────────────────

const STANDS_H = 96,
  BEYOND_H = 192,
  APRON_H = 96;

function book(
  c: Ctx,
  x: number,
  bottom: number,
  w: number,
  h: number,
  col: string,
  lean = 0,
) {
  c.save();
  c.translate(x + w / 2, bottom);
  c.rotate(lean);
  c.fillStyle = col;
  c.fillRect(-w / 2, -h, w, h);
  c.fillStyle = "rgba(255,255,255,0.25)";
  c.fillRect(-w / 2, -h, 1.2, h);
  c.fillStyle = "rgba(0,0,0,0.2)";
  c.fillRect(w / 2 - 1.2, -h, 1.2, h);
  c.fillStyle = "rgba(255,246,220,0.75)";
  c.fillRect(-w / 2, -h + 4, w, 1.5);
  c.fillRect(-w / 2, -6, w, 1.5);
  c.restore();
}

/** A generic plush animal sitting up, lit from the upper left. */
function plush(
  c: Ctx,
  kind: "bear" | "bunny" | "cat",
  x: number,
  bottom: number,
  s: number,
  col: string,
  shade: string,
) {
  const hy = bottom - s * 1.25;
  ellipse(c, x + s * 0.12, bottom - 1, s * 0.75, s * 0.18);
  c.fillStyle = "rgba(40,24,14,0.3)";
  c.fill();
  ellipse(c, x, bottom - s * 0.45, s * 0.62, s * 0.5);
  const bg = c.createRadialGradient(
    x - s * 0.25,
    bottom - s * 0.7,
    0,
    x,
    bottom - s * 0.45,
    s * 0.7,
  );
  bg.addColorStop(0, col);
  bg.addColorStop(1, shade);
  c.fillStyle = bg;
  c.fill();
  ellipse(c, x, bottom - s * 0.36, s * 0.34, s * 0.3);
  c.fillStyle = "rgba(255,248,236,0.45)";
  c.fill();
  for (const d of [-1, 1]) {
    ellipse(c, x + d * s * 0.36, bottom - s * 0.1, s * 0.2, s * 0.13);
    c.fillStyle = shade;
    c.fill();
  }
  if (kind === "bunny")
    for (const d of [-1, 1]) {
      ellipse(c, x + d * s * 0.2, hy - s * 0.62, s * 0.13, s * 0.42, d * 0.15);
      c.fillStyle = col;
      c.fill();
      ellipse(c, x + d * s * 0.2, hy - s * 0.6, s * 0.06, s * 0.3, d * 0.15);
      c.fillStyle = "rgba(240,160,170,0.8)";
      c.fill();
    }
  else if (kind === "cat")
    for (const d of [-1, 1]) {
      poly(c, [
        [x + d * s * 0.42, hy - s * 0.15],
        [x + d * s * 0.36, hy - s * 0.62],
        [x + d * s * 0.1, hy - s * 0.36],
      ]);
      c.fillStyle = col;
      c.fill();
    }
  else
    for (const d of [-1, 1]) {
      ellipse(c, x + d * s * 0.34, hy - s * 0.32, s * 0.17, s * 0.17);
      c.fillStyle = col;
      c.fill();
      ellipse(c, x + d * s * 0.34, hy - s * 0.32, s * 0.08, s * 0.08);
      c.fillStyle = shade;
      c.fill();
    }
  ellipse(c, x, hy, s * 0.46, s * 0.4);
  const g = c.createRadialGradient(
    x - s * 0.18,
    hy - s * 0.18,
    0,
    x,
    hy,
    s * 0.5,
  );
  g.addColorStop(0, col);
  g.addColorStop(1, shade);
  c.fillStyle = g;
  c.fill();
  ellipse(c, x, hy + s * 0.12, s * 0.18, s * 0.13);
  c.fillStyle = "rgba(255,248,236,0.7)";
  c.fill();
  c.fillStyle = "#3a2a24";
  for (const d of [-1, 1]) {
    ellipse(c, x + d * s * 0.17, hy - s * 0.04, s * 0.05, s * 0.06);
    c.fill();
  }
  ellipse(c, x, hy + s * 0.08, s * 0.05, s * 0.035);
  c.fill();
  for (const d of [-1, 1]) {
    ellipse(c, x + d * s * 0.3, hy + s * 0.1, s * 0.07, s * 0.04);
    c.fillStyle = "rgba(240,140,140,0.6)";
    c.fill();
  }
}

function toyDrum(c: Ctx, x: number, bottom: number, rx: number, h: number) {
  const ry = rx * 0.32;
  drum(c, x, bottom - h, bottom, rx, ry, ["#f5a093", "#b9554b"], "#fbf1dc");
  c.strokeStyle = "#fff5df";
  c.lineWidth = 1;
  c.beginPath();
  for (let k = 0; k <= 8; k++) {
    const a = Math.PI - (k / 8) * Math.PI;
    const px = x + Math.cos(a) * rx * 0.98;
    const py =
      k % 2 ? bottom - 2 + Math.sin(a) * ry : bottom - h + 2 + Math.sin(a) * ry;
    if (k) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  c.stroke();
  for (const y of [bottom - h + 1.5, bottom - 1]) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI);
    c.strokeStyle = "#f2c255";
    c.lineWidth = 2;
    c.stroke();
  }
  ellipse(c, x - rx * 0.2, bottom - h - ry * 0.1, rx * 0.4, ry * 0.4);
  c.fillStyle = "rgba(255,255,255,0.5)";
  c.fill();
}

/** A generic building brick (studs on top), seen from the front and above. */
function brick(
  c: Ctx,
  x: number,
  bottom: number,
  w: number,
  h: number,
  p: Paint,
  studs = 2,
) {
  const d = Math.max(3, w * 0.22);
  c.fillStyle = css(p.lit);
  c.fillRect(x, bottom - h - d, w, d);
  c.fillStyle = css(p.base);
  c.fillRect(x, bottom - h, w, h);
  c.fillStyle = css(p.dark, 0.6);
  c.fillRect(x + w - 1.2, bottom - h, 1.2, h);
  c.fillRect(x, bottom - 1, w, 1);
  for (let k = 0; k < studs; k++) {
    const sx = x + ((k + 0.5) * w) / studs,
      sr = (w / studs) * 0.3;
    drum(
      c,
      sx,
      bottom - h - d / 2 - 2.2,
      bottom - h - d / 2,
      sr,
      sr * 0.4,
      [css(p.lit), css(p.dark)],
      css(mix(p.lit, [255, 255, 255], 0.3)),
    );
  }
}

/** The low toy shelf along the wall behind the court, the wallpaper above it. */
function stands(c: Ctx) {
  const S = STANDS_H;
  const r = rng(91);
  // World y -S at local 0.
  wallpaper(c, 0, -S - 2, W, 40, 0, S);
  const top = 34,
    rail = 6,
    floorLine = S;
  const ws = c.createLinearGradient(0, top - 10, 0, top);
  ws.addColorStop(0, "rgba(120,80,60,0)");
  ws.addColorStop(1, "rgba(120,80,60,0.18)");
  c.fillStyle = ws;
  c.fillRect(0, top - 10, W, 10);
  // Inside the cubbies: painted pastel backs, the shelf's shade at their tops.
  const bay = 160;
  const backs = ["#d9e7ef", "#f1e0d8", "#e2ecd9", "#efe5cf", "#e6def0"];
  c.fillStyle = "#c8b39a";
  c.fillRect(0, top + rail, W, floorLine - top - rail);
  for (let b = 0; b < W / bay; b++) {
    c.fillStyle = backs[b % backs.length];
    c.fillRect(b * bay + 7, top + rail, bay - 14, floorLine - top - rail);
    const sh = c.createLinearGradient(0, top + rail, 0, top + rail + 22);
    sh.addColorStop(0, "rgba(70,46,30,0.42)");
    sh.addColorStop(1, "rgba(70,46,30,0)");
    c.fillStyle = sh;
    c.fillRect(b * bay + 7, top + rail, bay - 14, 22);
    // The divider on the left blocks the sun: a shade down the cubby's left side.
    const sl = c.createLinearGradient(b * bay + 7, 0, b * bay + 20, 0);
    sl.addColorStop(0, "rgba(70,46,30,0.25)");
    sl.addColorStop(1, "rgba(70,46,30,0)");
    c.fillStyle = sl;
    c.fillRect(b * bay + 7, top + rail, 13, floorLine - top - rail);
  }
  // What's in the cubbies, bay by bay.
  const base = floorLine - 1;
  for (let b = 0; b < W / bay; b++) {
    const x0 = b * bay + 12,
      x1 = (b + 1) * bay - 12;
    const kind = (b * 3) % 5;
    if (kind === 0) {
      // Books, a few leaning, and a little bunny.
      let x = x0 + 4;
      while (x < x1 - 34) {
        const w = 7 + r() * 5,
          h = 30 + r() * 18;
        book(
          c,
          x,
          base,
          w,
          h,
          css(PAINT[Math.floor(r() * PAINT.length)].base),
          r() < 0.15 ? -0.1 : 0,
        );
        x += w + 0.8;
      }
      plush(c, "bunny", x1 - 14, base, 16, "#f6efe6", "#d8c8b8");
    } else if (kind === 1) {
      toyDrum(c, x0 + 36, base, 24, 26);
      brick(c, x0 + 80, base, 26, 11, PAINT[2], 2);
      brick(c, x0 + 84, base - 15, 26, 11, PAINT[1], 2);
      brick(c, x0 + 108, base, 13, 11, PAINT[0], 1);
    } else if (kind === 2) {
      plush(c, "bear", x0 + 40, base, 24, "#d6a777", "#a8774a");
      // A basket of balls.
      const bx = x0 + 100;
      for (let i = 0; i < 6; i++) {
        ellipse(
          c,
          bx - 14 + (i % 3) * 14,
          base - 22 - Math.floor(i / 3) * 6,
          7,
          7,
        );
        c.fillStyle = css(PAINT[i % PAINT.length].base);
        c.fill();
      }
      c.fillStyle = "#d9b27c";
      c.fillRect(bx - 24, base - 22, 48, 22);
      c.strokeStyle = "rgba(140,96,52,0.6)";
      c.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.moveTo(bx - 24, base - 18 + k * 5);
        c.lineTo(bx + 24, base - 18 + k * 5);
        c.stroke();
      }
    } else if (kind === 3) {
      // A stacking-rings toy and picture books lying flat.
      const sx = x0 + 34;
      for (let k = 0; k < 5; k++) {
        const rx = 16 - k * 2.4;
        ellipse(c, sx, base - 5 - k * 7, rx, 5);
        c.fillStyle = css(PAINT[k].base);
        c.fill();
        ellipse(c, sx - rx * 0.3, base - 7 - k * 7, rx * 0.4, 1.4);
        c.fillStyle = "rgba(255,255,255,0.45)";
        c.fill();
      }
      ellipse(c, sx, base - 42, 4, 4);
      c.fillStyle = "#e9c48f";
      c.fill();
      for (let k = 0; k < 4; k++) {
        c.fillStyle = css(PAINT[(k + 2) % PAINT.length].base);
        c.fillRect(x0 + 70 - k, base - 6 - k * 6, 56 + k * 2, 6);
        c.fillStyle = "rgba(255,248,230,0.8)";
        c.fillRect(x0 + 72 - k, base - 5 - k * 6, 50 + k * 2, 1.2);
      }
    } else {
      plush(c, "cat", x0 + 30, base, 20, "#c9c3d6", "#9c94ad");
      // A little wooden xylophone.
      for (let k = 0; k < 6; k++) {
        c.fillStyle = css(PAINT[k].base);
        c.fillRect(x0 + 62 + k * 10, base - 20 + k, 8, 18 - k * 1.6);
        c.fillStyle = "rgba(255,255,255,0.45)";
        c.fillRect(x0 + 62 + k * 10, base - 20 + k, 8, 1.2);
      }
      c.fillStyle = "#a8774a";
      c.fillRect(x0 + 58, base - 4, 68, 3);
    }
  }
  // Dividers and the top board.
  for (let x = 0; x <= W; x += bay) {
    const g = c.createLinearGradient(x - 7, 0, x + 7, 0);
    g.addColorStop(0, "#fffaf0");
    g.addColorStop(0.5, SHELF);
    g.addColorStop(1, SHELF_SHADE);
    c.fillStyle = g;
    c.fillRect(x - 7, top, 14, floorLine - top);
  }
  c.fillStyle = "#fbf6ec";
  c.fillRect(0, top - 4, W, 4);
  const tb = c.createLinearGradient(0, top, 0, top + rail);
  tb.addColorStop(0, SHELF);
  tb.addColorStop(1, SHELF_SHADE);
  c.fillStyle = tb;
  c.fillRect(0, top, W, rail);
  c.fillStyle = "rgba(255,255,255,0.8)";
  c.fillRect(0, top - 4, W, 1);
  c.fillStyle = "rgba(90,64,40,0.4)";
  c.fillRect(0, top + rail - 1, W, 1);
  // Toys on top of the shelf, against the wallpaper.
  const st = top - 2;
  plush(c, "bear", 150, st, 26, "#e7c08e", "#b88a58");
  plush(c, "bunny", 610, st, 20, "#f3c9cf", "#d49aa3");
  plush(c, "cat", 1390, st, 22, "#f2d9a8", "#c9a66d");
  brick(c, 300, st, 26, 11, PAINT[0], 2);
  brick(c, 326, st, 26, 11, PAINT[2], 2);
  brick(c, 312, st - 15, 26, 11, PAINT[1], 2);
  for (let k = 0; k < 3; k++) {
    c.fillStyle = css(PAINT[(k + 3) % PAINT.length].base);
    c.fillRect(1000 + k * 2, st - 6 - k * 6, 54 - k * 4, 6);
    c.fillStyle = "rgba(255,248,230,0.8)";
    c.fillRect(1002 + k * 2, st - 5 - k * 6, 50 - k * 4, 1.2);
  }
  ellipse(c, 1026, st - 26, 8, 8);
  const bg = c.createRadialGradient(1023, st - 29, 0, 1026, st - 26, 8);
  bg.addColorStop(0, "#ffe7a0");
  bg.addColorStop(1, "#d79a3a");
  c.fillStyle = bg;
  c.fill();
  toyDrum(c, 820, st, 14, 16);
  // A wooden rocket.
  c.fillStyle = "#fbf1dc";
  c.beginPath();
  c.moveTo(1210, st);
  c.lineTo(1210, st - 20);
  c.quadraticCurveTo(1216, st - 32, 1222, st - 20);
  c.lineTo(1222, st);
  c.closePath();
  c.fill();
  c.fillStyle = css(PAINT[0].base);
  poly(c, [
    [1205, st],
    [1210, st - 9],
    [1210, st],
  ]);
  c.fill();
  poly(c, [
    [1227, st],
    [1222, st - 9],
    [1222, st],
  ]);
  c.fill();
  ellipse(c, 1216, st - 17, 2.6, 2.6);
  c.fillStyle = css(PAINT[2].base);
  c.fill();
}

/** The playroom wall above the shelf: wallpaper, two curtained windows, a mobile, a kite and bunting. */
function beyond(c: Ctx) {
  const B = BEYOND_H;
  const r = rng(61);
  // World y -(STANDS + BEYOND) at local 0.
  wallpaper(c, 0, -STANDS_H - B, W, B, 0, STANDS_H + B);
  // Bunting along the top.
  c.strokeStyle = "rgba(150,110,80,0.7)";
  c.lineWidth = 1;
  for (let s = 0; s < 4; s++) {
    const a = s * 400,
      b = a + 400;
    c.beginPath();
    c.moveTo(a, 8);
    c.quadraticCurveTo((a + b) / 2, 30, b, 8);
    c.stroke();
    for (let k = 1; k < 12; k++) {
      const t = k / 12;
      const x = a + (b - a) * t,
        y = 8 + 4 * t * (1 - t) * 11;
      poly(c, [
        [x - 8, y],
        [x + 8, y],
        [x, y + 14],
      ]);
      c.fillStyle = css(PAINT[(k + s) % PAINT.length].base, 0.9);
      c.fill();
    }
  }
  for (const [x0, w] of WINDOWS) {
    const y0 = 44,
      y1 = B - 12;
    // Sky, clouds and a tree outside.
    const sky = c.createLinearGradient(0, y0, 0, y1);
    sky.addColorStop(0, "#9ccdee");
    sky.addColorStop(1, "#d6ecf4");
    c.fillStyle = sky;
    c.fillRect(x0, y0, w, y1 - y0);
    c.save();
    c.beginPath();
    c.rect(x0, y0, w, y1 - y0);
    c.clip();
    for (let i = 0; i < 4; i++) {
      const cx = x0 + 30 + r() * (w - 60),
        cy = y0 + 18 + r() * 40;
      for (let k = 0; k < 4; k++) {
        ellipse(c, cx + (k - 1.5) * 12, cy + (k % 2 ? -4 : 2), 12, 9);
        c.fillStyle = "rgba(255,255,255,0.85)";
        c.fill();
      }
    }
    for (let i = 0; i < 26; i++) {
      ellipse(
        c,
        x0 + w * 0.75 + (r() - 0.5) * 70,
        y1 - 34 + (r() - 0.5) * 36,
        12 + r() * 8,
        10 + r() * 6,
      );
      c.fillStyle = ["#7fb86a", "#94c97a", "#6aa45a"][i % 3];
      c.fill();
    }
    c.fillStyle = "#9bc58a";
    c.fillRect(x0, y1 - 14, w, 14);
    c.restore();
    glow(c, x0 + w * 0.3, y0 + 30, w * 0.4, 50, [255, 250, 220], 0.35);
    // Frame and glazing bars.
    c.strokeStyle = "#fffaf0";
    c.lineWidth = 8;
    c.strokeRect(x0, y0, w, y1 - y0);
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(x0 + w / 2, y0);
    c.lineTo(x0 + w / 2, y1);
    c.moveTo(x0, y0 + (y1 - y0) * 0.42);
    c.lineTo(x0 + w, y0 + (y1 - y0) * 0.42);
    c.stroke();
    c.strokeStyle = "rgba(150,120,90,0.4)";
    c.lineWidth = 1;
    c.strokeRect(x0 + 4, y0 + 4, w - 8, y1 - y0 - 8);
    // Sill, and a potted plant on it.
    c.fillStyle = "#fffaf0";
    c.fillRect(x0 - 14, y1, w + 28, 7);
    c.fillStyle = "rgba(120,90,60,0.35)";
    c.fillRect(x0 - 14, y1 + 7, w + 28, 3);
    const px = x0 + 40;
    for (let k = 0; k < 7; k++) {
      ellipse(
        c,
        px + (k - 3) * 3.5,
        y1 - 16 - (k % 2) * 4,
        4,
        6,
        (k - 3) * 0.3,
      );
      c.fillStyle = k % 2 ? "#6aa45a" : "#86bb6c";
      c.fill();
    }
    c.fillStyle = "#e8796b";
    c.fillRect(px - 8, y1 - 12, 16, 12);
    c.fillStyle = "#f5a093";
    c.fillRect(px - 9, y1 - 13, 18, 3);
    // Curtains gathered at the sides, on a rod.
    for (const side of [0, 1]) {
      const cx0 = side ? x0 + w - 18 : x0 - 34,
        cw = 52;
      c.save();
      c.beginPath();
      c.moveTo(cx0, y0 - 14);
      c.lineTo(cx0 + cw, y0 - 14);
      if (side) {
        c.quadraticCurveTo(
          cx0 + cw * 0.3,
          (y0 + y1) / 2,
          cx0 + cw * 0.55,
          y1 + 8,
        );
        c.lineTo(cx0 + cw, y1 + 8);
      } else {
        c.lineTo(cx0 + cw, y0 - 14);
        c.quadraticCurveTo(
          cx0 + cw * 0.7,
          (y0 + y1) / 2,
          cx0 + cw * 0.45,
          y1 + 8,
        );
        c.lineTo(cx0, y1 + 8);
      }
      c.closePath();
      const cg = c.createLinearGradient(cx0, 0, cx0 + cw, 0);
      cg.addColorStop(0, "#f8cfc6");
      cg.addColorStop(0.5, "#f4b9b0");
      cg.addColorStop(1, "#e59d93");
      c.fillStyle = cg;
      c.fill();
      c.clip();
      c.strokeStyle = "rgba(190,110,100,0.35)";
      c.lineWidth = 2;
      for (let k = 1; k < 4; k++) {
        c.beginPath();
        c.moveTo(cx0 + (k * cw) / 4, y0 - 14);
        c.lineTo(cx0 + (k * cw) / 4 + (side ? -6 : 6), y1 + 8);
        c.stroke();
      }
      for (let y = y0 - 8; y < y1 + 8; y += 12)
        for (
          let x = cx0 + (Math.round(y / 12) % 2 ? 4 : 10);
          x < cx0 + cw;
          x += 12
        ) {
          ellipse(c, x, y, 1.6, 1.6);
          c.fillStyle = "rgba(255,250,240,0.7)";
          c.fill();
        }
      c.restore();
      const ty = (y0 + y1) / 2 + 20;
      c.fillStyle = "#f2c255";
      c.fillRect(side ? x0 + w - 6 : x0 - 30, ty, 36, 4);
    }
    c.fillStyle = "#c8955a";
    c.fillRect(x0 - 44, y0 - 18, w + 88, 5);
    for (const x of [x0 - 46, x0 + w + 46]) {
      ellipse(c, x, y0 - 15.5, 5, 5);
      c.fill();
    }
  }
  glow(c, 400, 120, 320, 90, WARM, 0.12);
  glow(c, 1190, 120, 300, 90, WARM, 0.12);
  // A mobile of stars and moons, between the windows.
  const mx = 800;
  c.strokeStyle = "rgba(120,90,60,0.8)";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(mx, 0);
  c.lineTo(mx, 40);
  c.moveTo(mx - 70, 46);
  c.quadraticCurveTo(mx, 34, mx + 70, 46);
  c.stroke();
  for (const [dx, len, kind, k] of [
    [-66, 40, "star", 1],
    [-34, 64, "moon", 4],
    [0, 46, "circle", 2],
    [34, 70, "star", 0],
    [66, 38, "heart", 3],
  ] as const) {
    const y = 42 + Math.abs(dx) * 0.06;
    c.strokeStyle = "rgba(120,90,60,0.8)";
    c.beginPath();
    c.moveTo(mx + dx, y);
    c.lineTo(mx + dx, y + len);
    c.stroke();
    shapePath(c, kind, mx + dx + 2, y + len + 13, 11);
    c.fillStyle = "rgba(90,60,40,0.16)";
    c.fill();
    shapePath(c, kind, mx + dx, y + len + 10, 11);
    c.fillStyle = css(PAINT[k].base);
    c.fill();
    shapePath(c, kind, mx + dx - 2, y + len + 8, 4);
    c.fillStyle = "rgba(255,255,255,0.4)";
    c.fill();
  }
  // A kite pinned to the wall, its tail of bows.
  const kx = 1480,
    ky = 74;
  const kite: [number, number][] = [
    [kx, ky - 40],
    [kx + 30, ky],
    [kx, ky + 50],
    [kx - 30, ky],
  ];
  for (let q = 0; q < 4; q++) {
    poly(c, [[kx, ky], kite[q], kite[(q + 1) % 4]]);
    c.fillStyle = css(PAINT[[1, 2, 0, 3][q]].base);
    c.fill();
  }
  c.strokeStyle = "rgba(90,60,40,0.6)";
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(kx, ky - 40);
  c.lineTo(kx, ky + 50);
  c.moveTo(kx - 30, ky);
  c.lineTo(kx + 30, ky);
  c.moveTo(kx, ky + 50);
  c.bezierCurveTo(kx - 20, ky + 74, kx + 20, ky + 92, kx - 6, B - 16);
  c.stroke();
  for (let k = 0; k < 4; k++) {
    const t = (k + 1) / 5;
    const bx = kx + Math.sin(t * 5) * 9 - 2,
      by2 = ky + 50 + t * (B - 16 - ky - 50);
    c.fillStyle = css(PAINT[(k + 3) % PAINT.length].base);
    poly(c, [
      [bx - 6, by2 - 4],
      [bx, by2],
      [bx - 6, by2 + 4],
    ]);
    c.fill();
    poly(c, [
      [bx + 6, by2 - 4],
      [bx, by2],
      [bx + 6, by2 + 4],
    ]);
    c.fill();
  }
  // A child's crayon drawing pinned up: a sun, a house and a little family.
  const dx0 = 70,
    dy0 = 62;
  c.fillStyle = "rgba(90,60,40,0.18)";
  c.fillRect(dx0 + 3, dy0 + 4, 120, 90);
  c.fillStyle = "#fffdf6";
  c.fillRect(dx0, dy0, 120, 90);
  c.lineCap = "round";
  c.lineWidth = 2.4;
  c.strokeStyle = "#f2c255";
  ellipse(c, dx0 + 22, dy0 + 20, 10, 10);
  c.stroke();
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    c.beginPath();
    c.moveTo(dx0 + 22 + Math.cos(a) * 13, dy0 + 20 + Math.sin(a) * 13);
    c.lineTo(dx0 + 22 + Math.cos(a) * 18, dy0 + 20 + Math.sin(a) * 18);
    c.stroke();
  }
  c.strokeStyle = "#e8796b";
  c.strokeRect(dx0 + 56, dy0 + 42, 36, 30);
  c.beginPath();
  c.moveTo(dx0 + 52, dy0 + 44);
  c.lineTo(dx0 + 74, dy0 + 24);
  c.lineTo(dx0 + 96, dy0 + 44);
  c.stroke();
  c.strokeStyle = "#6fa9df";
  for (const fx of [dx0 + 24, dx0 + 38]) {
    ellipse(c, fx, dy0 + 54, 4, 4);
    c.stroke();
    c.beginPath();
    c.moveTo(fx, dy0 + 58);
    c.lineTo(fx, dy0 + 72);
    c.moveTo(fx - 6, dy0 + 63);
    c.lineTo(fx + 6, dy0 + 63);
    c.moveTo(fx, dy0 + 72);
    c.lineTo(fx - 4, dy0 + 80);
    c.moveTo(fx, dy0 + 72);
    c.lineTo(fx + 4, dy0 + 80);
    c.stroke();
  }
  c.strokeStyle = "#71c39a";
  c.beginPath();
  c.moveTo(dx0 + 6, dy0 + 84);
  for (let x = dx0 + 6; x < dx0 + 116; x += 6)
    c.lineTo(x + 3, dy0 + ((x - dx0) % 12 ? 80 : 86));
  c.stroke();
  c.lineCap = "butt";
  ellipse(c, dx0 + 60, dy0 + 2, 3, 3);
  c.fillStyle = "#e8796b";
  c.fill();
  // Ceiling shade and a gentle grade.
  const cs = c.createLinearGradient(0, 0, 0, 40);
  cs.addColorStop(0, "rgba(90,60,50,0.3)");
  cs.addColorStop(1, "rgba(90,60,50,0)");
  c.fillStyle = cs;
  c.fillRect(0, 0, W, 40);
}

function crayon(
  c: Ctx,
  x: number,
  y: number,
  len: number,
  a: number,
  p: Paint,
) {
  // Its shadow falls the same way whichever way it points.
  c.save();
  c.translate(x + 2.5, y + 3);
  c.rotate(a);
  c.fillStyle = "rgba(40,24,14,0.28)";
  c.fillRect(1, -2.5, len - 3, 5);
  c.restore();
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const g = c.createLinearGradient(0, -3, 0, 3);
  g.addColorStop(0, css(p.lit));
  g.addColorStop(0.5, css(p.base));
  g.addColorStop(1, css(p.dark));
  c.fillStyle = g;
  c.fillRect(0, -3, len - 8, 6);
  poly(c, [
    [len - 8, -3],
    [len, -0.6],
    [len, 0.6],
    [len - 8, 3],
  ]);
  c.fill();
  c.fillStyle = "rgba(255,248,232,0.85)";
  c.fillRect(len * 0.18, -3, len * 0.45, 6);
  c.fillStyle = css(p.dark, 0.7);
  c.fillRect(len * 0.22, -3, 1.2, 6);
  c.fillRect(len * 0.58, -3, 1.2, 6);
  c.restore();
}

function spinningTop(c: Ctx, x: number, y: number, s: number) {
  ellipse(c, x + s * 0.55, y + 0.5, s * 0.75, s * 0.24);
  c.fillStyle = "rgba(40,24,14,0.3)";
  c.fill();
  const cy = y - s * 0.75;
  c.fillStyle = "#8a5a32";
  poly(c, [
    [x - 2, cy + s * 0.3],
    [x + 2, cy + s * 0.3],
    [x, y],
  ]);
  c.fill();
  c.beginPath();
  c.ellipse(x, cy, s, s * 0.36, 0, 0, Math.PI);
  c.lineTo(x + s * 0.2, cy + s * 0.55);
  c.lineTo(x - s * 0.2, cy + s * 0.55);
  c.closePath();
  const g = c.createLinearGradient(x - s, 0, x + s, 0);
  g.addColorStop(0, "#f8cfc6");
  g.addColorStop(0.4, "#e8796b");
  g.addColorStop(1, "#9a4a40");
  c.fillStyle = g;
  c.fill();
  ellipse(c, x, cy, s, s * 0.36);
  c.fillStyle = "#fbe6bf";
  c.fill();
  for (let k = 0; k < 3; k++) {
    c.strokeStyle = css(PAINT[[2, 1, 3][k]].base);
    c.lineWidth = 2;
    ellipse(c, x, cy, s * (0.85 - k * 0.22), s * 0.36 * (0.85 - k * 0.22));
    c.stroke();
  }
  drum(
    c,
    x,
    cy - s * 0.55,
    cy,
    s * 0.12,
    s * 0.05,
    ["#e9c48f", "#a8774a"],
    "#f6dfb6",
  );
}

function marble(c: Ctx, x: number, y: number, rad: number, col: RGB) {
  ellipse(c, x + rad * 0.5, y + rad * 0.55, rad * 1.1, rad * 0.5);
  c.fillStyle = "rgba(40,24,14,0.3)";
  c.fill();
  ellipse(c, x, y, rad, rad);
  const g = c.createRadialGradient(x - rad * 0.3, y - rad * 0.4, 0, x, y, rad);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.35, css(col, 0.85));
  g.addColorStop(1, css(mix(col, [20, 30, 60], 0.45), 0.95));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(255,255,255,0.6)";
  c.lineWidth = rad * 0.18;
  c.beginPath();
  c.arc(x, y, rad * 0.55, 0.3, 2.2);
  c.stroke();
}

/** In front: the rug's fringe over the floorboards, crayons, a spinning top and marbles. */
function apron(c: Ctx) {
  const A = APRON_H;
  const r = rng(33);
  boards(c, 0, H, W, A, 0, -H, 2);
  const sh = c.createLinearGradient(0, 0, 0, 16);
  sh.addColorStop(0, "rgba(40,24,12,0.4)");
  sh.addColorStop(1, "rgba(40,24,12,0)");
  c.fillStyle = sh;
  c.fillRect(RUG.x, 0, RUG.w, 16);
  // The binding's edge, then the fringe: cotton tassels.
  c.fillStyle = "#8aa2bd";
  c.fillRect(RUG.x, 0, RUG.w, 3);
  for (let x = RUG.x + 6; x < RUG.x + RUG.w - 4; x += 7) {
    const len = 11 + r() * 4,
      sway = (r() - 0.5) * 3;
    c.strokeStyle = "rgba(60,40,20,0.25)";
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(x + 1, 3);
    c.quadraticCurveTo(x + 1 + sway, len * 0.6, x + 1.5 + sway * 1.4, len + 2);
    c.stroke();
    c.strokeStyle = r() < 0.5 ? "#f6eedf" : "#ebdfc8";
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(x, 2);
    c.quadraticCurveTo(x + sway, len * 0.6, x + sway * 1.4, len);
    c.stroke();
  }
  for (let x = RUG.x + 4; x < RUG.x + RUG.w; x += 14) {
    ellipse(c, x, 3, 2.4, 1.6);
    c.fillStyle = "#e9dfca";
    c.fill();
  }
  crayon(c, 230, 52, 46, -0.25, PAINT[0]);
  crayon(c, 262, 66, 44, 0.12, PAINT[2]);
  crayon(c, 1190, 58, 46, 2.9, PAINT[1]);
  crayon(c, 1236, 44, 40, -2.7, PAINT[3]);
  spinningTop(c, 1390, 70, 18);
  marble(c, 600, 62, 5, hex("#6fa9df"));
  marble(c, 616, 72, 4.2, hex("#e8796b"));
  marble(c, 980, 56, 4.6, hex("#71c39a"));
  roomGrade(c, 0, H, W, A, 0, -H);
}

/** A toy car: a wooden body, a cabin with windows, two wheels showing. */
function toyCar(c: Ctx, x: number, y: number, s: number, p: Paint) {
  ellipse(c, x + s * 0.3, y + 1, s * 1.2, s * 0.3);
  c.fillStyle = "rgba(30,18,10,0.35)";
  c.fill();
  c.beginPath();
  c.roundRect(x - s * 0.55, y - s * 1.2, s * 1.1, s * 0.55, s * 0.2);
  c.fillStyle = css(p.lit);
  c.fill();
  c.fillStyle = "#e6f2fa";
  c.fillRect(x - s * 0.42, y - s * 1.08, s * 0.38, s * 0.3);
  c.fillRect(x + s * 0.06, y - s * 1.08, s * 0.38, s * 0.3);
  c.beginPath();
  c.roundRect(x - s, y - s * 0.75, s * 2, s * 0.55, s * 0.18);
  c.fillStyle = css(p.base);
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.45)";
  c.fillRect(x - s * 0.9, y - s * 0.72, s * 1.8, 1.5);
  for (const d of [-0.6, 0.6]) wheel(c, x + d * s, y - s * 0.2, s * 0.24);
}

/** Floorboards all round, the wall and its skirting either side, toys scattered, darker far away. */
function surround(c: Ctx) {
  const SR = { x: -800, y: -288, w: 3200, h: 288 + 900 + 96 + 800 };
  const ox = -SR.x,
    oy = -SR.y;
  const r = rng(17);
  // The wall beside the stands and beyond, and the floorboards.
  wallpaper(c, SR.x, SR.y, SR.w, -SR.y, ox, oy);
  boards(c, SR.x, WALL_FOOT, SR.w, SR.h + SR.y - WALL_FOOT, ox, oy, 6);
  skirting(c, SR.x, SR.x + SR.w, ox, oy);
  wallShade(c, SR.x, SR.x + SR.w, ox, oy);
  // The shelf's ends shade the wallpaper beside them.
  for (const [x, d] of [
    [0, -26],
    [W, 26],
  ] as const) {
    const g = c.createLinearGradient(x + ox, 0, x + ox + d, 0);
    g.addColorStop(0, "rgba(90,60,40,0.22)");
    g.addColorStop(1, "rgba(90,60,40,0)");
    c.fillStyle = g;
    c.fillRect(
      Math.min(x + ox, x + ox + d),
      oy - STANDS_H + 30,
      Math.abs(d),
      STANDS_H - 30,
    );
  }
  // A big plush bear against the wall on the left, a stack of picture books on the right.
  plush(c, "bear", -170 + ox, 56 + oy, 70, "#d6a777", "#a8774a");
  for (let k = 0; k < 5; k++) {
    const p = PAINT[(k * 2) % PAINT.length];
    const bx = 1720 - k * 2 + ox,
      byy = 56 - 10 - k * 10 + oy,
      bw = 90 - k * 4;
    c.fillStyle = css(p.base);
    c.fillRect(bx, byy, bw, 10);
    c.fillStyle = "rgba(255,248,230,0.8)";
    c.fillRect(bx + 2, byy + 2, bw - 6, 1.6);
    c.fillStyle = css(p.dark, 0.6);
    c.fillRect(bx, byy + 9, bw, 1);
  }
  // Scattered toys on the boards near the court.
  const spots: [number, number, number][] = [
    [-140, 330, 0],
    [-90, 610, 1],
    [-230, 820, 2],
    [-60, 1060, 3],
    [1700, 300, 4],
    [1660, 560, 0],
    [1760, 860, 1],
    [1690, 1080, 2],
    [300, 1110, 4],
    [760, 1150, 3],
    [1180, 1090, 0],
    [-300, 170, 2],
    [1880, 190, 3],
  ];
  for (const [x, y, k] of spots) {
    const X = x + ox,
      Y = y + oy;
    if (k === 0) {
      ellipse(c, X + 12, Y + 2, 34, 9);
      c.fillStyle = "rgba(30,18,10,0.25)";
      c.fill();
      brick(c, X - 14, Y, 28, 12, PAINT[Math.floor(r() * PAINT.length)], 2);
      brick(c, X - 6, Y - 17, 28, 12, PAINT[Math.floor(r() * PAINT.length)], 2);
      brick(c, X + 18, Y + 6, 14, 12, PAINT[Math.floor(r() * PAINT.length)], 1);
    } else if (k === 1) {
      // A ball in pastel segments.
      const R = 18;
      ellipse(c, X + 10, Y + 2, 22, 7);
      c.fillStyle = "rgba(30,18,10,0.3)";
      c.fill();
      for (let s = 0; s < 6; s++) {
        c.beginPath();
        c.moveTo(X, Y - R);
        c.arc(X, Y - R, R, (s / 6) * Math.PI * 2, ((s + 1) / 6) * Math.PI * 2);
        c.closePath();
        c.fillStyle = css(PAINT[s].base);
        c.fill();
      }
      ellipse(c, X, Y - R, R * 0.25, R * 0.25);
      c.fillStyle = "#fff5df";
      c.fill();
      const sh = c.createRadialGradient(X - 6, Y - R - 6, 2, X, Y - R, R);
      sh.addColorStop(0, "rgba(255,255,255,0.45)");
      sh.addColorStop(0.6, "rgba(255,255,255,0)");
      sh.addColorStop(1, "rgba(40,20,30,0.3)");
      ellipse(c, X, Y - R, R, R);
      c.fillStyle = sh;
      c.fill();
    } else if (k === 2)
      toyCar(c, X, Y, 22, PAINT[Math.floor(r() * PAINT.length)]);
    else if (k === 3) {
      for (let i = 0; i < 6; i++)
        marble(
          c,
          X + (r() - 0.5) * 50,
          Y + (r() - 0.5) * 24,
          5 + r() * 2,
          PAINT[i % PAINT.length].base,
        );
    } else {
      crayon(c, X, Y, 46, r() * 6.28, PAINT[Math.floor(r() * PAINT.length)]);
      crayon(
        c,
        X + 14,
        Y + 12,
        42,
        r() * 6.28,
        PAINT[Math.floor(r() * PAINT.length)],
      );
    }
  }
  roomGrade(c, SR.x, 0, SR.w, SR.h + SR.y, ox, oy);
  // Darker away from the court.
  const far = (x: number, y: number) =>
    Math.hypot(Math.max(0, -x, x - W), Math.max(0, y - (H + APRON_H)));
  texture(c, 0, 0, SR.w, SR.h, 8, (lx, ly) => {
    const d = far(lx + SR.x, ly + SR.y);
    return [26, 15, 10, Math.round(clamp01((d - 180) / 520) * 0.85 * 255)];
  });
}

export const TOY_BOX: CourtArt = {
  floor,
  block,
  stands,
  apron,
  beyond,
  surround,
};
export const TOY_PIECE = { pieceOf, heightOf };
