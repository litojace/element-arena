import { mixColour } from "../../animation/colour-cycle";
import { TAU, type G } from "../../fx-kits";
import type { Fx } from "../../fx-engine";
import { BandShape } from "../../graphics-list/band-shape";
import { SQ, leaf, type Pt } from "../../ultimate-fx/solids";
import { bend, type Marked } from "./marked";

const INK = 0x24150b,
  BARK = 0x8f5c33,
  LIT = 0xd39a5c,
  SOIL = 0x4a2f1c,
  LEAF = 0x8fd45e;
const tones = (by?: number) => {
  const t = (c: number, k: number) => (by === undefined ? c : mixColour(c, by, k));
  return { ink: INK, bark: t(BARK, 0.45), lit: t(LIT, 0.45), leaf: t(LEAF, 0.3) };
};
type Tones = ReturnType<typeof tones>;
const shape = new BandShape();

/** A root along `line`, `from` thick to each side where it leaves the ground, down to its tip. */
function root(g: G, line: Pt[], from: number, c: Tones, alpha: number) {
  const layer = (grow: number, color: number, side = 0) => {
    shape.begin();
    line.forEach((p, i) => {
      const a = line[Math.max(0, i - 1)]!,
        b = line[Math.min(line.length - 1, i + 1)]!,
        d = Math.hypot(b.x - a.x, b.y - a.y) || 1,
        nx = -(b.y - a.y) / d,
        ny = (b.x - a.x) / d,
        w = from * (1 - 0.72 * (i / (line.length - 1))),
        up = ny > 0 ? -1 : 1,
        half = side ? w * 0.34 : w + grow,
        off = side ? w * 0.42 * up : 0;
      shape.add(p.x + nx * (off - half), p.y + ny * (off - half), p.x + nx * (off + half), p.y + ny * (off + half));
    });
    shape.fill(g.fillStyle(color, alpha));
  };
  const tip = line[line.length - 1]!;
  layer(1.7, c.ink);
  g.fillStyle(c.ink, alpha).fillCircle(tip.x, tip.y, from * 0.28 + 1.7);
  layer(0, c.bark);
  g.fillStyle(c.bark, alpha).fillCircle(tip.x, tip.y, from * 0.28);
  layer(0, c.lit, 1);
}
/** As much of a line as has grown. */
const grown = (line: Pt[], k: number) => line.slice(0, Math.max(3, Math.ceil(line.length * k)));

/** Torn earth where the roots come up. */
function earth(fx: Fx, m: Marked, r: number) {
  const n = 9;
  const ring = (k: number, dy = 0) =>
    Array.from({ length: n * 2 }, (_, i) => {
      const a = (i / (n * 2)) * TAU,
        q = r * k * (i % 2 ? 1 : 0.92);
      return { x: m.x + Math.cos(a) * q, y: m.feetY + dy + Math.sin(a) * q * SQ * 0.62 };
    });
  fx.floorSolid.fillStyle(INK, 0.35 * m.lit).fillPoints(ring(1.06, 1.5), true);
  fx.floorSolid.fillStyle(SOIL, 0.85 * m.lit).fillPoints(ring(0.96), true);
}

/** Crumbs of earth over the place a root leaves the ground: no cut end shows. */
function lump(g: G, at: Pt, wide: number, alpha: number) {
  g.fillStyle(SOIL, alpha);
  for (const [x, y, r] of [[-0.75, 0.12, 0.42], [0.72, 0.1, 0.46], [-0.1, 0.3, 0.6], [0.35, -0.02, 0.4]] as const)
    g.fillEllipse(at.x + x * wide, at.y + y * wide, r * 2 * wide, r * 1.3 * wide);
  g.fillStyle(0x7a5233, alpha);
  for (const [x, y, r] of [[-0.8, 0.02, 0.2], [0.1, 0.12, 0.26], [0.8, 0, 0.18]] as const)
    g.fillEllipse(at.x + x * wide, at.y + y * wide, r * 2 * wide, r * 1.2 * wide);
}
/** A sprig of two leaves. */
function sprig(g: G, p: Pt, s: 1 | -1, size: number, c: Tones, alpha: number) {
  for (const [dx, dy] of [[1, -0.55], [0.35, -1.05]] as const) {
    leaf(g, p, { x: p.x + dx * s * size, y: p.y + dy * size }, size * 0.44, c.ink, alpha);
    leaf(g, p, { x: p.x + dx * s * size * 0.84, y: p.y + dy * size * 0.84 }, size * 0.28, c.leaf, alpha);
  }
}
const FRONT = 9, BACK = -17;

