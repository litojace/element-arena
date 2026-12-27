/**
 * The garden's lily pond from its near bank (chapter 5): the gravel walk
 * where you stand at the foot, the water lying flat before you, a low hedge
 * and the garden's mirrors on the far side. Over the garden's own sky
 * (mirror-garden-far).
 */
import { FRAME } from "../vale-frame";
import {
  castShade,
  fbm,
  mix,
  rng,
  texture,
  tone,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import {
  gardenMirror,
  gravelAt,
  lilyFlower,
  lilyPad,
  petals,
  rowShade,
  topiary,
} from "./mirror-garden-parts";
import {
  copingAt,
  inPool,
  poolOutline,
  waterAt,
  type Pool,
} from "./mirror-garden-pool";
import { PROM } from "./promenade-palette";
import { cypress, flowerHeap, hedgeFill } from "./promenade-planting";
import { TAU, glint } from "./promenade-props";

const plain = (col: RGB) => col;
const POOL: Pool = { x: 1800, y: 664, rx: 1500, ry: 104, rim: 48, slant: 2.6 };
/** Where the lawn meets the far hedge. */
const FAR_LAWN = 548;

const at = (c: Ctx, x: number, y: number, k: number, draw: () => void) => {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  draw();
  c.restore();
};

function ground(c: Ctx) {
  texture(c, 0, FAR_LAWN - 8, FRAME.w, FRAME.h - FAR_LAWN + 8, 1.5, (x, y) => {
    const inside = inPool(POOL, x, y);
    if (inside < 1) return [...waterAt(POOL, x, y, inside), 255];
    if (inPool(POOL, x, y, POOL.rim) < 1) return [...copingAt(POOL, x, y), 255];
    // Gravel at our feet, and in a thin walk along the far lip.
    const near = y > 742 + (fbm(x / 600, 2, 47, 2) - 0.5) * 10;
    if (near || inPool(POOL, x, y, POOL.rim + 70) < 1)
      return [...gravelAt(x, (FRAME.h - y) * 2.6, 0.4 + (y - 540) / 300), 255];
    let col = mix(PROM.hedge, PROM.hedgeLit, 0.34);
    col = tone(col, (fbm(x / 150, y / 34, 49, 3) - 0.5) * 0.4);
    col = tone(col, (valueNoise(x / 2.4, y / 6, 51) - 0.5) * 0.34);
    return [...col, 255];
  });
  poolOutline(c, POOL, 0);
  poolOutline(c, POOL, POOL.rim);
}

/** Pads in drifts at both ends; the middle is left clear for who floats. */
function lilies(c: Ctx) {
  const r = rng(490);
  const pads: { x: number; y: number; r: number; k: number }[] = [];
  for (const [cx, cy, wide, n] of [
    [760, 640, 270, 9],
    [1010, 716, 230, 7],
    [2830, 634, 280, 9],
    [2640, 722, 240, 7],
    [1560, 596, 200, 4],
    [2120, 600, 170, 3],
  ])
    for (let i = 0, got = 0; i < 90 && got < n; i++) {
      const x = cx + (r() - 0.5) * wide * 2,
        y = cy + (r() - 0.5) * 58,
        size = 26 + (y - 560) * 0.2 + r() * 16;
      if (inPool(POOL, x, y) > 0.9) continue;
      if (pads.some((p) => Math.hypot(p.x - x, (p.y - y) * 4) < p.r + size))
        continue;
      pads.push({ x, y, r: size, k: r() });
      got++;
    }
  pads.sort((a, b) => a.y - b.y);
  castShade(
    c,
    (g) => {
      for (const p of pads) {
        g.beginPath();
        g.ellipse(p.x - 5, p.y + 5, p.r, p.r * 0.26, 0, 0, TAU);
        g.fill();
      }
    },
    5,
  );
  pads.forEach((p, i) => {
    lilyPad(c, { ...p, k: 0.25, turn: p.k * TAU, seed: 40 + i });
    if (p.k > 0.55)
      lilyFlower(c, p.x, p.y, p.r * 0.56, PROM.petals[i % 3 ? 0 : 1]);
  });
}

export function gardenBank(c: Ctx) {
  for (const [x, h, i] of [
    [820, 300, 0],
    [1330, 250, 1],
    [2320, 260, 2],
    [2760, 320, 3],
    [3120, 280, 4],
  ])
    at(c, x, FAR_LAWN + 4, 1, () =>
      cypress(c, 1, (col) => mix(col, PROM.glareHaze, 0.24), {
        h,
        side: 1,
        seed: 500 + i,
        tan: true,
      }),
    );
  hedgeFill(c, 1, (col) => mix(col, PROM.glareHaze, 0.08), {
    pts: [
      [-20, FAR_LAWN + 6],
      [-20, FAR_LAWN - 70],
      [FRAME.w + 20, FAR_LAWN - 70],
      [FRAME.w + 20, FAR_LAWN + 6],
    ],
    side: 1,
    seed: 505,
    tan: true,
    leaf: 8,
  });
  ground(c);
  const mirrors: readonly (readonly [number, number, number])[] = [
    [1060, 0.46, 1],
    [2540, 0.5, -1],
  ];
  const shrubs: readonly (readonly [number, number, "balls" | "cone"])[] = [
    [700, 150, "cone"],
    [1450, 128, "balls"],
    [2190, 128, "balls"],
    [2930, 150, "cone"],
  ];
  const foot = FAR_LAWN + 12;
  rowShade(c, [
    ...mirrors.map(([x, k]) => [x, foot + 3, 96 * k] as const),
    ...shrubs.map(([x, h]) => [x, foot + 2, h * 0.24] as const),
  ]);
  mirrors.forEach(([x, k, turn], i) =>
    at(c, x, foot, k, () => gardenMirror(c, k, plain, { turn, seed: 510 + i })),
  );
  shrubs.forEach(([x, h, shape], i) =>
    at(c, x, foot, 1, () =>
      topiary(c, 1, (col) => tone(col, 0.16), {
        shape,
        h,
        side: 1,
        seed: 520 + i * 7,
      }),
    ),
  );
  lilies(c);
  for (const [x, y, r] of [
    [1330, 632, 20],
    [2270, 690, 22],
    [2010, 610, 15],
  ])
    glint(c, x, y, r);
  // Beds at our feet, at the picture's two sides.
  for (const [x, n] of [
    [700, 40],
    [930, 34],
    [2700, 34],
    [2930, 40],
  ])
    flowerHeap(c, 1, plain, { x, y: 898, w: 250, h: 66, n, seed: 530 + x });
  petals(c, { x: 1000, y: 790, w: 1600, h: 96, n: 36, seed: 545 });
}
