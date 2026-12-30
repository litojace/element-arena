/**
 * The things the crew is at, each a picture of its own, so whoever stands
 * behind one is really behind it (deck.ts puts them in order).
 */
import {
  bloom,
  css,
  rng,
  type Ctx,
  type RGB,
} from "../../story/comic/scenery/paint/brush";
import { lampLight } from "../../story/comic/scenery/paint/heights-form";
import {
  bent,
  C,
  cord,
  footShade,
  gleam,
  LIGHT,
  line,
  oval,
  type P,
  px,
  py,
  sag,
  slab,
  studs,
  UNIT,
} from "./deck-pen";

const iron: RGB = [74, 66, 92];

/** The steering wheel, seen from the bow: Tidefin stands behind it. */
export function wheel(c: Ctx) {
  const x = -262,
    foot = 151,
    hub = 172,
    r = 15;
  footShade(c, x, foot, 13);
  slab(c, x - 4.5, foot, 9, hub - foot, C.wood, {
    wood: "upright",
    line: 2.4,
    seed: 71,
  });
  slab(c, x - 9, foot - 1, 18, 5, C.woodLit, { wood: 0, line: 2.2, seed: 72 });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const at = (d: number): P => [x + Math.cos(a) * d, hub + Math.sin(a) * d];
    cord(c, [at(2), at(r)], 5.4, C.woodLit);
    cord(c, [at(r + 1), at(r + 6.5)], 7.4, C.woodLit);
  }
  ringOf(c, x, hub, r, 4.2);
  oval(c, x, hub, 4, 4, C.gold, { line: 2.2, grain: 0.2 });
  gleam(
    c,
    [
      [x + 1, hub + 1.8],
      [x + 2.2, hub + 0.6],
    ],
    2,
  );
}
function ringOf(c: Ctx, x: number, up: number, r: number, band: number) {
  const turn = (d: number): P[] =>
    Array.from({ length: 49 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      return [x + Math.cos(a) * d, up + Math.sin(a) * d];
    });
  cord(c, turn(r - band / 2), band * 2.9, C.wood);
  line(c, turn(r - band / 2), 1.6, 0.35);
}

/** The binnacle: a compass under a brass hood, on a turned post. */
export function binnacle(c: Ctx) {
  const x = -304,
    foot = 20;
  footShade(c, x, foot, 15);
  slab(c, x - 12, foot - 2, 24, 6, C.woodLit, { wood: 0, line: 2.4, seed: 81 });
  bent(
    c,
    [x - 9, foot + 4],
    [
      [
        [x - 4, foot + 14],
        [x - 8, foot + 26],
      ],
      [[x + 8, foot + 26]],
      [
        [x + 4, foot + 14],
        [x + 9, foot + 4],
      ],
    ],
    C.wood,
    { wood: "upright", line: 2.4, seed: 82 },
  );
  slab(c, x - 11, foot + 25, 22, 5, C.gold, { line: 2.2, grain: 0.2 });
  // The bowl, its glass, and the needle (it points where Voltkit's does).
  oval(c, x, foot + 37, 13, 10.5, C.gold, { line: 2.6, grain: 0.2 });
  oval(c, x, foot + 37.5, 9.6, 7.8, C.cream, { line: 2, grain: 0.1 });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const at = (d: number): P => [
      x + Math.cos(a) * 9.6 * d,
      foot + 37.5 + Math.sin(a) * 7.8 * d,
    ];
    line(c, [at(0.78), at(0.95)], 1.6, 0.7);
  }
  bent(
    c,
    [x - 1.6, foot + 37],
    [[[x + 5.6, foot + 42]], [[x + 1.4, foot + 38]]],
    C.cloth.rose,
    { line: 1.4, grain: 0 },
  );
  bent(
    c,
    [x - 1.4, foot + 37],
    [[[x - 5.6, foot + 33]], [[x + 1.6, foot + 38]]],
    C.plumDeep,
    { line: 1.4, grain: 0 },
  );
  gleam(
    c,
    [
      [x + 4.4, foot + 43.4],
      [x + 7.6, foot + 40],
    ],
    2.4,
  );
  // Its hood, tipped back.
  bent(
    c,
    [x - 13, foot + 39],
    [
      [
        [x - 13, foot + 54],
        [x, foot + 54],
      ],
      [
        [x + 13, foot + 54],
        [x + 13, foot + 39],
      ],
      [
        [x + 11, foot + 48.5],
        [x, foot + 48.5],
      ],
      [
        [x - 11, foot + 48.5],
        [x - 13, foot + 39],
      ],
    ],
    C.gold,
    { line: 2.4, grain: 0.2 },
  );
}

