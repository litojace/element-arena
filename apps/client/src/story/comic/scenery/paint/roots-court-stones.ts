/**
 * The root court's standing stones: dressed blocks of the Coliseum that
 * came down with the roof, stood on end, each held by a root. A stone fills
 * exactly what stops fighters (its top the foot's back part, its near face
 * the front), as on every court. A sheet of its own: they sort with the
 * fighters, and only First Tussle has them.
 */
import { HALL } from "../roots-frame";
import {
  COURT_STONES,
  STONE_FACE,
  type CourtStone,
} from "../roots-court-frame";
import { ROOTS } from "./roots-palette";
import { mossOf } from "./roots-court-ground";
import { block } from "./roots-stone";
import { drawLimbs, goesIn, limb, type Point } from "./roots-wood";
import { bloom, castShade, rng, trace, type Ctx } from "./brush";

/** Drawn at a place on the court whose light is right for it. */
export function standingStones(c: Ctx, toHall: { x: number; y: number }): void {
  COURT_STONES.forEach((stone, i) => {
    for (const [name, paint] of [
      ["shadow", shadow],
      ["stone", standing],
    ] as const) {
      const on = stone.on[name],
        at = stone[name];
      c.save();
      c.beginPath();
      c.rect(on.x, on.y, on.w, on.h);
      c.clip();
      c.translate(on.x - at.x - toHall.x, on.y - at.y - toHall.y);
      paint(c, inHall(stone, toHall), 31 + i * 7, i);
      c.restore();
    }
  });
}
const inHall = ({ foot }: CourtStone, by: { x: number; y: number }) => ({
  x0: foot.x + by.x,
  y0: foot.y + by.y,
  x1: foot.x + foot.w + by.x,
  y1: foot.y + foot.h + by.y,
});
type Foot = ReturnType<typeof inHall>;

function standing(
  c: Ctx,
  { x0, y0, x1, y1 }: Foot,
  seed: number,
  which: number,
) {
  const r = rng(seed);
  const wear = () => (r() - 0.5) * 7;
  const fold = y1 - STONE_FACE;
  // Its broken, mossy corner is the left one, or the right.
  const px = (x: number) => (which % 2 ? x1 - x : x0 + x);
  const wide = x1 - x0;
  const back: Point[] = [
      [px(1), y0 + 15 + r() * 8],
      [px(11 + r() * 6), y0 + 9],
      [px(17 + r() * 8), y0 + 1],
      [px(wide / 2), y0 + r() * 5],
      [px(wide - 5), y0 + 2 + r() * 4],
    ],
    edge: Point[] = [
      [px(wide), fold - 2 + wear() * 0.4],
      [px(wide * 0.62), fold + wear()],
      [px(0), fold + wear() * 0.4],
    ],
    low: Point[] = [
      [px(2), y1 - 3],
      [px(wide * 0.45), y1],
      [px(wide - 2), y1 - 3],
    ];
  // The face the light is behind is the darker one.
  const lit = (y0 + y1) / 2 < HALL.light.y ? 0.12 : -0.3;
  block(c, [...[...edge].reverse(), ...[...low].reverse()], seed, lit, 0);
  block(c, [...back, ...edge], seed + 1, 0.45, 0);
  shaded(c, [...back, ...[...low].reverse()], { x0, y0, x1, y1 });
  // Moss at its broken corner, and a little down its face there.
  mossOf(
    c,
    Array.from({ length: 70 }, () => {
      const far = r() ** 1.5;
      return {
        x: px(3 + far * wide * 0.52),
        y: y0 + 8 + r() * (fold - y0) * (0.85 - far * 0.6),
        s: 2.2 + r() * 2.6,
        k: r(),
      };
    }),
  );
  held(c, { x0, y0, x1, y1 }, seed, which);
}

/** Its side away from the light, and its foot, in the shade. */
function shaded(c: Ctx, outline: readonly Point[], { x0, y0, x1, y1 }: Foot) {
  const mid = (x0 + x1) / 2,
    half = (x1 - x0) / 2;
  const dark = mid < HALL.light.x ? x0 : x1;
  c.save();
  trace(c, outline);
  c.clip();
  bloom(c, dark, (y0 + y1) / 2, half * 0.95, y1 - y0, ROOTS.barkDeep, 0.5);
  bloom(c, mid, y1, half * 1.5, 20, ROOTS.earthDeep, 0.6);
  c.restore();
}

/**
 * How a root holds a stone: each line runs over it from `u` across (-1 its
 * left side, 1 its right) and `v` down (0 its back edge, 1 the fold between
 * its top and its near face, 2 the ground). The one that holds it comes up
 * behind the stone and rounds over its back edge: what is behind is hidden.
 */
