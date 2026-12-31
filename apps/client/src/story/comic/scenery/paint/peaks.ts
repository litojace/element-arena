/**
 * Candlewax Peaks' wide view (chapter 6, panels 1 and 3; docs/story-scenery.md):
 * from the road in, at dusk. The slope climbs in benches of basalt columns:
 * Hearthhollow's nine cold houses on the lower ones, the Wax Steps cut
 * from side to side between them, wax set hard over three flights, and the
 * Sky Terrace black on the summit.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  fbm,
  grain,
  rng,
  trace,
  valueNoise,
  veil,
  type Ctx,
} from "./brush";
import { DUSK, PEAKS, aired, type PeaksLight } from "./peaks-light";
import { peaksHouse, type PeaksHouse } from "./peaks-houses";
import {
  URN_SIZE,
  chestnutTree,
  cord,
  cordAt,
  HOOP,
  festivalPole,
  offeringUrn,
  paperLantern,
} from "./peaks-props";
import {
  along,
  bench,
  boulder,
  obsidian,
  steps,
  type Bench,
  type Flight,
} from "./peaks-rock";
import { farCone, lavaField, peaksDome, smokeBanks } from "./peaks-sky";
import { terraceFromBelow } from "./peaks-terrace";
import { candleGroup, waxPlug } from "./peaks-wax";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

function far(c: Ctx, light: PeaksLight) {
  peaksDome(c, light);
  smokeBanks(
    c,
    [
      [560, 150, 1150, 30],
      [1240, 268, 900, 22],
      [2900, 120, 1200, 34],
      [3180, 300, 1000, 24],
      [380, 356, 900, 18],
      [2460, 60, 900, 20],
    ],
    light,
  );
  farCone(
    c,
    { x: 320, foot: HY + 12, w: 980, h: 190, seed: 3, far: 0.6 },
    light,
  );
  farCone(
    c,
    { x: 905, foot: HY + 12, w: 760, h: 132, seed: 7, far: 0.72 },
    light,
  );
  farCone(
    c,
    {
      x: 3330,
      foot: HY + 12,
      w: 1020,
      h: 236,
      seed: 4,
      far: 0.52,
      plume: true,
    },
    light,
  );
  farCone(
    c,
    { x: 2830, foot: HY + 12, w: 680, h: 120, seed: 9, far: 0.74 },
    light,
  );
  lavaField(
    c,
    H,
    [
      { from: 560, to: 400, seed: 2, w: 84 },
      { from: 180, to: -60, seed: 5, w: 60 },
      { from: 3180, to: 3420, seed: 8, w: 92 },
    ],
    light,
  );
}

// ── the slope, from the summit down ──

/**
 * The benches. Each runs down into the one below at both ends, and none is
 * centred on another: rock, not a cake.
 */
const BENCHES: readonly Bench[] = [
  {
    edge: [
      [1610, 432],
      [1690, 384],
      [1840, 352],
      [2140, 346],
      [2330, 356],
      [2500, 392],
      [2570, 436],
    ],
    top: 15,
    wall: 78,
    col: 12,
    seed: 51,
    far: 0.22,
  },
  {
    edge: [
      [1330, 520],
      [1440, 462],
      [1640, 438],
      [2040, 424],
      [2480, 420],
      [2700, 446],
      [2800, 522],
    ],
    top: 20,
    wall: 92,
    col: 14,
    seed: 52,
    far: 0.17,
  },
  {
    edge: [
      [1010, 604],
      [1150, 544],
      [1420, 518],
      [1900, 510],
      [2420, 500],
      [2860, 530],
      [3010, 612],
    ],
    top: 26,
    wall: 104,
    col: 16,
    seed: 53,
    far: 0.12,
  },
  {
    edge: [
      [760, 704],
      [890, 634],
      [1180, 606],
      [1720, 600],
      [2300, 588],
      [2900, 610],
      [3110, 640],
      [3230, 724],
    ],
    top: 32,
    wall: 116,
    col: 19,
    seed: 54,
    far: 0.06,
  },
  {
    edge: [
      [520, 812],
      [640, 744],
      [860, 712],
      [1420, 700],
      [2000, 688],
      [2700, 692],
      [3140, 728],
      [3330, 814],
    ],
    top: 40,
    wall: 132,
    col: 23,
    seed: 55,
    glow: 0.12,
  },
];
const [B5, B4, B3, B2, B1] = BENCHES;
/** The Terrace stands black against the west: no light reaches its face. */
const SUMMIT: PeaksLight = { ...DUSK, sun: PEAKS.basaltLit, dark: 0.68 };