/** The galley: an iron stove with a fire, a soup pot, bread and spice jars. */
export function galley(c: Ctx) {
  const x0 = -257,
    w = 82,
    foot = 14,
    top = 46;
  footShade(c, x0 + w / 2, foot, 44);
  for (const x of [x0 + 4, x0 + w - 12])
    slab(c, x, foot - 1, 8, 6, iron, { line: 2.2, grain: 0.3 });
  slab(c, x0 + 1, foot + 4, w - 2, top - foot - 6, iron, {
    line: 2.6,
    grain: 0.35,
    seed: 91,
  });
  // The fire door: its light shows through the bars.
  const fx = x0 + 25;
  slab(c, fx - 13, foot + 8, 26, 16, C.goldDeep, { line: 2.2, grain: 0.2 }, 6);
  slab(
    c,
    fx - 10,
    foot + 10,
    20,
    12,
    [255, 176, 84],
    { line: 1.8, grain: 0.3, round: 0.1 },
    5,
  );
  bloom(c, px(fx), py(foot + 14), 26 * UNIT, 18 * UNIT, C.lamp, 0.5);
  for (const k of [-5, 0, 5])
    slab(
      c,
      fx + k - 0.8,
      foot + 9,
      1.6,
      14,
      iron,
      { line: 1.2, grain: 0 },
      0.6,
    );
  // The bread oven beside it.
  slab(c, x0 + 46, foot + 8, 29, 16, C.woodLit, { wood: 0, line: 2.2 }, 2);
  slab(c, x0 + 53, foot + 18, 15, 2.6, C.gold, { line: 1.6, grain: 0.1 });
  slab(c, x0 - 3, top - 4, w + 6, 6, C.marble, {
    line: 2.6,
    grain: 0.4,
    seed: 92,
  });
  soup(c, x0 + 14, top + 2);
  jar(c, x0 + 65, top + 2, C.cloth.rose);
  jar(c, x0 + 75, top + 2, C.cloth.mint);
}
function soup(c: Ctx, x: number, foot: number) {
  for (const s of [-1, 1])
    cord(
      c,
      [
        [x + s * 13, foot + 13],
        [x + s * 17, foot + 12.5],
        [x + s * 16.5, foot + 9.5],
        [x + s * 13, foot + 9.5],
      ],
      3,
      C.goldDeep,
    );
  bent(
    c,
    [x - 14, foot + 17],
    [
      [
        [x - 15, foot],
        [x - 8, foot],
      ],
      [[x + 8, foot]],
      [
        [x + 15, foot],
        [x + 14, foot + 17],
      ],
    ],
    C.goldDeep,
    { line: 2.6, grain: 0.3, seed: 93 },
  );
  oval(c, x, foot + 17, 14.6, 4, C.gold, { line: 2.2, grain: 0.2 });
  oval(c, x, foot + 17, 11.6, 2.7, [232, 138, 84], { line: 1.6, grain: 0.3 });
  for (const [dx, col] of [
    [-5, C.cloth.mint],
    [1, C.cream],
    [6, C.cloth.butter],
  ] as const)
    oval(c, x + dx, foot + 17.2, 1.8, 0.9, col, { line: 0.9, grain: 0 });
  gleam(
    c,
    [
      [x + 9.6, foot + 12],
      [x + 9, foot + 5],
    ],
    3,
    0.5,
  );
}
function jar(c: Ctx, x: number, foot: number, col: typeof C.wood) {
  slab(c, x - 4, foot, 8, 9, col, { line: 2, grain: 0.15 }, 2);
  slab(c, x - 3.2, foot + 8.6, 6.4, 3, C.rope, { line: 1.6, grain: 0.2 }, 1);
  gleam(
    c,
    [
      [x + 2, foot + 6.6],
      [x + 2, foot + 3],
    ],
    1.8,
    0.7,
  );
}

