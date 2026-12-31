/**
 * Sandstorm Canyon at dusk (chapter 6, panels 5, 5a and 6): the court's own
 * red sandstone in bands, hoodoos under their cap rocks, rippled sand with
 * pebbles, dry scrub and a cactus or two (courts/sandstorm-canyon.ts), seen
 * from the canyon floor in Candlewax Peaks' last light.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  fbm,
  grain,
  hex,
  ink,
  mix,
  rng,
  trace,
  valueNoise,
  veil,
  type Ctx,
  type RGB,
} from "./brush";
import { saguaro, skull, tuft } from "./sandstorm-props";
import {
  hoodoo,
  mass,
  rock,
  sandstoneAt,
  talus,
  type Mass,
} from "./sandstorm-rock";
import { DUSK, aired, peaksShade, type PeaksLight } from "./peaks-light";
import { peaksDome, smokeBanks } from "./peaks-sky";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** Where the walls meet the sand. */
const FLOOR = 640;

/** The court's sand. */
const SAND: RGB = hex("#c08d64");
const DRIFT: RGB = hex("#d8bd99");

function sand(c: Ctx, light: PeaksLight) {
  c.beginPath();
  c.rect(0, FLOOR - 10, W, H - FLOOR + 10);
  grain(c, { x: 0, y: FLOOR - 10, w: W, h: H - FLOOR + 10 }, 1.7, (x, y) => {
    // Ripples in the ground's own plane: closer together the farther off.
    const z = 120 / (y - HY + 1);
    const gx = (x - W / 2) * z,
      gy = z * 640;
    const warp = fbm(gx / 90, gy / 60, 911, 3) * 9;
    const wave = Math.sin(gy * 0.62 + gx * 0.05 + warp);
    const fade = clamp01((y - FLOOR) / 90);
    const drift = clamp01((fbm(gx / 240, gy / 60, 912, 3) - 0.46) * 5);
    const n = fbm(x / 120, y / 26, 913, 4);
    const grit = (valueNoise(x / 2.2, y / 1.7, 914) - 0.5) * 0.12;
    const k =
      0.02 + wave * 0.16 * fade + (n - 0.5) * 0.36 + grit - (1 - fade) * 0.14;
    return [
      ...aired(light, mix(SAND, DRIFT, drift * 0.6), k, 0.12 * (1 - fade)),
      255,
    ];
  });
}

// ── the pictures ──

function far(c: Ctx, light: PeaksLight) {
  peaksDome(c, light);
  smokeBanks(
    c,
    [
      [900, 130, 1000, 24],
      [2100, 230, 860, 20],
      [2900, 90, 900, 24],
    ],
    light,
    41,
  );
  mass(
    c,
    {
      top: [
        [700, 470],
        [900, 420],
        [930, 372],
        [1240, 366],
        [1280, 424],
        [1520, 452],
        [1740, 456],
        [1770, 404],
        [1960, 398],
        [1996, 452],
        [2220, 446],
        [2250, 344],
        [2560, 338],
        [2610, 420],
        [2980, 452],
      ],
      foot: FLOOR,
      band: 17,
      relief: 130,
      seed: 921,
      k: 0,
      far: 0.52,
    },
    light,
  );
  bloom(c, W / 2, FLOOR - 40, W * 0.5, 110, light.haze, 0.4);
}

const WEST: Mass = {
  top: [
    [-30, 60],
    [330, 74],
    [372, 168],
    [600, 184],
    [632, 306],
    [830, 330],
    [866, 452],
    [1010, 480],
    [1040, 590],
    [1110, 640],
  ],
  foot: FLOOR + 14,
  band: 34,
  relief: 180,
  seed: 922,
  k: -0.16,
  far: 0.03,
};
const EAST: Mass = {
  top: [
    [2480, 640],
    [2560, 566],
    [2600, 440],
    [2790, 420],
    [2830, 272],
    [3060, 250],
    [3096, 120],
    [3360, 104],
    [3400, 40],
    [3630, 34],
  ],
  foot: FLOOR + 14,
  band: 34,
  relief: 180,
  seed: 923,
  k: 0.12,
  far: 0.03,
};