/** On a bench's top at x, `v` of the way back from its edge. */
const on = (b: Bench, x: number, v = 0.3) => along(b.edge, x) - b.top * v;

const oak = PEAKS.wood,
  pine = [92, 104, 92] as [number, number, number],
  rose = [142, 70, 62] as [number, number, number],
  dusk = [88, 86, 112] as [number, number, number];
/** Hearthhollow: nine houses, no two one shape. */
const HOUSES: readonly (Omit<PeaksHouse, "y"> & { on: Bench })[] = [
  {
    on: B3,
    x: 1470,
    s: 88,
    roof: "plum",
    wood: oak,
    gable: false,
    seed: 1,
    far: 0.12,
  },
  {
    on: B3,
    x: 1640,
    s: 82,
    roof: "rust",
    wood: dusk,
    gable: true,
    seed: 2,
    far: 0.12,
  },
  {
    on: B2,
    x: 1130,
    s: 112,
    roof: "slate",
    wood: rose,
    gable: true,
    seed: 3,
    far: 0.06,
  },
  {
    on: B2,
    x: 1330,
    s: 122,
    roof: "rust",
    wood: pine,
    gable: false,
    seed: 4,
    far: 0.06,
  },
  {
    on: B2,
    x: 1545,
    s: 108,
    roof: "honey",
    wood: oak,
    gable: true,
    seed: 5,
    far: 0.06,
  },
  { on: B1, x: 900, s: 150, roof: "honey", wood: dusk, gable: false, seed: 6 },
  { on: B1, x: 1130, s: 140, roof: "brick", wood: pine, gable: true, seed: 7 },
  { on: B1, x: 1372, s: 158, roof: "plum", wood: rose, gable: false, seed: 8 },
  { on: B1, x: 1870, s: 146, roof: "slate", wood: oak, gable: true, seed: 9 },
];

/** The Wax Steps, one flight a bench, from side to side as they climb. */
const FLIGHTS = [
  { top: B1, foot: 818, x: 1610, w: 92, plug: false },
  { top: B2, foot: on(B1, 2230, 0.2), x: 2230, w: 80, plug: true },
  { top: B3, foot: on(B2, 1790, 0.2), x: 1790, w: 68, plug: false },
  { top: B4, foot: on(B3, 2330, 0.2), x: 2330, w: 56, plug: true },
  { top: B5, foot: on(B4, 2090, 0.2), x: 2090, w: 46, plug: true },
] as const;

/** The road in, up from the panel's foot to the first flight. */
function road(c: Ctx, light: PeaksLight) {
  c.beginPath();
  c.rect(0, 796, W, H - 796);
  const mid = (y: number) => 1596 + ((y - 800) / 100) ** 2 * 150,
    half = (y: number) => 74 + ((y - 800) / 100) ** 1.5 * 260;
  grain(c, { x: 0, y: 796, w: W, h: H - 796 }, 2, (x, y) => {
    const d = clamp01((y - 796) / 104);
    const wander = (fbm(x / 130, y / 40, 4, 3) - 0.5) * 60;
    const way = clamp01((half(y) - Math.abs(x - mid(y)) + wander) / 34);
    const n = fbm(x / 90, y / 12, 11, 4);
    const crust = aired(
      light,
      PEAKS.basalt,
      (n - 0.5) * 0.95 - 0.12 - d * 0.16,
      0,
    );
    // Worn ash: two ruts, pale between.
    const u = (x - mid(y)) / half(y);
    const rut = Math.max(0, 1 - Math.abs(Math.abs(u) - 0.42) / 0.12);
    const path = aired(
      light,
      PEAKS.ash,
      0.24 + (n - 0.5) * 0.7 - rut * 0.24 - d * 0.1,
      0,
    );
    const col = crust.map((v, i) => v + (path[i] - v) * way) as typeof crust;
    const grit = (valueNoise(x / 2, y / 1.6, 14) - 0.5) * 16;
    return [
      col[0] + grit,
      col[1] + grit,
      col[2] + grit,
      clamp01((y - 796) / 5) * 255,
    ];
  });
}