/** The chart table: the sky's islands on a chart, dividers and a candle. */
export function chartTable(c: Ctx) {
  const x = -124,
    foot = 79,
    top = 101;
  footShade(c, x, foot, 38);
  for (const s of [-1, 1])
    bent(
      c,
      [x + s * 34, top],
      [[[x + s * 38, foot]], [[x + s * 33, foot]], [[x + s * 28, top]]],
      C.woodDeep,
      { wood: "upright", line: 2.4 },
    );
  slab(c, x - 33, foot + 6, 66, 3.4, C.woodDeep, { wood: 0, line: 2 });
  bent(
    c,
    [x - 43, top],
    [[[x - 37, top + 9]], [[x + 37, top + 9]], [[x + 43, top]]],
    C.woodLit,
    { wood: 0, line: 2.4, seed: 101 },
  );
  slab(c, x - 43, top - 4, 86, 4.6, C.wood, { wood: 0, line: 2.4, seed: 102 });
  // The chart, its near edge hanging over the front.
  bent(
    c,
    [x - 26, top + 7.4],
    [
      [[x + 22, top + 7.4]],
      [[x + 26, top]],
      [[x + 26, top - 9]],
      [
        [x, top - 13],
        [x - 28, top - 9],
      ],
      [[x - 29, top]],
    ],
    C.cream,
    { line: 2.2, grain: 0.35, seed: 103 },
  );
  const isle = (dx: number, dy: number, r: number, col: typeof C.wood) =>
    oval(c, x + dx, top + dy, r, r * 0.45, col, { line: 1.3, grain: 0.1 });
  isle(-16, 3.6, 5, C.cloth.mint);
  isle(2, 5, 4, C.cloth.sky);
  isle(14, 2, 5, C.cloth.lilac);
  c.setLineDash([5, 5]);
  line(c, sag([x - 16, top - 3], [x + 15, top - 2], 3), 1.8, 0.8);
  c.setLineDash([]);
  for (const s of [-1, 1])
    line(
      c,
      [
        [x + 15 - s * 2, top - 4],
        [x + 15 + s * 2, top - 0.4],
      ],
      2.6,
      0.85,
    );
  // A candle in a dish, unlit at dawn, and a stack of two books.
  const cx = x + 34;
  oval(c, cx, top + 5, 5.4, 1.8, C.gold, { line: 1.8, grain: 0.1 });
  slab(c, cx - 1.9, top + 5, 3.8, 9, C.cream, { line: 1.8, grain: 0.1 });
  line(
    c,
    [
      [cx, top + 14],
      [cx + 0.6, top + 16],
    ],
    1.8,
    0.9,
  );
}

/** The crow's nest: a staved tub round the mast. Lumoth stands in it. */
export function nest(c: Ctx) {
  const x = 240,
    foot = 212,
    top = 238;
  bent(
    c,
    [x - 34, top],
    [
      [
        [x - 32, foot + 8],
        [x - 24, foot],
      ],
      [
        [x, foot - 5],
        [x + 24, foot],
      ],
      [
        [x + 32, foot + 8],
        [x + 34, top],
      ],
      [
        [x, top - 9],
        [x - 34, top],
      ],
    ],
    C.wood,
    {
      wood: "upright",
      line: 2.6,
      seed: 111,
      pattern: (p) => {
        for (const k of [-0.72, -0.44, -0.15, 0.15, 0.44, 0.72])
          line(
            p,
            [
              [x + k * 34, top],
              [x + k * 25, foot - 4],
            ],
            1.8,
            0.5,
          );
      },
    },
  );
  for (const [up, w, dip] of [
    [foot + 6, 29.6, 5],
    [top - 8, 33, 6.4],
  ] as const)
    cord(c, sag([x - w, up], [x + w, up], dip * 0.62), 5.4, C.gold);
  // Its padded rim, the near half.
  cord(c, sag([x - 35, top + 1], [x + 35, top + 1], 5), 10, C.cloth.rose);
  for (const t of [0.12, 0.3, 0.5, 0.7, 0.88]) {
    const [rx, up] = sag([x - 35, top + 1], [x + 35, top + 1], 5, 100)[
      Math.round(t * 100)
    ]!;
    cord(
      c,
      [
        [rx - 0.6, up + 2.6],
        [rx + 0.6, up - 2.6],
      ],
      3.6,
      C.rope,
    );
  }
}

