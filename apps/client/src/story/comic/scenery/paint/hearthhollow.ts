/**
 * Hearthhollow's square (chapter 6, panels 4, 8, 17 and 18): the first
 * hearth's house with its door open, the soup kitchen across from it, and
 * between them the Wax Steps climbing to the Terrace. Everything stands
 * cold in the pictures; the fires and the lanterns' light are pictures of
 * their own, laid over it.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  fbm,
  grain,
  hash01,
  rng,
  trace,
  veil,
  type Ctx,
} from "./brush";
import {
  chimneySmoke,
  flagstones,
  hearthFire,
  ladleSign,
  openHearth,
  woodpile,
} from "./hearthhollow-parts";
import { DUSK, NIGHT, PEAKS, aired, type PeaksLight } from "./peaks-light";
import {
  houseLights,
  housePlan,
  peaksHouse,
  type PeaksHouse,
} from "./peaks-houses";
import {
  chestnutTree,
  cord,
  cordAt,
  HOOP,
  festivalPole,
  paperLantern,
} from "./peaks-props";
import { along, bench, boulder, steps, type Bench } from "./peaks-rock";
import { farCone, lavaField, peaksDome, smokeBanks } from "./peaks-sky";
import { terraceFromBelow } from "./peaks-terrace";
import { candleGroup, waxPlug } from "./peaks-wax";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** Where the houses stand, and the flags begin. */
const STREET = 652;

function far(c: Ctx, light: PeaksLight) {
  peaksDome(c, light);
  smokeBanks(
    c,
    [
      [700, 120, 1100, 28],
      [1500, 210, 760, 20],
      [2650, 90, 1200, 30],
      [3100, 250, 900, 22],
    ],
    light,
    12,
  );
  farCone(
    c,
    { x: 560, foot: HY + 12, w: 900, h: 170, seed: 5, far: 0.66 },
    light,
  );
  farCone(
    c,
    { x: 3000, foot: HY + 12, w: 960, h: 200, seed: 8, far: 0.58 },
    light,
  );
  lavaField(c, H, [], light);
}

// ── the slope behind ──

const BENCHES: readonly Bench[] = [
  {
    edge: [
      [1560, 372],
      [1660, 316],
      [1830, 300],
      [2010, 306],
      [2110, 372],
    ],
    top: 16,
    wall: 86,
    col: 15,
    seed: 151,
    far: 0.2,
  },
  {
    edge: [
      [1360, 470],
      [1500, 402],
      [1800, 384],
      [2140, 392],
      [2300, 470],
    ],
    top: 24,
    wall: 100,
    col: 18,
    seed: 152,
    far: 0.13,
  },
  {
    edge: [
      [1180, 590],
      [1300, 506],
      [1700, 482],
      [2260, 492],
      [2460, 590],
    ],
    top: 34,
    wall: 172,
    col: 24,
    seed: 153,
    far: 0.06,
    glow: 0.08,
  },
];
const [HIGH, MIDDLE, LOW] = BENCHES;
const on = (b: Bench, x: number, v = 0.3) => along(b.edge, x) - b.top * v;

const FLIGHTS = [
  { b: HIGH, foot: on(MIDDLE, 1905, 0.2), x: 1905, dx: -6, w: 66, plug: true },
  { b: MIDDLE, foot: on(LOW, 1770, 0.2), x: 1770, dx: 14, w: 92, plug: true },
  { b: LOW, foot: STREET + 6, x: 1950, dx: -22, w: 132, plug: false },
] as const;

const small = (
  x: number,
  s: number,
  roof: PeaksHouse["roof"],
  gable: boolean,
  seed: number,
): PeaksHouse => ({
  x,
  y: on(LOW, x),
  s,
  roof,
  wood: PEAKS.wood,
  gable,
  seed,
  far: 0.06,
});
/** Up the slope, behind the square. */
const BEHIND: readonly PeaksHouse[] = [
  small(1510, 158, "plum", true, 12),
  small(2135, 166, "rust", false, 15),
];

// ── the square's own houses ──