function mid(c: Ctx, light: PeaksLight) {
  sand(c, light);
  mass(c, WEST, light);
  mass(c, EAST, light);
  // The west wall stands between the sand and the sun: its shade lies long.
  peaksShade(
    c,
    (g) => {
      trace(g, [
        [-40, FLOOR + 8],
        [1110, FLOOR + 8],
        [1500, FLOOR + 40],
        [900, FLOOR + 110],
        [-40, FLOOR + 150],
      ]);
      g.fill();
    },
    0.34,
    16,
  );
  talus(c, 30, 1090, FLOOR + 12, 930, light, 0);
  talus(c, 2500, 3580, FLOOR + 12, 990, light, 0);
  hoodoo(c, 1190, 668, 330, 941, light, 0.05);
  hoodoo(c, 1096, 680, 200, 942, light, 0.03);
  hoodoo(c, 2440, 674, 380, 943, light, 0.03);
  hoodoo(c, 2570, 692, 210, 944, light);
  saguaro(c, 3010, 716, 250, light);
  saguaro(c, 640, 706, 190, light);
  skull(c, 860, 772, 44, light);
  const r = rng(950);
  for (let i = 0; i < 40; i++)
    rock(c, r() * W, 690 + r() * 190, 3 + r() * r() * 13, 951 + i, light);
  for (const [x, y, s] of [
    [1350, 704, 40],
    [2230, 716, 46],
    [540, 780, 64],
    [2790, 792, 66],
    [3260, 760, 56],
    [1690, 690, 30],
    [980, 842, 74],
  ])
    tuft(c, x, y, s, x, light);
  veil(c, 0, W, 820, H, light.shade, 0, 0.38);
}

/** A flat-topped slab to stand on (panel 6), its foot on the picture's. */
const ROCK = { w: 620, h: 250 } as const;
function standingRock(c: Ctx, light: PeaksLight) {
  const { w, h } = ROCK;
  const foot = h - 26;
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(w / 2 + 34, foot, w * 0.42, 17, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.55,
    8,
  );
  const front = () =>
    trace(c, [
      [64, 62],
      [38, 120],
      [52, foot - 8],
      [150, foot + 6],
      [330, foot],
      [500, foot + 7],
      [570, foot - 14],
      [584, 128],
      [548, 60],
      [400, 78],
      [220, 82],
    ]);
  front();
  grain(c, { x: 30, y: 50, w: 570, h }, 1.4, (x, y) => [
    ...sandstoneAt(
      x,
      y,
      { band: 38, relief: 110, seed: 961, k: 0.06 - (x / w - 0.5) * 0.5 },
      light,
      0,
    ),
    255,
  ]);
  front();
  ink(c, 3, 0.85);
  const top = () =>
    trace(c, [
      [64, 62],
      [130, 34],
      [330, 22],
      [490, 32],
      [548, 60],
      [400, 78],
      [220, 82],
    ]);
  top();
  grain(c, { x: 60, y: 20, w: 490, h: 66 }, 1.4, (x, y) => [
    ...aired(
      light,
      hex("#cf9466"),
      0.3 - (x / w - 0.5) * 0.2 + (fbm(x / 34, y / 7, 962, 3) - 0.5) * 0.5,
    ),
    255,
  ]);
  top();
  ink(c, 2.6, 0.8);
}

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

export const SANDSTORM_SET = {
  id: "sandstorm",
  pictures: {
    "sandstorm-far": big((c) => far(c, DUSK), true),
    "sandstorm-mid": big((c) => mid(c, DUSK)),
    "sandstorm-rock": { ...ROCK, paint: (c) => standingRock(c, DUSK) },
  },
} satisfies ScenerySet;
