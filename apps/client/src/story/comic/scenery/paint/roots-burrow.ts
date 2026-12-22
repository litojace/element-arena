/**
 * The end of Pangrove's tunnel (the finale, docs/story/finale.md section 2):
 * a low round room dug in the earth, its roof an arch of clods and stones,
 * the heap of fresh earth under the hole they came down by, and the moss
 * where two old Echoes sit. Its floor and its back wall are the hall's
 * (roots-hall.ts), and so is its light.
 */
import { FRAME } from "../vale-frame";
import { HALL } from "../roots-frame";
import { ROOTS } from "./roots-palette";
import { lit } from "./roots-light";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";

const { w: W, h: H } = FRAME;

/** Where the roof's near edge hangs: an arch, low at the sides. */
export const roofEdge = (x: number) => {
  const across = Math.abs(x - W * 0.52) / (W / 2);
  return (
    H * (0.2 + 0.3 * Math.min(1, across) ** 2.6) +
    (fbm(x / 60, 3, 91, 3) - 0.5) * 34
  );
};

/** The roof: earth over our heads, darker the nearer it comes. */
export function vault(c: Ctx) {
  const edge = () => {
    c.beginPath();
    c.moveTo(0, 0);
    for (let x = 0; x <= W; x += 10) c.lineTo(x, roofEdge(x));
    c.lineTo(W, 0);
    c.closePath();
  };
  edge();
  grain(c, { x: 0, y: 0, w: W, h: H * 0.56 }, 2, (x, y) => {
    const up = clamp01((roofEdge(x) - y) / 190);
    const beds = fbm(x / 300, y / 46 + fbm(x / 170, y / 90, 93, 3) * 2, 95, 4);
    const clods = fbm(x / 30, y / 24, 97, 4) - 0.5;
    const k = (beds - 0.5) * 1.3 + clods * 1.1 - up * 0.55 + 0.05;
    const col = lit(
      ROOTS.earth,
      ROOTS.earthLit,
      ROOTS.earthDeep,
      Math.max(-1, Math.min(1, k)),
      x,
      y,
    );
    return mix(col, ROOTS.earthDeep, up * 0.62);
  });
  edge();
  ink(c, 2.4, 0.7);
  // The dark it hangs in front of.
  c.save();
  c.beginPath();
  c.moveTo(0, H);
  for (let x = 0; x <= W; x += 10) c.lineTo(x, roofEdge(x) + 1);
  c.lineTo(W, H);
  c.clip();
  for (let x = -60; x <= W + 60; x += 90)
    bloom(c, x, roofEdge(x) - 6, 150, 74, ROOTS.earthDeep, 0.5);
  c.restore();
}

/** Loose earth they brought down with them: a heap, its foot at (x, y). */
export function freshHeap(c: Ctx, x: number, y: number, w: number, h: number) {
  const top = (px: number) => {
    const a = (px - x) / (w / 2);
    return (
      y -
      h * Math.max(0, (1 - Math.abs(a)) ** 0.8 * (1 + 0.25 * Math.abs(a))) +
      (fbm(px / 26, 7, 101, 3) - 0.5) * 20 * Math.max(0, 1 - Math.abs(a))
    );
  };
  const shape = () => {
    c.beginPath();
    c.moveTo(x - w / 2, y);
    for (let px = x - w / 2; px <= x + w / 2; px += 8) c.lineTo(px, top(px));
    c.quadraticCurveTo(x, y + h * 0.22, x - w / 2, y);
    c.closePath();
  };
  shape();
  const side = Math.sign(HALL.light.x - x) || 1;
  grain(c, { x: x - w / 2, y: y - h * 1.3, w, h: h * 1.6 }, 2, (px, py) => {
    const turn = ((px - x) / w) * 2.6 * side + ((y - py) / h - 0.35) * 0.5;
    // It slid down in tongues.
    const slid = fbm((px - x) / 30 / (1.2 - (y - py) / h), 5, 105, 3) - 0.5;
    const clods = fbm(px / 20, py / 16, 103, 4) - 0.5 + slid * 0.9;
    return lit(
      ROOTS.earth,
      ROOTS.earthLit,
      ROOTS.earthDeep,
      Math.max(-1, Math.min(1, turn * 0.8 + clods * 1.1 + 0.12)),
      px,
      py,
    );
  });
  shape();
  ink(c, 2.2, 0.6);
  // Clods that rolled off it.
  const r = rng(107);
  for (let i = 0; i < 26; i++) {
    const a = (r() - 0.5) * 2.5;
    const px = x + (a * w) / 2,
      s = 5 + r() * 13;
    const py =
      Math.abs(a) < 0.92
        ? top(px) + r() * h * 0.5 * (1 - Math.abs(a))
        : y + r() * 26;
    clod(c, px, py, s, r() * 9);
  }
}