/** Broken columns and drifted ash along the lowest wall's foot. */
function rubble(c: Ctx, light: PeaksLight) {
  const r = rng(140);
  // Ash lies along the wall, and is banked up against the first flight's
  // two sides, where nobody treads.
  const ash = (x: number) =>
    797 -
    fbm(x / 70, 4, 141, 3) ** 2 * 34 -
    Math.exp(-(((Math.abs(x - 1610) - 70) / 34) ** 2)) * 15;
  const drift: [number, number][] = [];
  for (let x = 0; x <= W; x += 6) drift.push([x, ash(x)]);
  // Never over the first flight's foot.
  const flight = (x: number) => Math.abs(x - 1610) < 54;
  for (const side of [
    drift.filter(([x]) => x < 1610 && !flight(x)),
    drift.filter(([x]) => x > 1610 && !flight(x)),
  ]) {
    const [first, last] = [side[0], side[side.length - 1]];
    trace(c, [...side, [last[0], 812], [first[0], 812]]);
    grain(
      c,
      { x: first[0], y: 760, w: last[0] - first[0], h: 54 },
      2,
      (x, y) => {
        const n = fbm(x / 60, y / 10, 142, 4);
        const lift = clamp01((800 - y) / 18);
        return [
          ...aired(
            light,
            PEAKS.ashShade,
            (n - 0.5) * 0.7 - 0.3 + lift * 0.3,
            0,
          ),
          clamp01((812 - y) / 12) * 255,
        ];
      },
    );
  }
  for (let i = 0; i < 34; i++) {
    const x = 420 + r() * 2960;
    if (Math.abs(x - 1610) > 105)
      boulder(c, x, 803 + r() * 7, 7 + r() * r() * 17, 150 + i, light);
  }
  for (const [x, s] of [
    [1537, 13],
    [1548, 7],
    [1678, 9],
    [1690, 15],
  ])
    boulder(c, x, 808, s, 190 + s, light);
}

/** The Wish Wall from afar: a cliff hung with small paper lanterns. */
function wishWallFar(c: Ctx, light: PeaksLight) {
  const x0 = 2520,
    x1 = 2830,
    top = 470,
    foot = on(B2, 2670, 0.5);
  const wall: Bench = {
    edge: [
      [x0, top + 22],
      [x0 + 90, top],
      [x1 - 80, top + 4],
      [x1, top + 30],
    ],
    top: 10,
    wall: foot - top - 6,
    col: 16,
    seed: 71,
    far: 0.1,
  };
  bench(c, wall, light);
  // Three cords pegged across the face, the lanterns tied along each.
  const r = rng(72);
  for (let row = 0; row < 3; row++) {
    const y = top + 20 + row * 27;
    for (const [from, to, n] of [
      [x0 + 16 + row * 5, x0 + 156, 5],
      [x0 + 156, x1 - 18 - row * 4, 5],
    ]) {
      const a = [from, y + r() * 4] as const,
        b = [to, y + r() * 4] as const;
      cord(c, a, b, 7, light, { w: 1.3, far: 0.1 });
      for (let i = 0; i < n; i++) {
        const [lx, ly] = cordAt(a, b, 7, (i + 0.3 + r() * 0.4) / n);
        const seed = 700 + row * 20 + i + from;
        paperLantern(c, lx, ly, 20 + r() * 5, seed, light, 0.1);
      }
    }
  }
}

