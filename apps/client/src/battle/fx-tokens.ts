// Phaser types only: this module draws on a Graphics it is handed.
import type Phaser from "phaser";

/**
 * Small themed pieces the
 * effects engine can throw as particles (`kind: "token"`), so a Legendary
 * collection's cast and hits show its own shape in a fight: a doubloon, a
 * petal, a star, a ribbon... Drawn as Graphics geometry every frame (no
 * texture, no glow sprite: nothing is made in a fight, and no glow cover),
 * a few calls each, on the engine's normal-blend layer, with a thin ink
 * edge so a light piece still reads on a light court.
 *
 * `r` is the piece's half size in world pixels; `turn` its spin so far
 * (radians), which also flips flat pieces (a coin shows its edge, paper
 * its back) as they tumble.
 */
export type TokenShape =
  | "coin"
  | "petal"
  | "blossom"
  | "star"
  | "ribbon"
  | "paper"
  | "picado"
  | "glint"
  | "hex";

type G = Phaser.GameObjects.Graphics;
const INK = 0x2a1a0e;
const TAU = Math.PI * 2;

type Pt = { x: number; y: number };
/**
 * Each shape's points on screen, written into one buffer per shape that
 * every frame reuses: a token allocates nothing while it flies (Graphics
 * copies the points into its own commands at once, so the buffer is free
 * again by the next call).
 */
const buffers = new Map<[number, number][], Pt[]>();
/** Points of a shape in its own frame (unit size), turned and scaled. */
function place(
  pts: [number, number][],
  x: number,
  y: number,
  r: number,
  turn: number,
  flip = 1,
): Pt[] {
  let out = buffers.get(pts);
  if (!out) buffers.set(pts, (out = pts.map(() => ({ x: 0, y: 0 }))));
  const c = Math.cos(turn),
    s = Math.sin(turn);
  for (let i = 0; i < pts.length; i++) {
    const u = pts[i][0] * flip,
      v = pts[i][1];
    out[i].x = x + (u * c - v * s) * r;
    out[i].y = y + (u * s + v * c) * r;
  }
  return out;
}
/**
 * How a flat piece's edge is drawn: its colour, strength and width (a share
 * of the piece's half size). A pale piece (a sakura petal, white paper)
 * vanished on a light court (the wooden duel court, Frostbite Lake) with a
 * faint ink edge, so the flat pieces take a firm one, the petal a dark
 * rose edge with a lighter core, and the ribbon a slim edge with a light
 * core (a heavy edge on so thin a strip read as a dark squiggle).
 */
const EDGE: Partial<
  Record<TokenShape, { color: number; alpha: number; width: number }>
> = {
  petal: { color: 0x9e2f52, alpha: 0.95, width: 0.3 },
  ribbon: { color: INK, alpha: 0.85, width: 0.18 },
  paper: { color: INK, alpha: 0.9, width: 0.28 },
  picado: { color: INK, alpha: 0.9, width: 0.28 },
};
const BASE_EDGE = { color: INK, alpha: 0.65, width: 0.22 };
/** A filled shape with its edge. */
function fill(
  g: G,
  shape: TokenShape,
  pts: Pt[],
  color: number,
  alpha: number,
  r: number,
) {
  const e = EDGE[shape] ?? BASE_EDGE;
  g.fillStyle(color, alpha).fillPoints(pts, true);
  g.lineStyle(
    Math.max(0.8, r * e.width),
    e.color,
    e.alpha * alpha,
  ).strokePoints(pts, true);
}
const starPts = (n: number, inner: number): [number, number][] =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const rr = i % 2 ? inner : 1;
    return [Math.cos(a) * rr, Math.sin(a) * rr];
  });
const STAR = starPts(5, 0.45);
const GLINT = starPts(4, 0.28);
const BLOSSOM = Array.from({ length: 20 }, (_, i): [number, number] => {
  // Five round petals: the radius swells in each petal's middle.
  const a = (i / 20) * TAU - Math.PI / 2;
  const rr = 0.62 + 0.38 * Math.abs(Math.cos((i / 20) * Math.PI * 5));
  return [Math.cos(a) * rr, Math.sin(a) * rr];
});
/** A sakura petal: a teardrop with a notch at its tip. */
const PETAL: [number, number][] = [
  [0, 1],
  [-0.55, 0.45],
  [-0.6, -0.2],
  [-0.3, -0.85],
  [0, -0.6],
  [0.3, -0.85],
  [0.6, -0.2],
  [0.55, 0.45],
];
const HEX = Array.from({ length: 6 }, (_, i): [number, number] => [
  Math.cos((i / 6) * TAU),
  Math.sin((i / 6) * TAU),
]);
/**
 * An obang ribbon: a long strip with one and a half waves along it (its
 * centre line below, for the lighter core), about 2.6 by 0.6 units.
 */
