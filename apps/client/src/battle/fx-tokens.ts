// Phaser types only: this module draws on a Graphics it is handed.
import type Phaser from "phaser";

/**
 * PROTOTYPE (docs/skins/legendary-fx-proposal): small themed pieces the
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
/** A filled shape with its thin ink edge. */
function fill(g: G, pts: Pt[], color: number, alpha: number, edge: number) {
  g.fillStyle(color, alpha).fillPoints(pts, true);
  g.lineStyle(edge, INK, 0.65 * alpha).strokePoints(pts, true);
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
const RIBBON: [number, number][] = [
  [-1, -0.32],
  [-0.3, -0.12],
  [0.3, -0.38],
  [1, -0.18],
  [1, 0.22],
  [0.3, 0.02],
  [-0.3, 0.28],
  [-1, 0.08],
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
      fill(g, place(PETAL, x, y, r, turn, flip), color, alpha, edge);
      return;
    case "blossom":
      fill(g, place(BLOSSOM, x, y, r, turn), color, alpha, edge);
      g.fillStyle(0xffe08a, alpha).fillCircle(x, y, r * 0.28);
      return;
    case "star":
      fill(g, place(STAR, x, y, r, turn), color, alpha, edge);
      return;
    case "ribbon":
      fill(g, place(RIBBON, x, y, r, turn, flip), color, alpha, edge);
      return;
    case "paper":
      fill(g, place(PAPER, x, y, r, turn, flip), color, alpha, edge);
      return;
    case "picado":
      fill(g, place(PICADO, x, y, r, turn, flip), color, alpha, edge);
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