/** Direction A: roots come up all round and close over its feet. */
export function gripRoots(fx: Fx, m: Marked, by?: number) {
  const c = tones(by), w = m.wide, alpha = Math.min(1, m.lit * 2);
  earth(fx, m, 31 * w);
  // Where each comes up, how high it arches, where its tip lies over the feet, how thick.
  const all = [
    [-16, -9, 13, -5, -9, 3], [15, -9, 14, 5, -9, 3.2],
    [-25, 1, 15, -4, -5, 4.2], [25, 2, 13, 6, -4, 3.8],
    [-13, 10, 12, 1, 1, 3.4], [14, 10, 14, -3, -2, 4.4],
  ] as const;
  for (const [x, dy, up, tx, ty, thick] of all) {
    const foot = { x: m.x + x * w, y: m.feetY + dy * w * 0.8 },
      to = { x: m.x + tx * w, y: m.feetY + ty * w },
      over = { x: foot.x + (to.x - foot.x) * 0.3, y: Math.min(foot.y, to.y) - up * w },
      g = fx.stand(m.feetY + (dy > 0 ? FRONT : BACK));
    root(g, grown(bend(foot, over, to, 10), m.lit), thick * w, c, alpha);
    lump(g, foot, thick * 1.35 * w, alpha);
    if (x === -25) sprig(g, { x: foot.x + 4 * w, y: foot.y - 9 * w * m.lit }, -1, 10 * w * m.lit, c, alpha);
  }
}

/** Direction B: one thick root wound twice round its ankles, its ends in the ground. */
export function coilRoots(fx: Fx, m: Marked, by?: number) {
  const c = tones(by), w = m.wide, r = 16 * w, alpha = Math.min(1, m.lit * 2);
  earth(fx, m, 31 * w);
  const back = fx.stand(m.feetY + BACK), front = fx.stand(m.feetY + FRONT);
  const turn = (y: number, tilt: number, near: boolean) =>
    Array.from({ length: 13 }, (_, i) => {
      const a = Math.PI * (near ? 1 - i / 12 : 1 + i / 12);
      return { x: m.x + Math.cos(a) * r, y: m.feetY - y * w + Math.sin(a) * r * 0.36 - Math.cos(a) * tilt * w };
    });
  root(back, grown(turn(7, 3, false), m.lit), 3 * w, c, alpha);
  root(front, grown(turn(7, 3, true), m.lit), 3.4 * w, c, alpha);
  // The lower turn is one root from the ground on the left, across, into the ground on the right.
  const near = turn(0, -2, true), left = { x: m.x - 27 * w, y: m.feetY + 5 * w }, right = { x: m.x + 27 * w, y: m.feetY + 7 * w };
  root(front, grown([...bend(left, { x: m.x - 23 * w, y: m.feetY - 9 * w }, near[1]!, 5), ...near.slice(2)], m.lit), 4.4 * w, c, alpha);
  root(front, grown(bend(right, { x: m.x + 23 * w, y: m.feetY - 12 * w }, near[8]!, 8), m.lit), 3.9 * w, c, alpha);
  lump(front, left, 6 * w, alpha);
  lump(front, right, 5.4 * w, alpha);
  sprig(front, { x: m.x + 17 * w, y: m.feetY - 7 * w }, 1, 10 * w * m.lit, c, alpha);
}
