import { mixColour } from "../animation/colour-cycle";
import type { Fx } from "../fx-engine";
import { TAU, type G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import { StillDrawings } from "../graphics-list/still-drawings";
import { SQ, leaf, type Pt } from "../ultimate-fx/solids";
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
  CRUMB = 0x7a5233,
  /** Soil with a little of the shade under it showing through. */
  BED_SOIL = 0x482e1b;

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
const STEPS = 8;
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

/** Points round a crumb: it is a few pixels wide. */
const CRUMB_POINTS = 8;
/** Crumbs of earth where a root leaves or enters the ground: no cut end shows. */
function crumbs(g: G, at: Pt, wide: number, alpha: number) {
  const crumb = (x: number, y: number, w: number, h: number) =>
    g.fillEllipse(
      at.x + x * wide,
      at.y + y * wide,
      w * wide,
      h * wide,
      CRUMB_POINTS,
    );
  g.fillStyle(SOIL, alpha);
  crumb(0, 0.2, 2.3, 0.8);
  g.fillStyle(CRUMB, alpha);
  crumb(-0.5, 0.05, 0.6, 0.3);
}

/** Its edge, and the soil inside, which lies over the edge's shade too. */
const RIM = { r: 34, drop: 1.5 },
  BED = { r: 31, drop: 0 };
/** The torn earth they grow in: nothing under it is painted twice. */
function earth(g: G, alpha: number) {
  const CORNERS = 18,
    corner = ({ r, drop }: typeof RIM, i: number): Pt => {
      const a = (i / CORNERS) * TAU,
        far = r * (i % 2 ? 1 : 0.92);
      return {
        x: Math.cos(a) * far,
        y: drop + Math.sin(a) * far * SQ * 0.62,
      };
    };
  shape.begin();
  for (let i = 0; i <= CORNERS; i++) {
    const out = corner(RIM, i % CORNERS),
      into = corner(BED, i % CORNERS);
    shape.add(out.x, out.y, into.x, into.y);
  }
  shape.fill(g.fillStyle(INK, 0.35 * alpha));
  g.fillStyle(BED_SOIL, 0.9 * alpha).fillPoints(
    Array.from({ length: CORNERS }, (_, i) => corner(BED, i)),
    true,
  );
}

/** One root, its first `long` steps out of the ground. */
function root(g: G, r: Root, long: number, tones: Bark, alpha: number) {
  const at = ([x, y]: Root["from"]): Pt => ({ x, y: y * 0.8 }),
    from = at(r.from),
    to = at(r.to),
    top = {
      x: from.x + (to.x - from.x) * 0.42,
      y: Math.min(from.y, to.y) - r.pull,
    },
    line = bend(from, top, to, STEPS).slice(0, long + 1);
  strip(g.fillStyle(INK, alpha), line, r.thick, 1.6, false);
  strip(g.fillStyle(tones.bark, alpha), line, r.thick, 0, false);
  strip(g.fillStyle(tones.lit, alpha), line, r.thick, 0, true);
  crumbs(g, from, r.thick * 1.4, alpha);
  if (long === STEPS) crumbs(g, to, Math.max(2.4, r.thick * 0.7), alpha);
  if (r === LEAFY)
    leaves(
      g,
      line[Math.min(long, Math.round(STEPS * LEAF_AT))]!,
      (10 * long) / STEPS,
      tones.leaf,
      alpha,
    );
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

/** Each step of their growth, before and behind, for a few casters. */
const stills = new StillDrawings<string>(8 * STEPS);

/** `lit` 0 to 1: how far the roots have grown, and back again as they let go. */
export function drawRoots(fx: Fx, m: Marked, lit: number, caster?: number) {
  const long = Math.max(2, Math.ceil(STEPS * lit)),
    size = { wider: m.wide, higher: m.wide };
  stills.put(fx.floorSolid, "earth", m.x, m.feetY, lit, earth, size);
  for (const [name, roots, off] of [
    ["behind", BACK, BEHIND],
    ["before", FRONT, BEFORE],
  ] as const)
    stills.put(
      fx.stand(m.standsAt + off),
      `${name} ${long} ${caster}`,
      m.x,
      m.feetY,
      // Whole long before they are grown: roots come up, they don't fade in.
      Math.min(1, lit * 2),
      (g, alpha) => {
        const tones = barkOf(caster);
        for (const r of roots) root(g, r, long, tones, alpha);
      },
      size,
    );
}