function clod(c: Ctx, x: number, y: number, s: number, seed: number) {
  const pts = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2,
      d = s * (0.8 + fbm(i * 1.7, seed, 109, 2) * 0.4);
    return [x + Math.cos(a) * d * 1.15, y + Math.sin(a) * d * 0.8] as const;
  });
  trace(c, pts);
  c.fillStyle = css(
    lit(ROOTS.earth, ROOTS.earthLit, ROOTS.earthDeep, 0.35, x, y),
  );
  c.fill();
  ink(c, 1.7, 0.6);
}

/** A bed of moss at (x, y): thick, soft, with a hollow at each of `seats`. */
export function mossBed(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seats: readonly number[],
) {
  const r = rng(113);
  const sunk = (px: number, py: number) =>
    Math.max(
      0,
      ...seats.map(
        (s) => 1 - Math.hypot((px - s) / (w * 0.15), (py - y) / (h * 0.55)),
      ),
    );
  const tufts = Array.from({ length: 1700 }, () => {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r());
    return {
      x: x + Math.cos(a) * d * (w / 2) * (0.9 + r() * 0.16),
      y: y + Math.sin(a) * d * (h / 2),
      s: 6 + r() * 9,
      k: r(),
    };
  }).sort((p, q) => p.y - q.y);
  bloom(c, x, y + h * 0.1, w * 0.56, h * 0.72, ROOTS.earthDeep, 0.6);
  // One line round it all: every tuft a little wider, under them.
  c.fillStyle = css([52, 44, 30], 0.75);
  for (const t of tufts) cushion(c, t.x, t.y, t.s + 1.6);
  for (const t of tufts) {
    const low = sunk(t.x, t.y);
    const back = clamp01((y - t.y) / (h / 2));
    const k = (t.k - 0.5) * 1.2 + back * 0.25 - low * 0.9;
    c.fillStyle = css(moss(k, t.x, t.y));
    cushion(c, t.x, t.y, t.s);
    c.fillStyle = css(moss(k + 0.55, t.x, t.y), 0.75);
    cushion(c, t.x - t.s * 0.1, t.y - t.s * 0.24, t.s * 0.55);
  }
}
const moss = (k: number, x: number, y: number): RGB =>
  lit(
    mix(ROOTS.moss, ROOTS.bark, 0.28),
    mix(ROOTS.mossLit, ROOTS.barkLit, 0.25),
    mix(ROOTS.moss, ROOTS.earthDeep, 0.75),
    Math.max(-1, Math.min(1, k)),
    x,
    y,
  );
function cushion(c: Ctx, x: number, y: number, s: number) {
  c.beginPath();
  c.ellipse(x, y - s * 0.3, s, s * 0.62, 0, 0, Math.PI * 2);
  c.fill();
}

/** A lump of amber as big as a head, its own light in it. */
export function amberGlow(c: Ctx, x: number, y: number, s: number) {
  bloom(c, x, y, s * 2.6, s * 2, ROOTS.amber, 0.3);
}