function mid(c: Ctx, light: PeaksLight) {
  // The mount's own flank behind the benches, so no gap shows the field.
  const flank: [number, number][] = [];
  for (let x = 620; x <= 3260; x += 8) {
    const u = Math.abs(x - 2020) / 1400;
    flank.push([
      x,
      330 + clamp01(u) ** 0.8 * 520 + (fbm(x / 60, 2, 41, 3) - 0.5) * 30,
    ]);
  }
  trace(c, [[620, H], ...flank, [3260, H]]);
  grain(c, { x: 620, y: 300, w: 2640, h: H - 300 }, 3, (x, y) => {
    const n = fbm(x / 60, y / 46, 42, 4);
    return [
      ...aired(
        light,
        PEAKS.basaltShade,
        (n - 0.5) * 0.7 - (x - 2090) / 5200,
        0.34 - clamp01((y - 300) / 600) * 0.3,
      ),
      255,
    ];
  });
  terraceFromBelow(
    c,
    { x: 2090, y: 188, w: 500, cliff: 150, seed: 60, far: 0.05 },
    SUMMIT,
  );
  let above: Flight | undefined;
  BENCHES.forEach((b, i) => {
    bench(c, b, light);
    // What stands on this bench, back to front, then the flight below it.
    if (b === B2) wishWallFar(c, light);
    if (b === B3)
      for (const [x, h, s] of [
        [1262, 118, 1],
        [1352, 138, 2],
        [1212, 96, 3],
      ])
        chestnutTree(c, x, on(b, x), h, 80 + s, light, 0.12);
    HOUSES.filter((h) => h.on === b).forEach((h) =>
      peaksHouse(c, { ...h, y: on(b, h.x) }, light),
    );
    candlesOn(c, b, light);
    const f = FLIGHTS[FLIGHTS.length - 1 - i];
    const flight: Flight = {
      x: f.x,
      top: along(b.edge, f.x) - 2,
      foot: f.foot,
      w0: f.w,
      w1: f.w * 1.24,
      n: 7,
      seed: 90 + i,
      far: b.far,
    };
    steps(c, flight, light);
    // The wax over the flight above, whose pool lies on this bench.
    if (above) waxPlug(c, above, light);
    above = f.plug ? { ...flight, seed: 95 + i } : undefined;
  });
  road(c, light);
  rubble(c, light);
  // The festival's bare poles by the first flight, their cords empty.
  const poles: [number, number, number][] = [
    [1476, 812, 214],
    [1752, 812, 214],
    [2060, 806, 196],
    [2370, 806, 190],
  ];
  poles.slice(1).forEach(([x, y, h], i) => {
    const [ax, ay, ah] = poles[i];
    cord(
      c,
      [ax + ah * HOOP.out, ay - ah * HOOP.up],
      [x - h * HOOP.out, y - h * HOOP.up],
      34,
      light,
      { hooks: 5 },
    );
  });
  poles.forEach(([x, y, h]) => festivalPole(c, x, y, h, light));
  candleGroup(c, 2610, 842, 176, 131, light);
  candleGroup(c, 1060, 850, 118, 102, light);
  candleGroup(c, 3050, 856, 214, 107, light);
  obsidian(c, 2790, 826, 120, 111, light);
  obsidian(c, 640, 838, 150, 112, light);
  const r = rng(120);
  for (let i = 0; i < 46; i++) {
    const x = r() * W;
    const y = 822 + r() * 74;
    if (Math.abs(x - 1640) < 150 + (y - 800) * 3) continue;
    boulder(c, x, y, 5 + r() * r() * 30, 130 + i, light);
  }
  // Warm air lies in the hollow.
  bloom(c, 1500, 760, 900, 90, light.haze, 0.16);
  veil(c, 0, W, 840, H, light.shade, 0, 0.34);
}

/** Candles along a bench's rim, clear of its houses and its flight. */
function candlesOn(c: Ctx, b: Bench, light: PeaksLight) {
  const at: readonly [Bench, number, number, number][] = [
    [B5, 1800, 52, 1],
    [B5, 2370, 66, 22],
    [B4, 1730, 80, 3],
    [B4, 2560, 88, 24],
    [B3, 2010, 96, 6],
    [B3, 2150, 60, 8],
    [B3, 2620, 74, 27],
    [B2, 1990, 128, 10],
    [B2, 2420, 84, 29],
    [B2, 2980, 118, 12],
    [B1, 2110, 88, 13],
    [B1, 2470, 156, 34],
    [B1, 2900, 92, 15],
    [B1, 720, 104, 36],
  ];
  for (const [bench, x, s, seed] of at)
    if (bench === b) candleGroup(c, x, on(b, x, 0.15), s, seed, light, b.far);
}

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

export const PEAKS_SET = {
  id: "peaks",
  pictures: {
    "peaks-far": big((c) => far(c, DUSK), true),
    "peaks-mid": big((c) => mid(c, DUSK)),
    "peaks-urn": {
      ...URN_SIZE,
      scale: DEN_SCALE,
      paint: (c) => offeringUrn(c, DUSK),
    },
  },
} satisfies ScenerySet;