interface Hold {
  line: readonly (readonly [u: number, v: number])[];
  from: number;
  /** Leaves another line: grows out of it, not from behind the stone. */
  off?: true;
}
/** One a stone: no two are held the same way. */
const HOLDS: readonly (readonly Hold[])[] = [
  // Down over the middle, one end round its side.
  [
    {
      line: [
        [0.08, 1.14],
        [0.46, 1.42],
        [0.86, 1.56],
        [1.02, 1.74],
        [1.22, 2.12],
      ],
      from: 6,
      off: true,
    },
    {
      line: [
        [-0.36, 0.6],
        [-0.02, 0.98],
        [0.18, 1.4],
        [0.12, 1.8],
        [0.4, 2.15],
      ],
      from: 9,
      off: true,
    },
    {
      line: [
        [-0.5, 0.02],
        [-0.4, 0.3],
        [-0.34, 0.8],
        [-0.5, 1.3],
        [-0.42, 1.75],
        [-0.78, 2.2],
      ],
      from: 14,
    },
  ],
  // Wound across it, from its far corner to its near one.
  [
    {
      line: [
        [-0.56, 1.26],
        [-0.38, 1.62],
        [-0.1, 2.14],
      ],
      from: 6,
      off: true,
    },
    {
      line: [
        [0.24, 0.56],
        [0.52, 0.98],
        [0.55, 1.45],
        [0.92, 2.14],
      ],
      from: 8,
      off: true,
    },
    {
      line: [
        [0.66, 0.02],
        [0.5, 0.3],
        [0.1, 0.7],
        [-0.4, 1.08],
        [-0.76, 1.5],
        [-1.18, 2.1],
      ],
      from: 14,
    },
  ],
  // Two thin ones, and most of the stone bare.
  [
    {
      line: [
        [-0.7, 0.02],
        [-0.6, 0.4],
        [-0.74, 0.92],
        [-0.62, 1.42],
        [-0.94, 2.12],
      ],
      from: 9,
    },
    {
      line: [
        [0.66, 0.62],
        [0.3, 1.02],
        [0.2, 1.44],
        [0.02, 1.76],
        [-0.18, 2.1],
      ],
      from: 6,
      off: true,
    },
    {
      line: [
        [0.72, 0.02],
        [0.62, 0.4],
        [0.7, 0.96],
        [0.58, 1.5],
        [0.9, 2.2],
      ],
      from: 12,
    },
  ],
  // Down its side, and a strap across its face.
  [
    {
      line: [
        [0.02, 1.06],
        [0.14, 1.55],
        [0.44, 2.14],
      ],
      from: 6,
      off: true,
    },
    {
      line: [
        [-0.62, 0.6],
        [-0.14, 0.98],
        [0.32, 1.28],
        [0.84, 1.4],
        [1.03, 1.62],
        [1.26, 2.12],
      ],
      from: 9,
      off: true,
    },
    {
      line: [
        [-0.24, 0.02],
        [-0.44, 0.3],
        [-0.7, 0.74],
        [-0.84, 1.2],
        [-0.78, 1.66],
        [-1.2, 2.16],
      ],
      from: 14,
    },
  ],
];
/** The moss a root comes out of, where it rounds over the back edge. */
function moreMoss(c: Ctx, [x, y]: Point, wide: number, seed: number) {
  const r = rng(seed + wide);
  mossOf(
    c,
    Array.from({ length: 16 }, () => {
      const out = (r() - 0.5) * 2;
      return {
        x: x + out * wide * 0.95,
        y: y + 1 + r() * wide * 0.5 * (1 - Math.abs(out) * 0.6),
        s: 2.2 + r() * 2.4,
        k: r(),
      };
    }),
  );
}

function held(c: Ctx, { x0, y0, x1, y1 }: Foot, seed: number, which: number) {
  const mid = (x0 + x1) / 2,
    half = (x1 - x0) / 2,
    fold = y1 - STONE_FACE;
  const at = ([u, v]: readonly [number, number]): Point => [
    mid + u * half,
    v < 1 ? y0 + v * (fold - y0) : fold + (v - 1) * STONE_FACE,
  ];
  const holds = HOLDS[which % HOLDS.length];
  // Where one comes over the back edge it presses a shade on the stone.
  for (const { line, from, off } of holds)
    if (!off) {
      const [x, y] = at(line[1]);
      bloom(c, x, y, from * 0.95, from * 0.8, ROOTS.barkDeep, 0.45);
    }
  drawLimbs(
    c,
    holds.map(({ line, from, off }, i) =>
      limb(line.map(at), {
        from,
        to: 0.4,
        seed: 700 + seed + i,
        moss: 0.35,
        step: 1.5,
        // A round shoulder at the back edge; a branch out of nothing.
        grows: off ? 16 : from * 0.8,
        ...(off ? {} : { holds: 1.4 }),
      }),
    ),
  );
  for (const { line, from, off } of holds) {
    if (!off) moreMoss(c, at(line[0]), from, seed);
    const [x, y] = at(line[line.length - 1]);
    if (y > y1 - 4) goesIn(c, x, y + 1, 7);
  }
}

/** Its shade: the dark at its foot, and its shadow away from the light. */
function shadow(c: Ctx, { x0, y0, x1, y1 }: Foot) {
  const mid = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  const dx = mid.x - HALL.light.x,
    dy = mid.y - HALL.light.y,
    far = Math.hypot(dx, dy) || 1;
  const long = 44;
  const by = { x: (dx / far) * long, y: (dy / far) * long * 0.7 };
  castShade(
    c,
    (sweep) => {
      for (let t = 0; t <= 1; t += 0.125) {
        // Narrower as it goes: a stone, not a box, throws it.
        const thin = t * 9;
        const px = by.x * t,
          py = by.y * t;
        trace(sweep, [
          [x0 + 4 + thin + px, y0 + 16 + thin + py],
          [x1 - 4 - thin + px, y0 + 16 + thin + py],
          [x1 - 4 - thin + px, y1 - 3 - thin + py],
          [x0 + 4 + thin + px, y1 - 3 - thin + py],
        ]);
        sweep.fill();
      }
    },
    11,
  );
  bloom(c, mid.x, y1 - 1, (x1 - x0) * 0.66, 15, ROOTS.earthDeep, 0.75);
  bloom(c, mid.x, y1 - 1, (x1 - x0) * 0.56, 7, ROOTS.earthDeep, 0.8);
}