/** The far half of its rim, and the dark inside, behind Lumoth. */
export function nestBack(c: Ctx) {
  const x = 240,
    rim = 239;
  oval(c, x, rim, 34, 6, C.woodDeep, { line: 2.2, grain: 0.3 });
  cord(c, sag([x - 35, rim], [x + 35, rim], -5), 10, C.cloth.rose);
}

/** The hammock: Mossloth sits in its bag, and this is its near side. */
export function hammock(c: Ctx) {
  const left: P = [246, 172],
    right: P = [348, 170];
  const lip = sag([258, 153], [336, 152], 9),
    belly = sag([258, 153], [336, 152], 35);
  for (const [end, tie] of [
    [left, lip[0]!],
    [right, lip.at(-1)!],
  ] as const)
    for (const k of [-3, 0, 3]) cord(c, [end, [tie[0], tie[1] + k * 0.8]], 2.4);
  const cloth = (from: P[], to: P[]) => [...from, ...[...to].reverse()];
  const side = cloth(lip, belly);
  bent(
    c,
    side[0]!,
    side.slice(1).map((p) => [p] as const),
    C.cloth.butter,
    {
      line: 2.6,
      grain: 0.5,
      seed: 121,
      pattern: (p) => {
        for (const [t, col] of [
          [0.2, C.cloth.rose],
          [0.42, C.cream],
          [0.64, C.cloth.sky],
          [0.86, C.cream],
        ] as const) {
          p.lineWidth = 11;
          p.strokeStyle = css(col, 0.95);
          p.beginPath();
          lip.forEach(([x, up], i) => {
            const y = up + (belly[i]![1] - up) * t;
            i ? p.lineTo(px(x), py(y)) : p.moveTo(px(x), py(y));
          });
          p.stroke();
        }
      },
    },
  );
  cord(c, lip, 4.4);
  studs(c, [left, right], 2.4);
}

/** The hammock's far side, and a pillow, behind Mossloth. */
export function hammockBack(c: Ctx) {
  const lip = sag([258, 153], [336, 152], -8),
    belly = sag([258, 153], [336, 152], 24);
  const side = [...lip, ...[...belly].reverse()];
  for (const [end, tie] of [
    [[246, 172], lip[0]!],
    [[348, 170], lip.at(-1)!],
  ] as const)
    cord(c, [end as P, tie], 2.4);
  oval(c, 318, 159, 17, 9, C.cream, { line: 2.2, grain: 0.3, seed: 122 });
  bent(
    c,
    side[0]!,
    side.slice(1).map((p) => [p] as const),
    C.cloth.lilac,
    { line: 2.4, grain: 0.5, seed: 123 },
  );
  cord(c, lip, 3.6);
}

/** The chest's lid, thrown back behind Shadopus, and its lining. */
export function chestLid(c: Ctx) {
  const x = 215,
    hinge = 44;
  const arch = (w: number, h: number) =>
    [
      [[x - w, hinge + h * 0.5]],
      [
        [x - w + 3, hinge + h],
        [x - w + 15, hinge + h],
      ],
      [[x + w - 15, hinge + h]],
      [
        [x + w - 3, hinge + h],
        [x + w, hinge + h * 0.5],
      ],
      [[x + w, hinge]],
    ] as const satisfies readonly (readonly [P] | readonly [P, P])[];
  bent(c, [x - 49, hinge], arch(49, 48), C.wood, {
    wood: 0,
    grain: 0.9,
    line: 2.8,
    seed: 132,
  });
  bent(c, [x - 45, hinge], arch(45, 43), C.gold, { line: 2, grain: 0.2 });
  bent(c, [x - 42, hinge], arch(42, 39.5), C.plum, {
    line: 2.2,
    grain: 0.5,
    seed: 133,
    round: 0.5,
  });
}

