/**
 * Inkwell Gardens from across the water at night (chapter 2, panel 16): a
 * low dark shore of round trees, clipped hedges and one roof, a string of
 * paper lanterns along it. The lanterns' light is not here: a panel lays
 * `lanternGlow` over each and puts them out one by one.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { bloom, css, fbm, hash01, ink, pen, type Ctx } from "./brush";
import { SHALLOWS } from "./shallows-palette";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/**
 * Where the lanterns hang, left to right: [across the frame, up from the
 * horizon in px, size]. The panel's data places a glow at each
 * (chapters/chapter-2-*.ts), and chapter 3 opens on the same shore.
 */
export const LANTERNS: readonly (readonly [number, number, number])[] = [
  [0.352, 26, 0.86],
  [0.388, 38, 1],
  [0.423, 30, 0.92],
  [0.466, 52, 1.12],
  [0.503, 40, 0.96],
  [0.547, 58, 1.16],
  [0.586, 36, 0.9],
  [0.628, 28, 0.82],
];

/** A tree that holds the string up at one end: [across, wide, tall, kind]. */
type Tree = readonly [number, number, number, "round" | "tall" | "spread"];
const TREES: readonly Tree[] = [
  [0.334, 74, 52, "round"],
  [0.37, 46, 92, "tall"],
  [0.4055, 82, 74, "round"],
  [0.525, 76, 98, "round"],
  [0.5665, 92, 82, "spread"],
  [0.607, 44, 78, "tall"],
  [0.648, 78, 50, "round"],
];
/** Trees with nothing hung on them, off either end. */
const OUTLIERS: readonly Tree[] = [
  [0.306, 58, 28, "spread"],
  [0.683, 64, 30, "round"],
];
/** Clipped hedges, low between the trunks: [across, wide, tall]. */
const HEDGES: readonly (readonly [number, number, number])[] = [
  [0.353, 78, 15],
  [0.388, 66, 21],
  [0.424, 70, 17],
  [0.506, 88, 22],
  [0.546, 74, 26],
  [0.587, 84, 18],
  [0.628, 70, 14],
];
/** The pavilion, its eaves holding the string on both sides. */
const PAVILION = { x: LANTERNS[3][0] * W, eave: HY - 80, half: 70 } as const;

/** Leaves along an outline's top: many small rounds, no two alike. */
function leafy(
  c: Ctx,
  n: number,
  size: number,
  seed: number,
  at: (t: number) => readonly [number, number],
) {
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(i / n);
    c.beginPath();
    c.arc(
      x + (hash01(i, seed) - 0.5) * size,
      y + (hash01(i, seed + 1) - 0.4) * size * 0.8,
      size * (0.5 + hash01(i, seed + 2) * 0.55),
      0,
      Math.PI * 2,
    );
    c.fill();
  }
}

function hedge(c: Ctx, [k, w, h]: (typeof HEDGES)[number], seed: number) {
  const x = k * W,
    y = HY - 5;
  c.fillRect(x - w / 2, y - h + 2, w, h + 4);
  leafy(c, Math.round(w / 4), 4.4, seed, (t) => [x + (t - 0.5) * w, y - h + 2]);
  for (const side of [-1, 1])
    leafy(c, 4, 4, seed + 5 + side, (t) => [x + (side * w) / 2, y - h * t]);
}

function tree(c: Ctx, [k, w, h, kind]: Tree, seed: number) {
  const x = k * W,
    y = HY - 4;
  // Its trunk, a little bent, forking up into the leaves.
  const bend = (hash01(seed, 7) - 0.5) * 9;
  for (const fork of [-1, 1]) {
    c.beginPath();
    c.moveTo(x, y + 4);
    c.quadraticCurveTo(
      x + bend,
      y - h * 0.3,
      x + fork * w * 0.16,
      y - h * 0.62,
    );
    c.lineWidth = pen(6.4);
    c.strokeStyle = css(SHALLOWS.hedge);
    c.stroke();
  }
  const [cy, rx, ry] = {
    round: [0.66, 0.4, 0.3],
    tall: [0.55, 0.36, 0.43],
    spread: [0.76, 0.46, 0.17],
  }[kind];
  c.beginPath();
  c.ellipse(x, y - h * cy, w * rx, h * ry, 0, 0, Math.PI * 2);
  c.fill();
  leafy(c, 26, Math.min(w, h) * 0.13, seed, (t) => {
    const a = t * Math.PI * 2;
    const r = 0.9 + 0.22 * fbm(t * 5, seed, 532, 2);
    return [
      x + Math.cos(a) * w * rx * r,
      y - h * cy + Math.sin(a) * h * ry * r,
    ];
  });
}