const RIBBON_WAVE = (u: number) => 0.28 * Math.sin(u * Math.PI * 1.5);
const RIBBON_CORE: [number, number][] = Array.from({ length: 9 }, (_, i) => {
  const u = i / 8;
  return [-1.3 + 2.6 * u, RIBBON_WAVE(u)];
});
const RIBBON: [number, number][] = [
  ...RIBBON_CORE.map(([x, y]): [number, number] => [x, y - 0.3]),
  ...RIBBON_CORE.map(([x, y]): [number, number] => [x, y + 0.3]).reverse(),
];
const PAPER: [number, number][] = [
  [-0.8, -0.55],
  [0.8, -0.55],
  [0.8, 0.55],
  [-0.8, 0.55],
];
/** Papel picado: a little flag with a zigzag hem. */
const PICADO: [number, number][] = [
  [-0.8, -0.8],
  [0.8, -0.8],
  [0.8, 0.5],
  [0.53, 0.8],
  [0.27, 0.5],
  [0, 0.8],
  [-0.27, 0.5],
  [-0.53, 0.8],
  [-0.8, 0.5],
];

/** Draw one piece at (x, y). About 2–4 Graphics calls. */
export function drawToken(
  g: G,
  shape: TokenShape,
  x: number,
  y: number,
  r: number,
  turn: number,
  color: number,
  alpha: number,
) {
  // Flat pieces tumble: their width follows the cosine of the turn.
  const flip = Math.max(0.25, Math.abs(Math.cos(turn * 1.3)));
  const edge = Math.max(0.8, r * 0.22);
  switch (shape) {
    case "coin": {
      const w = r * flip;
      g.fillStyle(INK, 0.7 * alpha).fillEllipse(
        x,
        y,
        w * 2 + edge * 2,
        r * 2 + edge * 2,
      );
      g.fillStyle(color, alpha).fillEllipse(x, y, w * 2, r * 2);
      g.fillStyle(0xfff3c4, 0.9 * alpha).fillEllipse(
        x - w * 0.25,
        y - r * 0.3,
        w * 0.7,
        r * 0.6,
      );
      return;
    }
    case "petal":
      fill(g, "petal", place(PETAL, x, y, r, turn, flip), color, alpha, r);
      // A lighter core, so the petal reads as lit, not as a dark speck.
      g.fillStyle(0xfff3f6, 0.85 * alpha).fillEllipse(
        x,
        y,
        r * 0.7 * flip,
        r * 0.55,
      );
      return;
    case "blossom":
      fill(g, "blossom", place(BLOSSOM, x, y, r, turn), color, alpha, r);
      g.fillStyle(0xffe08a, alpha).fillCircle(x, y, r * 0.28);
      return;
    case "star":
      fill(g, "star", place(STAR, x, y, r, turn), color, alpha, r);
      return;
    case "ribbon":
      fill(g, "ribbon", place(RIBBON, x, y, r, turn, flip), color, alpha, r);
      // A lighter core along it, so the colour reads, not the ink edge.
      g.lineStyle(Math.max(0.8, r * 0.16), 0xffffff, 0.55 * alpha).strokePoints(
        place(RIBBON_CORE, x, y, r, turn, flip),
      );
      return;
    case "paper":
      fill(g, "paper", place(PAPER, x, y, r, turn, flip), color, alpha, r);
      return;
    case "picado":
      fill(g, "picado", place(PICADO, x, y, r, turn, flip), color, alpha, r);
      return;
    case "glint":
      g.fillStyle(color, alpha).fillPoints(
        place(GLINT, x, y, r, turn * 0.3),
        true,
      );
      g.fillStyle(0xffffff, alpha).fillCircle(x, y, r * 0.22);
      return;
    case "hex":
      g.fillStyle(color, 0.45 * alpha).fillPoints(
        place(HEX, x, y, r, turn),
        true,
      );
      g.lineStyle(Math.max(1, r * 0.3), 0xffffff, 0.9 * alpha).strokePoints(
        place(HEX, x, y, r * 0.85, turn),
        true,
      );
      return;
  }
}