/** The ship's bell in its frame, by Astrabun's mallet. */
export function bell(c: Ctx) {
  const x = 390,
    foot = 18,
    beam = 96;
  footShade(c, x, foot, 21);
  for (const s of [-1, 1]) {
    slab(c, x + s * 18 - 2.6, foot, 5.2, beam - foot, C.wood, {
      wood: "upright",
      line: 2.4,
      seed: 141 + s,
    });
    slab(c, x + s * 18 - 6.5, foot - 2, 13, 5, C.woodLit, {
      wood: 0,
      line: 2.2,
    });
  }
  slab(c, x - 25, beam - 1, 50, 6.6, C.woodLit, {
    wood: 0,
    line: 2.6,
    seed: 143,
  });
  slab(c, x - 3.4, beam - 7, 6.8, 7, C.goldDeep, { line: 2, grain: 0.2 });
  // The clapper's cord first, then the bell over its top.
  cord(
    c,
    [
      [x, 58],
      [x, 46],
    ],
    3,
  );
  oval(c, x, 45, 3, 3, C.cloth.rose, { line: 1.8, grain: 0.2 });
  bent(
    c,
    [x - 14.5, 60],
    [
      [
        [x - 9, 66],
        [x - 9, 76],
      ],
      [
        [x - 8, 90],
        [x, 90],
      ],
      [
        [x + 8, 90],
        [x + 9, 76],
      ],
      [
        [x + 9, 66],
        [x + 14.5, 60],
      ],
      [
        [x, 55],
        [x - 14.5, 60],
      ],
    ],
    C.gold,
    { line: 2.6, grain: 0.25, seed: 144 },
  );
  line(c, sag([x - 11.6, 64], [x + 11.6, 64], 2), 2.2, 0.5);
  line(c, sag([x - 9, 78], [x + 9, 78], 1.4), 1.8, 0.4);
  gleam(
    c,
    [
      [x + 5.6, 83],
      [x + 6, 72],
      [x + 8.4, 66],
    ],
    3.4,
    0.8,
  );
}

