import { mixColour } from "../../animation/colour-cycle";
import type { G } from "../../fx-kits";
import { LEAF } from "../../ultimate-fx/broad-leaf";
import type { Pt } from "../../ultimate-fx/solids";
import { chipsHit } from "../chips-hit";

/**
 * One of Pangrove's armour plates: a leaf grown stiff as horn, with a keel
 * down its middle and a second edge under it for its thickness. The same leaf
 * as in Leaf Storm (broad-leaf.ts), hardened.
 */
export interface PlateTones {
  ink: number;
  edge: number;
  dim: number;
  lit: number;
  keel: number;
}
/** Its tones in the move's own colour; `age` 0 fresh, 1 dry and brown. */
export const plateOf = (color: number, age = 0): PlateTones => {
  const tone = (from: number, share: number, dry: number) =>
    mixColour(mixColour(from, color, share), dry, age);
  return {
    ink: LEAF.ink,
    edge: tone(LEAF.shade, 0.15, LEAF.dead),
    dim: tone(LEAF.mid, 0.25, 0x84592f),
    lit: tone(LEAF.lit, 0.25, 0xb98a4c),
    keel: tone(LEAF.rib, 0.1, 0xdcbf86),
  };
};

/** Half its width along it: cut square at the root, a blunt horn at the tip. */
const SHAPE = [
  [0, 0.42],
  [0.16, 0.84],
  [0.42, 1],
  [0.7, 0.72],
  [1, 0],
] as const;

/**
 * A plate from its root at (x, y): `along` reaches its tip, `side` its widest
 * half, both on the screen. `thick` is how far its lower edge shows.
 */
export function plate(
  g: G,
  x: number,
  y: number,
  along: Pt,
  side: Pt,
  tones: PlateTones,
  alpha: number,
  thick = 3,
) {
  if (alpha <= 0) return;
  const at = (u: number, v: number, drop = 0): Pt => ({
      x: x + along.x * u + side.x * v,
      y: y + along.y * u + side.y * v + drop,
    }),
    outline = (drop: number) => [
      ...SHAPE.map(([u, w]) => at(u, w, drop)),
      ...SHAPE.slice(0, -1)
        .map(([u, w]) => at(u, -w, drop))
        .reverse(),
    ],
    half = (s: number) => [at(0, 0), ...SHAPE.map(([u, w]) => at(u, s * w))],
    // The half turned up to the light is the one whose side points up.
    up = side.y < 0 || (side.y === 0 && side.x < 0) ? 1 : -1;
  g.lineStyle(2.8, tones.ink, alpha)
    .strokePoints(outline(thick), true)
    .strokePoints(outline(0), true);
  g.fillStyle(tones.edge, alpha).fillPoints(outline(thick), true);
  g.fillStyle(tones.dim, alpha).fillPoints(half(-up), true);
  g.fillStyle(tones.lit, alpha).fillPoints(half(up), true);
  const from = at(0.1, 0),
    to = at(0.86, 0);
  g.lineStyle(1.6, tones.keel, alpha).lineBetween(from.x, from.y, to.x, to.y);
}

/** A plate lying or flying flat, pointing along `angle` on the screen. */
export function flatPlate(
  g: G,
  x: number,
  y: number,
  long: number,
  angle: number,
  tones: PlateTones,
  alpha: number,
  /** Its width against its length, less as it rolls edge on. */
  wide = 0.34,
  thick = 2.4,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  plate(
    g,
    x - (c * long) / 2,
    y - (s * long) / 2,
    { x: c * long, y: s * long },
    { x: s * long * wide, y: -c * long * wide },
    tones,
    alpha,
    thick,
  );
}

/** Splinters of plate off whoever Pangrove strikes. */
export const plateHit = chipsHit((color) => {
  const tones = plateOf(color);
  return (g, c) =>
    flatPlate(g, c.x, c.y, c.r * 2.6, c.turn, tones, c.alpha, 0.36, 1.2);
});