/** Its roof on four posts, its eaves turned up, one lantern in the middle. */
function pavilion(c: Ctx) {
  const { x, eave: y, half } = PAVILION;
  c.beginPath();
  c.moveTo(x - half - 6, y - 7);
  c.quadraticCurveTo(x - half * 0.52, y - 4, x, y - 44);
  c.quadraticCurveTo(x + half * 0.52, y - 4, x + half + 6, y - 7);
  c.quadraticCurveTo(x + half * 0.6, y + 7, x, y + 7);
  c.quadraticCurveTo(x - half * 0.6, y + 7, x - half - 6, y - 7);
  c.fill();
  c.fillRect(x - 3, y - 54, 6, 14);
  for (const dx of [-48, -30, 30, 48]) c.fillRect(x + dx - 2.5, y, 5, HY - y);
  c.fillRect(x - 58, HY - 12, 116, 12);
  // Its rail, with the way in left open.
  for (const side of [-1, 1]) c.fillRect(x + side * 39 - 11, HY - 26, 22, 4);
}

/** What the string is tied to, left to right: [x, height above the shore]. */
const HOLDS: readonly (readonly [number, number])[] = [
  ...TREES.slice(0, 3).map(holdOf),
  [PAVILION.x - PAVILION.half, HY - PAVILION.eave + 5],
  [PAVILION.x + PAVILION.half, HY - PAVILION.eave + 5],
  ...TREES.slice(3).map(holdOf),
];
function holdOf([k, , h]: Tree): readonly [number, number] {
  return [k * W, h * 0.66 + 4];
}

/** Each lantern's string, from hold to hold, down through its top. */
function strings(c: Ctx) {
  for (const [k, up, s] of LANTERNS) {
    const x = k * W,
      y = HY - up - 9 * s;
    const next = HOLDS.findIndex(([hx]) => hx > x);
    const [x0, u0] = HOLDS[next - 1],
      [x1, u1] = HOLDS[next];
    c.beginPath();
    if (x === PAVILION.x) {
      // Under the roof it hangs from the beam.
      c.moveTo(x, PAVILION.eave);
      c.lineTo(x, y);
    } else {
      const t = (x - x0) / (x1 - x0);
      const y0 = HY - u0,
        y1 = HY - u1;
      const cy = (y - (1 - t) ** 2 * y0 - t ** 2 * y1) / (2 * t * (1 - t));
      c.moveTo(x0, y0);
      c.quadraticCurveTo((x0 + x1) / 2, cy, x1, y1);
    }
    c.lineWidth = pen(1.8);
    c.strokeStyle = css(SHALLOWS.nightShade, 0.9);
    c.stroke();
  }
}

export function gardenShore(c: Ctx) {
  // The strings first: they come out of the crowns that hold them.
  strings(c);
  c.fillStyle = css(SHALLOWS.hedge);
  // The bank.
  c.beginPath();
  c.moveTo(W * 0.29, HY + 5);
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    c.lineTo(
      W * (0.29 + t * 0.41),
      HY +
        3 -
        Math.sin(t * Math.PI) ** 0.5 * (10 + fbm(t * 8, 0.3, 531, 2) * 9),
    );
  }
  c.lineTo(W * 0.7, HY + 5);
  c.closePath();
  c.fill();
  pavilion(c);
  HEDGES.forEach((h, i) => hedge(c, h, 540 + i * 9));
  [...OUTLIERS, ...TREES].forEach((t, i) => tree(c, t, 610 + i * 5));
  // Each lantern, unlit.
  for (const [k, up, s] of LANTERNS) {
    c.beginPath();
    c.ellipse(k * W, HY - up, 7.5 * s, 9.5 * s, 0, 0, Math.PI * 2);
    c.fillStyle = css(SHALLOWS.nightShade);
    c.fill();
    ink(c, 1.4, 0.8);
  }
}

export const LANTERN_SIZE = { w: 130, h: 190 } as const;
/** Where in its picture the lantern itself hangs, from the top. */
export const LANTERN_HEART = 65;

/** One lantern lit: paper, its warmth, and its light on the water below. */
export function lanternGlow(c: Ctx) {
  const x = LANTERN_SIZE.w / 2;
  bloom(c, x, LANTERN_HEART, 62, 62, SHALLOWS.lampLight, 0.5);
  bloom(c, x, LANTERN_HEART, 26, 28, SHALLOWS.lampLight, 0.85);
  c.beginPath();
  c.ellipse(x, LANTERN_HEART, 8, 10, 0, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.duskSun);
  c.fill();
  // Broken up on the black water, longer and fainter as it nears.
  for (let i = 0; i < 9; i++) {
    const y = 112 + i * 8;
    c.beginPath();
    c.ellipse(
      x + (hash01(i, 541) - 0.5) * 7,
      y,
      4 + hash01(i, 542) * 7,
      1.6,
      0,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(SHALLOWS.lampLight, 0.7 * (1 - i / 10));
    c.fill();
  }
}
