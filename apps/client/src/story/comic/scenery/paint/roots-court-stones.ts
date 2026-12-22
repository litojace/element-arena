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
import { cushion, moss } from "./roots-burrow";
import { block } from "./roots-stone";
import { drawLimbs, limb, type Point } from "./roots-wood";
import { bloom, castShade, css, rng, trace, type Ctx } from "./brush";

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
  // Moss on its top.
  for (let i = 0; i < 26; i++) {
    const x = px(8 + r() * wide * 0.5),
      y = y0 + 9 + r() * (fold - y0) * 0.45,
      s = 3 + r() * 5;
    c.fillStyle = css([52, 44, 30], 0.55);
    cushion(c, x, y, s + 1.2);
    c.fillStyle = css(moss((r() - 0.4) * 0.9, x, y));
    cushion(c, x, y, s);
  }
  held(c, { x0, y0, x1, y1 }, seed, which);
}

/**
 * How a root holds a stone: each line runs over it from `u` across (-1 its
 * left side, 1 its right) and `v` down (0 its back edge, 1 the fold between
 * its top and its near face, 2 the ground).
 */
interface Hold {
  line: readonly (readonly [u: number, v: number])[];
  from: number;
  /** Leaves another line: grows out of it, not from behind the stone. */
  off?: true;
}
/** One a stone: no two are held the same way. */
const HOLDS: readonly (readonly Hold[])[] = [
  // Down over the middle, three ends off it.
  [
    {
      line: [
        [-0.3, 0.42],
        [0.12, 0.72],
        [0.38, 1.14],
        [0.44, 1.66],
        [0.8, 2.15],
      ],
      from: 17,
      off: true,
    },
    {
      line: [
        [0.2, 0.92],
        [0.06, 1.24],
        [0.14, 1.72],
        [-0.02, 2.1],
      ],
      from: 9,
      off: true,
    },
    {
      line: [
        [-0.4, 0.6],
        [-0.76, 0.97],
        [-0.84, 1.58],
        [-1.24, 2.14],
      ],
      from: 14,
      off: true,
    },
    {
      line: [
        [-0.62, -0.25],
        [-0.4, 0.3],
        [-0.34, 0.75],
        [-0.42, 1.24],
        [-0.36, 1.76],
        [-0.56, 2.22],
      ],
      from: 27,
    },
  ],
  // Wound across it, from its far corner to its near one.
  [
    {
      line: [
        [0.1, 0.7],
        [0.42, 1.02],
        [0.5, 1.5],
        [0.86, 2.12],
      ],
      from: 12,
      off: true,
    },
    {
      line: [
        [0.7, -0.22],
        [0.5, 0.3],
        [0.06, 0.68],
        [-0.46, 1.06],
        [-0.78, 1.5],
        [-1.2, 2.08],
      ],
      from: 24,
    },
    {
      line: [
        [-0.5, 1.12],
        [-0.4, 1.52],
        [-0.14, 2.12],
      ],
      from: 10,
      off: true,
    },
  ],
  // Two thin ones, and most of the stone bare.
  [
    {
      line: [
        [0.76, -0.2],
        [0.66, 0.4],
        [0.74, 0.96],
        [0.62, 1.5],
        [0.9, 2.2],
      ],
      from: 17,
    },
    {
      line: [
        [0.7, 0.62],
        [0.3, 1.0],
        [0.24, 1.46],
        [0.34, 1.84],
      ],
      from: 9,
      off: true,
    },
    {
      line: [
        [-0.74, -0.16],
        [-0.6, 0.44],
        [-0.72, 0.98],
        [-0.66, 1.42],
      ],
      from: 10,
    },
  ],
  // Its near corner in a root's grip, ends spread wide.
  [
    {
      line: [
        [-0.72, 0.8],
        [-0.24, 1.08],
        [0.12, 1.5],
        [0.5, 2.14],
      ],
      from: 15,
      off: true,
    },
    {
      line: [
        [-0.78, 1.0],
        [-0.36, 1.5],
        [-0.2, 2.16],
      ],
      from: 11,
      off: true,
    },
    {
      line: [
        [-0.2, -0.22],
        [-0.44, 0.3],
        [-0.72, 0.74],
        [-0.86, 1.2],
        [-0.84, 1.66],
        [-1.28, 2.16],
      ],
      from: 25,
    },
  ],
];
function held(c: Ctx, { x0, y0, x1, y1 }: Foot, seed: number, which: number) {
  const mid = (x0 + x1) / 2,
    half = (x1 - x0) / 2,
    fold = y1 - STONE_FACE;
  const at = ([u, v]: readonly [number, number]): Point => [
    mid + u * half,
    v < 1 ? y0 + v * (fold - y0) : fold + (v - 1) * STONE_FACE,
  ];
  c.save();
  // Behind the stone it is hidden by it: cut along the back edge.
  c.beginPath();
  c.rect(x0 - 40, y0 + 4, x1 - x0 + 80, y1 - y0 + 60);
  c.clip();
  drawLimbs(
    c,
    HOLDS[which % HOLDS.length].map(({ line, from, off }, i) =>
      limb(line.map(at), {
        from,
        to: 2,
        seed: 700 + seed + i,
        moss: 0.35,
        step: 2,
        ...(off ? { grows: 16 } : { holds: 1.4 }),
      }),
    ),
  );
  c.restore();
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
  bloom(c, mid.x, y1 - 2, (x1 - x0) * 0.62, 13, ROOTS.earthDeep, 0.7);
}
