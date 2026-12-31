/**
 * The hollow Fawnfare hides in, seen close and level with it
 * (docs/story-scenery.md; the finale's panel 5), painted whole by
 * scripts/story-paint: the dark under the roots, the leaves behind it, and,
 * a picture of their own in front of it, the leaves it sits down in. Its
 * light is drawn live, from the front and a little above, so what faces us in
 * the middle is lit and the dark closes in round it.
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  mix,
  rng,
  type Ctx,
  type RGB,
} from "./brush";
import { leaf, type Leaf } from "./roots-leaves";
import { ROOTS } from "./roots-palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { drawLimbs, limb, rootlets, type Point } from "./roots-wood";

const { w: W, h: H } = FRAME;
const BLACK: RGB = [16, 12, 18];
/** Its middle. */
const HOLLOW = { x: W * 0.5 };
/** How lit a place is: all of it in the middle, nothing far off. */
const litAt = (x: number, y: number) =>
  Math.exp(-(((x - HOLLOW.x) / 900) ** 2) - ((y - 520) / 560) ** 2);

/** Packed earth in the dark behind, and roots across it, out of the light. */
function behind(c: Ctx) {
  c.beginPath();
  c.rect(0, 0, W, H);
  grain(c, { x: 0, y: 0, w: W, h: H }, 2, (x, y) => {
    const bed = fbm(x / 420, y / 70 + fbm(x / 220, y / 200, 5, 3), 911, 4);
    const clods = fbm(x / 40, y / 30, 912, 4) - 0.5;
    const k = clamp01(0.36 + (bed - 0.5) * 1.2 + clods * 0.7);
    return [
      ...mix(
        BLACK,
        mix(ROOTS.earthDeep, ROOTS.earth, k),
        0.16 + litAt(x, y) * 0.62,
      ),
      255,
    ];
  });
  const roots: readonly (readonly [
    readonly Point[],
    number,
    number,
    number,
  ])[] = [
    [
      [
        [W * 0.16, 960],
        [W * 0.24, 560],
        [W * 0.31, 270],
        [W * 0.44, 90],
        [W * 0.5, -80],
      ],
      230,
      120,
      921,
    ],
    [
      [
        [W * 0.86, 980],
        [W * 0.77, 620],
        [W * 0.7, 330],
        [W * 0.58, 120],
        [W * 0.55, -80],
      ],
      260,
      130,
      924,
    ],
  ];
  const limbs = roots.map(([points, from, to, seed]) =>
    limb(points, { from, to, seed, moss: 0.35, far: 0.12 }),
  );
  for (const [i, { spine }] of limbs.entries())
    rootlets(c, spine, 14, 130, 931 + i);
  drawLimbs(c, limbs);
  // Everything back there falls away into the dark.
  const g = c.createRadialGradient(HOLLOW.x, 520, 220, HOLLOW.x, 520, 1350);
  g.addColorStop(0, css(BLACK, 0.12));
  g.addColorStop(0.5, css(BLACK, 0.55));
  g.addColorStop(1, css(BLACK, 0.94));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}

/** Leaf litter: what the heap is made of under the leaves one can tell apart. */
function litter(c: Ctx, top: (x: number) => number) {
  c.beginPath();
  c.moveTo(0, H);
  for (let x = 0; x <= W; x += 12)
    c.lineTo(x, top(x) + (fbm(x / 60, 3, 935, 3) - 0.5) * 50);
  c.lineTo(W, H);
  c.closePath();
  grain(c, { x: 0, y: 0, w: W, h: H }, 2, (x, y) => {
    const bits = fbm(x / 34, y / 13, 936, 4) - 0.5;
    const k = clamp01(0.38 + bits * 1.7);
    const col = mix(ROOTS.earthDeep, ROOTS.leaf, k * 0.75);
    return [...mix(BLACK, col, 0.12 + litAt(x, y) * 0.6), 255];
  });
}

interface Heap {
  /** Its top edge, and how far below that its lowest leaves lie. */
  top: (x: number) => number;
  deep: number;
  many: number;
  long: number;
  seed: number;
}
/** Leaves dropped anywhere on a heap, the lower ones over the upper ones. */
function heaped(c: Ctx, { top, deep, many, long, seed }: Heap) {
  const r = rng(seed);
  const all: Leaf[] = Array.from({ length: many }, (_, i) => {
    // More of them toward the middle, where the light is.
    const x = HOLLOW.x + (r() + r() + r() - 1.5) * 1500;
    const y = top(x) + ((i + r()) / many) * deep;
    const out = (x - HOLLOW.x) / 900;
    // They slid down it: mostly along its slope, tips any way.
    const way = (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 1.5 + out * 0.25;
    return {
      x,
      y,
      long: long * (0.65 + r() * 0.7),
      way,
      wide: 0.26 + r() * 0.24,
      bend: (r() - 0.5) * 0.5,
      light: clamp01(litAt(x, y) * (0.72 + r() * 0.34)),
      fresh: r() < 0.16 ? 0.4 + r() * 0.45 : r() * 0.12,
      seed: seed + i,
    };
  });
  for (const one of all) leaf(c, one);
}

/** How far a heap rises toward the hollow's two sides, 0 in its middle. */
const sides = (x: number, wide: number) =>
  1 - Math.exp(-(((x - HOLLOW.x) / wide) ** 2));
/** Behind it: a bank of leaves, dipping where it sits. */
const BANK = (x: number) => 560 - 210 * sides(x, 520) + 190 * sides(x, 1500);
/** In front of it: lower, over its feet and no higher. */
const BRIM = (x: number) => 800 - 190 * sides(x, 560) + 120 * sides(x, 1500);

function hollow(c: Ctx) {
  behind(c);
  litter(c, BANK);
  heaped(c, { top: BANK, deep: 400, many: 210, long: 230, seed: 941 });
  // Where it sits: soft, and in its own shade.
  bloom(c, HOLLOW.x, 770, 460, 150, BLACK, 0.62);
}

/** The near side of it. */
function inFront(c: Ctx) {
  litter(c, (x) => BRIM(x) + 46);
  heaped(c, { top: BRIM, deep: 330, many: 150, long: 260, seed: 1251 });
}

/** One leaf, come loose. */
const LEAF = { w: 190, h: 110 } as const;
const loose = (c: Ctx) =>
  leaf(c, {
    x: 26,
    y: LEAF.h * 0.42,
    long: 150,
    way: 0.12,
    wide: 0.44,
    bend: 0.1,
    light: 0.85,
    fresh: 0.35,
    seed: 971,
  });

export const ROOTS_HOLLOW_SET = {
  id: "roots-hollow",
  pictures: {
    "roots-hollow": {
      w: W,
      h: H,
      opaque: true,
      scale: DEN_SCALE,
      paint: hollow,
    },
    "roots-hollow-near": { w: W, h: H, scale: DEN_SCALE, paint: inFront },
    "roots-loose-leaf": { ...LEAF, paint: loose },
  },
} satisfies ScenerySet;