/** The first hearth: Pyranda's coal lights this one. */
export const FIRST: PeaksHouse = {
  x: 1090,
  y: STREET,
  s: 446,
  roof: "brick",
  wood: [92, 104, 92],
  gable: true,
  seed: 21,
};
const KITCHEN: PeaksHouse = {
  x: 2590,
  y: STREET,
  s: 470,
  roof: "honey",
  wood: PEAKS.wood,
  gable: false,
  seed: 24,
};
const ROW: readonly PeaksHouse[] = [
  {
    x: 40,
    y: STREET - 4,
    s: 380,
    roof: "rust",
    wood: PEAKS.wood,
    gable: true,
    seed: 25,
  },
  {
    x: 560,
    y: STREET - 6,
    s: 430,
    roof: "slate",
    wood: [142, 70, 62],
    gable: false,
    seed: 23,
  },
  {
    x: 3130,
    y: STREET - 4,
    s: 420,
    roof: "plum",
    wood: [88, 86, 112],
    gable: true,
    seed: 26,
  },
  {
    x: 3570,
    y: STREET - 6,
    s: 370,
    roof: "brick",
    wood: PEAKS.wood,
    gable: false,
    seed: 27,
  },
  FIRST,
  KITCHEN,
];

/** The festival's poles and the cord across the square between them. */
const POLES = [
  { x: 1432, y: 668, h: 452 },
  { x: 2262, y: 668, h: 452 },
] as const;
const arm = (p: (typeof POLES)[number], side: 1 | -1): [number, number] => [
  p.x + side * p.h * HOOP.out,
  p.y - p.h * HOOP.up,
];
const ACROSS = { a: arm(POLES[0], 1), b: arm(POLES[1], -1), sag: 74, n: 6 };
/** A short tie at each outer arm, for one lantern. */
const TIE = 30;
const OUTER = [arm(POLES[0], -1), arm(POLES[1], 1)] as const;

/** Ash blown against the foot of the wall behind the square. */
function driftAt(c: Ctx, light: PeaksLight) {
  const top = (x: number) => STREET - 1 - fbm(x / 80, 6, 171, 3) ** 2 * 40;
  // Clear of the flight, whose foot is swept by use.
  for (const [x0, x1] of [
    [1270, 1838],
    [2020, 2440],
  ]) {
    const rim: [number, number][] = [];
    for (let x = x0; x <= x1; x += 6) {
      const ends = clamp01((x - x0) / 60) * clamp01((x1 - x) / 60);
      rim.push([x, STREET + 8 + (top(x) - STREET - 8) * ends]);
    }
    trace(c, [...rim, [x1, STREET + 22], [x0, STREET + 22]]);
    grain(c, { x: x0, y: STREET - 50, w: x1 - x0, h: 74 }, 1.5, (x, y) => [
      ...aired(
        light,
        PEAKS.ashShade,
        (fbm(x / 60, y / 10, 172, 4) - 0.5) * 0.6 +
          clamp01((STREET + 4 - y) / 24) * 0.36,
        0,
      ),
      clamp01((STREET + 22 - y) / 16) *
        clamp01((x - x0) / 60) *
        clamp01((x1 - x) / 60) *
        255,
    ]);
    for (let i = 0; i < 9; i++)
      boulder(
        c,
        x0 + 40 + hash01(i, x0) * (x1 - x0 - 80),
        STREET + 6 + hash01(i, 7) * 8,
        6 + hash01(i, 9) ** 2 * 17,
        260 + i,
        light,
      );
  }
}

/** Where a house's smoke leaves its pot. */
const pot = (h: PeaksHouse) => {
  const { chimney: k } = housePlan(h);
  return [k.x, k.top - k.w * 0.6] as const;
};
const smokeOf = (c: Ctx, h: PeaksHouse) =>
  chimneySmoke(c, ...pot(h), h.s * 0.6, h.seed);