/** The treasure chest's near side: Shadopus sits in the gold. */
export function chest(c: Ctx) {
  const x = 215,
    foot = 16,
    top = 46,
    half = 45;
  footShade(c, x, foot, half + 4);
  heap(c, x, top - 1, half - 5);
  bent(
    c,
    [x - half, top],
    [[[x - half + 4, foot]], [[x + half - 4, foot]], [[x + half, top]]],
    C.wood,
    { wood: 0, grain: 0.9, line: 2.8, seed: 131 },
  );
  for (const up of [foot + 10, foot + 20])
    line(
      c,
      [
        [x - half + 2, up],
        [x + half - 2, up],
      ],
      1.8,
      0.45,
    );
  for (const k of [-34, 26])
    slab(c, x + k, foot, 8, top - foot, C.gold, { line: 2.2, grain: 0.2 }, 0.6);
  slab(c, x - half - 1.5, top - 5, half * 2 + 3, 6.4, C.gold, {
    line: 2.4,
    grain: 0.2,
  });
  studs(
    c,
    [-30, 30].flatMap((k) => [[x + k, foot + 5] as P, [x + k, foot + 15] as P]),
    1.3,
    C.goldDeep,
  );
  slab(c, x - 8, top - 16, 16, 16, C.gold, { line: 2.4, grain: 0.2 }, 3);
  oval(c, x, top - 7, 2.2, 2.2, C.woodDeep, { line: 1.4, grain: 0 });
  slab(c, x - 0.9, top - 12, 1.8, 5, C.woodDeep, { line: 1.2, grain: 0 }, 0.5);
}
/** Coins, a pearl string and two gems, heaped over the brim. */
function heap(c: Ctx, x: number, up: number, half: number) {
  const r = rng(41);
  const coins: P[] = [];
  for (let row = 0; row < 3; row++)
    for (let k = -half + 4 + row * 6; k <= half - 4 - row * 6; k += 7.4)
      coins.push([
        x + k + r() * 3 - 1.5,
        up + 4.4 - row * 0.4 + row * 3 + r() * 1.4,
      ]);
  // The far ones first.
  for (const [cx, cy] of coins.sort((a, b) => b[1] - a[1])) {
    oval(c, cx, cy, 5, 3.6, C.gold, { line: 1.8, grain: 0.1 });
    oval(c, cx, cy, 3, 2, C.goldLit, { line: 1, lineAlpha: 0.4, grain: 0 });
  }
  gem(c, x - half + 13, up + 7, C.cloth.rose);
  gem(c, x + half - 14, up + 7.4, C.cloth.sky);
  for (const [px0, py0] of sag([x + 6, up + 7], [x + 24, up + 6], 5, 7))
    oval(c, px0, py0, 1.7, 1.7, C.cream, { line: 1.2, grain: 0 });
}
function gem(c: Ctx, x: number, up: number, col: typeof C.wood) {
  bent(
    c,
    [x - 5, up + 2],
    [[[x - 3, up + 5]], [[x + 3, up + 5]], [[x + 5, up + 2]], [[x, up - 4]]],
    col,
    { line: 1.8, grain: 0 },
  );
  line(
    c,
    [
      [x - 5, up + 2],
      [x + 5, up + 2],
    ],
    1.1,
    0.5,
  );
  gleam(
    c,
    [
      [x - 1, up + 3.8],
      [x + 1.6, up + 3.8],
    ],
    1.6,
  );
}

/** A lantern on a hook: it hangs from the mast's arm, and sways. */
export function lantern(c: Ctx) {
  const x = 198;
  cord(
    c,
    [
      [x, 195],
      [x, 184],
    ],
    2.6,
    C.goldDeep,
  );
  bent(
    c,
    [x - 8, 178],
    [
      [
        [x - 4, 185],
        [x, 185],
      ],
      [
        [x + 4, 185],
        [x + 8, 178],
      ],
    ],
    C.gold,
    { line: 2.2, grain: 0.2 },
  );
  slab(c, x - 6.6, 159, 13.2, 19, C.lamp, { line: 2.2, grain: 0.1 }, 2.4);
  lampLight(c, px(x), py(168), 7 * UNIT, LIGHT);
  for (const k of [-2.6, 2.6])
    line(
      c,
      [
        [x + k, 160],
        [x + k, 177],
      ],
      1.8,
      0.7,
    );
  slab(c, x - 8, 154.6, 16, 5, C.gold, { line: 2.2, grain: 0.2 });
  oval(c, x, 153, 2, 2, C.goldDeep, { line: 1.6, grain: 0.1 });
}

/** The ship's pennant, on a staff at the end of the upper deck. */
export function pennant(c: Ctx) {
  const x = -232,
    top = 292;
  bent(
    c,
    [x, top],
    [
      [
        [x + 22, top + 3],
        [x + 30, top - 6],
      ],
      [
        [x + 40, top - 12],
        [x + 54, top - 9],
      ],
      [
        [x + 38, top - 19],
        [x + 28, top - 17],
      ],
      [
        [x + 16, top - 14],
        [x, top - 22],
      ],
    ],
    C.cloth.rose,
    { line: 2.4, grain: 0.4, seed: 141 },
  );
  // A star on it: no words, no letters.
  const at = (k: number): P => {
    const a = Math.PI / 2 + (k * Math.PI) / 5,
      d = k % 2 ? 2.4 : 5.6;
    return [x + 13 + Math.cos(a) * d, top - 10 + Math.sin(a) * d];
  };
  bent(
    c,
    at(0),
    Array.from({ length: 9 }, (_, k) => [at(k + 1)] as const),
    C.cream,
    { line: 1.6, grain: 0.1 },
  );
}
