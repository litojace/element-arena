import { mixColour } from "../../animation/colour-cycle";
import type { Fx } from "../../fx-engine";
import { TAU, type G } from "../../fx-kits";
import { BandShape } from "../../graphics-list/band-shape";
import { SQ, leaf, type Pt } from "../../ultimate-fx/solids";
import { BEFORE, BEHIND, bend, type Marked } from "./marked";

/**
 * Rooted: roots break out of the earth round a fighter's feet, arch over them
 * and go back into the ground. One shape for every root, in the colour of
 * whoever cast it, so Duskveil's hold isn't taken for Mossloth's.
 */
const INK = 0x24150b,
  BARK = 0x8f5c33,
  LIT = 0xd39a5c,
  LEAF = 0x8fd45e,
  SOIL = 0x4a2f1c,
  CRUMB = 0x7a5233;

interface Bark {
  bark: number;
  lit: number;
  leaf: number;
}
const barkOf = (caster?: number): Bark => {
  const tint = (color: number, k: number) =>
    caster === undefined ? color : mixColour(color, caster, k);
  return {
    bark: tint(BARK, 0.45),
    lit: tint(LIT, 0.45),
    leaf: tint(LEAF, 0.3),
  };
};

/**
 * One root: where it comes up and where its tip goes in again (from the
 * middle of the ground under the fighter), how high it is pulled, how thick.
 */
interface Root {
  from: readonly [x: number, y: number];
  to: readonly [x: number, y: number];
  pull: number;
  thick: number;
}
/** No two alike: a row of even arches reads as a spider's legs. */
const BACK: readonly Root[] = [
  { from: [-18, -8], to: [5, -8], pull: 20, thick: 2.8 },
  { from: [22, -6], to: [8, -10], pull: 13, thick: 2 },
];
const FRONT: readonly Root[] = [
  { from: [-15, 11], to: [-26, 6], pull: 11, thick: 1.9 },
  { from: [25, 3], to: [-6, 13], pull: 16, thick: 4.2 },
  { from: [-25, 2], to: [13, 14], pull: 23, thick: 4.8 },
  { from: [10, 12], to: [24, 9], pull: 13, thick: 2.1 },
];
/** The thick root its leaves grow on, and how far along it. */
const LEAFY = FRONT[2]!,
  LEAF_AT = 0.3;
const STEPS = 14;
const shape = new BandShape();

/** A layer of a root: how much wider than it, or a strip along its lit side. */
function strip(
  g: G,
  line: readonly Pt[],
  thick: number,
  grow: number,
  lit: boolean,
) {
  const last = line.length - 1;
  shape.begin();
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)]!,
      b = line[Math.min(last, i + 1)]!,
      far = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      nx = -(b.y - a.y) / far,
      ny = (b.x - a.x) / far,
      half = thick * (1 - 0.8 * (i / last) ** 1.3),
      // Light falls from above, whichever way the root runs.
      side = lit ? half * 0.42 * (ny > 0 ? -1 : 1) : 0,
      w = lit ? half * 0.32 : half + grow;
    shape.add(
      p.x + nx * (side - w),
      p.y + ny * (side - w),
      p.x + nx * (side + w),
      p.y + ny * (side + w),
    );
  });
  shape.fill(g);
}

/** Crumbs of earth where a root leaves or enters the ground: no cut end shows. */
function crumbs(g: G, at: Pt, wide: number, alpha: number) {
  g.fillStyle(SOIL, alpha)
    .fillEllipse(at.x - 0.6 * wide, at.y + 0.1 * wide, wide, 0.6 * wide)
    .fillEllipse(at.x + 0.6 * wide, at.y + 0.1 * wide, wide, 0.6 * wide)
    .fillEllipse(at.x, at.y + 0.25 * wide, 1.3 * wide, 0.8 * wide);
  g.fillStyle(CRUMB, alpha)
    .fillEllipse(at.x - 0.7 * wide, at.y, 0.4 * wide, 0.25 * wide)
    .fillEllipse(at.x + 0.2 * wide, at.y + 0.1 * wide, 0.5 * wide, 0.3 * wide);
}

/** The torn earth they grow in. */
function earth(g: G, m: Marked, lit: number) {
  const patch = (r: number, drop: number) =>
    Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * TAU,
        far = r * m.wide * (i % 2 ? 1 : 0.92);
      return {
        x: m.x + Math.cos(a) * far,
        y: m.feetY + drop + Math.sin(a) * far * SQ * 0.62,
      };
    });
  g.fillStyle(INK, 0.35 * lit).fillPoints(patch(34, 1.5), true);
  g.fillStyle(SOIL, 0.85 * lit).fillPoints(patch(31, 0), true);
}

/** `lit` 0 to 1: how far the roots have grown, and back again as they let go. */
export function drawRoots(fx: Fx, m: Marked, lit: number, caster?: number) {
  const tones = barkOf(caster),
    w = m.wide,
    // Whole long before they are grown: roots come up, they don't fade in.
    alpha = Math.min(1, lit * 2);
  const at = ([x, y]: Root["from"]): Pt => ({
    x: m.x + x * w,
    y: m.feetY + y * 0.8 * w,
  });
  const grow = (g: G, r: Root) => {
    const from = at(r.from),
      to = at(r.to),
      top = {
        x: from.x + (to.x - from.x) * 0.42,
        y: Math.min(from.y, to.y) - r.pull * w,
      },
      line = bend(from, top, to, STEPS).slice(
        0,
        Math.max(3, Math.ceil((STEPS + 1) * lit)),
      ),
      thick = r.thick * w;
    strip(g.fillStyle(INK, alpha), line, thick, 1.6, false);
    strip(g.fillStyle(tones.bark, alpha), line, thick, 0, false);
    strip(g.fillStyle(tones.lit, alpha), line, thick, 0, true);
    crumbs(g, from, thick * 1.4, alpha);
    if (lit > 0.95) crumbs(g, to, Math.max(2.4 * w, thick * 0.7), alpha);
    if (r === LEAFY)
      leaves(
        g,
        line[Math.min(line.length - 1, Math.round(STEPS * LEAF_AT))]!,
        10 * w * lit,
        tones.leaf,
        alpha,
      );
  };
  earth(fx.floorSolid, m, lit);
  for (const r of BACK) grow(fx.stand(m.standsAt + BEHIND), r);
  for (const r of FRONT) grow(fx.stand(m.standsAt + BEFORE), r);
}

/** Two leaves on the root's back, `size` long. */
function leaves(g: G, at: Pt, size: number, color: number, alpha: number) {
  for (const [dx, dy] of [
    [-1, -0.45],
    [-0.25, -1.05],
  ] as const)
    for (const [k, half, tone] of [
      [1, 0.44, INK],
      [0.84, 0.28, color],
    ] as const)
      leaf(
        g,
        at,
        { x: at.x + dx * size * k, y: at.y + dy * size * k },
        size * half,
        tone,
        alpha,
      );
}