function mid(c: Ctx, light: PeaksLight) {
  // The mount's flank, down behind the houses.
  const flank: [number, number][] = [];
  for (let x = 0; x <= W; x += 8) {
    const u = Math.abs(x - 1835) / 1835;
    flank.push([
      x,
      268 +
        clamp01(u * 1.25) ** 0.72 * 330 +
        (fbm(x / 80, 2, 141, 3) - 0.5) * 34,
    ]);
  }
  trace(c, [[0, STREET + 20], ...flank, [W, STREET + 20]]);
  grain(c, { x: 0, y: 240, w: W, h: STREET - 220 }, 2.5, (x, y) => [
    ...aired(
      light,
      PEAKS.basaltShade,
      (fbm(x / 60, y / 46, 142, 4) - 0.5) * 0.7,
      0.36 - clamp01((y - 260) / 400) * 0.26,
    ),
    255,
  ]);
  terraceFromBelow(
    c,
    { x: 1835, y: 158, w: 400, cliff: 130, seed: 160, far: 0.08 },
    { ...light, sun: PEAKS.basaltLit, dark: Math.max(0.62, light.dark) },
  );
  BENCHES.forEach((b, i) => {
    bench(c, b, light);
    if (b === LOW)
      for (const [x, h, s] of [
        [1384, 150, 1],
        [2352, 168, 4],
      ])
        chestnutTree(c, x, on(b, x), h, 180 + s, light, 0.06);
    BEHIND.filter((h) => b === LOW && h.y).forEach((h) =>
      peaksHouse(c, h, light),
    );
    const f = FLIGHTS[i];
    steps(
      c,
      {
        from: [f.x, along(b.edge, f.x) - 2],
        to: [f.x + f.dx, f.foot],
        w0: f.w,
        w1: f.w * 1.25,
        n: i === 2 ? 11 : 8,
        seed: 190 + i,
        far: b.far,
      },
      light,
    );
    if (f.plug)
      waxPlug(
        c,
        f.x + f.dx * 0.2,
        along(b.edge, f.x),
        f.w * 1.34,
        (f.foot - along(b.edge, f.x)) * 0.94,
        195 + i,
        light,
        b.far,
      );
  });
  candleGroup(c, 1650, on(LOW, 1650, 0.15), 124, 141, light, 0.06);
  candleGroup(c, 2075, on(LOW, 2075, 0.15), 92, 142, light, 0.06);
  candleGroup(c, 2010, on(MIDDLE, 2010, 0.15), 74, 143, light, 0.13);
  flagstones(c, STREET - 4, light);
  driftAt(c, light);
  ROW.forEach((h) => peaksHouse(c, h, light));
  openHearth(c, FIRST, light);
  ladleSign(
    c,
    KITCHEN.x + KITCHEN.s * 0.29,
    KITCHEN.y - KITCHEN.s * 0.5,
    158,
    light,
  );
  woodpile(c, { x: 836, y: 690, w: 176, rows: 4, r: 15, seed: 40 }, light);
  cord(c, ACROSS.a, ACROSS.b, ACROSS.sag, light, { hooks: ACROSS.n, w: 3 });
  OUTER.forEach(([x, y]) => cord(c, [x, y], [x, y + TIE], 0, light, { w: 3 }));
  POLES.forEach((p) => festivalPole(c, p.x, p.y, p.h, light));
  candleGroup(c, 2330, 700, 118, 146, light);
  candleGroup(c, 3370, 760, 230, 147, light);
  candleGroup(c, 236, 764, 250, 148, light);
  const r = rng(170);
  for (let i = 0; i < 20; i++)
    boulder(c, r() * W, 690 + r() * 190, 3 + r() * r() * 9, 230 + i, light);
  veil(c, 0, W, 830, H, light.shade, 0, 0.36);
}

/** The lanterns the festival hangs on those cords, unlit. */
const LANTERNS = [
  ...Array.from({ length: ACROSS.n }, (_, i) =>
    cordAt(ACROSS.a, ACROSS.b, ACROSS.sag, (i + 1) / (ACROSS.n + 1)),
  ),
  ...OUTER.map(([x, y]) => [x, y + TIE] as const),
].map(([x, y], i) => ({ x, y, s: 74 + ((i * 7) % 4) * 6, seed: 300 + i }));

function lanternLight(c: Ctx) {
  for (const { x, y, s } of LANTERNS) {
    bloom(c, x, y + s * 0.52, s * 1.9, s * 1.7, PEAKS.lava, 0.42);
    // The paper itself, lit through from the flame low inside it.
    bloom(c, x, y + s * 0.54, s * 0.5, s * 0.5, PEAKS.flame, 0.95);
    bloom(c, x, y + s * 0.62, s * 0.3, s * 0.32, PEAKS.lavaCore, 1);
  }
}

/** Every hearth alight: windows, smoke-lit pots, their pools on the flags. */
function allLights(c: Ctx) {
  [...BEHIND, ...ROW].forEach((h) => smokeOf(c, h));
  [...BEHIND, ...ROW].forEach((h) => houseLights(c, h));
  hearthFire(c, FIRST);
  lanternLight(c);
}

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

export const HEARTHHOLLOW_SET = {
  id: "hearthhollow",
  pictures: {
    "hearthhollow-far": big((c) => far(c, DUSK), true),
    "hearthhollow-mid": big((c) => mid(c, DUSK)),
    "hearthhollow-hearth": big((c) => {
      smokeOf(c, FIRST);
      hearthFire(c, FIRST);
    }),
    // The festival, later: the same square under the night sky.
    "hearthhollow-night-far": big((c) => far(c, NIGHT), true),
    "hearthhollow-night-mid": big((c) => mid(c, NIGHT)),
    "hearthhollow-lanterns": big((c) =>
      LANTERNS.forEach((l) => paperLantern(c, l.x, l.y, l.s, l.seed, NIGHT)),
    ),
    "hearthhollow-lights": big(allLights),
  },
} satisfies ScenerySet;
