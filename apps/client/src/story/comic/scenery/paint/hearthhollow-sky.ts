/**
 * The sky over Hearthhollow (chapter 6): looked up at between the chimneys
 * from the soup kitchen's step (panel 3), and the storm that stands up on
 * the northern horizon behind the festival (panel 18), with its two forks
 * apart, so each can strike when the panel says.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hex,
  mix,
  pen,
  texture,
  valueNoise,
  veil,
  type Ctx,
  type RGB,
} from "./brush";
import { peaksHouse, type PeaksHouse } from "./peaks-houses";
import { DUSK, PEAKS, aired, type PeaksLight } from "./peaks-light";
import { bench, boulder } from "./peaks-rock";
import { peaksDome, smokeBanks } from "./peaks-sky";
import { candleGroup } from "./peaks-wax";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
const GROUND = 786;

// ── looking up between the chimneys ──

/** The sky alone, its glow low behind the roofs. */
function sky(c: Ctx, light: PeaksLight) {
  peaksDome(c, light, H * 0.92);
  smokeBanks(
    c,
    [
      [1150, 150, 900, 26],
      [2420, 270, 1000, 30],
      [1700, 420, 1200, 26],
    ],
    light,
    71,
  );
}

/** Farther pair first; every chimney on the side toward the gap. */
const ROOFS: readonly PeaksHouse[] = [
  {
    x: 1210,
    y: GROUND + 10,
    s: 330,
    roof: "slate",
    wood: PEAKS.wood,
    gable: true,
    seed: 903,
    far: 0.1,
  },
  {
    x: 2420,
    y: GROUND + 10,
    s: 330,
    roof: "honey",
    wood: PEAKS.wood,
    gable: false,
    seed: 904,
    far: 0.1,
  },
  {
    x: 700,
    y: GROUND + 40,
    s: 540,
    roof: "rust",
    wood: PEAKS.wood,
    gable: false,
    seed: 901,
  },
  {
    x: 2900,
    y: GROUND + 40,
    s: 540,
    roof: "plum",
    wood: PEAKS.wood,
    gable: true,
    seed: 902,
  },
];

function roofs(c: Ctx, light: PeaksLight) {
  bench(
    c,
    {
      edge: [
        [-20, 690],
        [1400, 676],
        [2200, 676],
        [3620, 690],
      ],
      top: 24,
      wall: 120,
      col: 24,
      seed: 911,
      far: 0.16,
    },
    light,
  );
  c.beginPath();
  c.rect(0, GROUND, W, H - GROUND);
  grain(c, { x: 0, y: GROUND, w: W, h: H - GROUND }, 1.7, (x, y) => {
    const d = (y - GROUND) / (H - GROUND);
    const n = fbm(x / (70 + d * 60), y / (7 + d * 7), 912, 4);
    const grit = (valueNoise(x / 2.3, y / 1.8, 913) - 0.5) * 0.13;
    return [...aired(light, PEAKS.ash, (n - 0.5) * 0.9 + grit - 0.08), 255];
  });
  ROOFS.forEach((h) => peaksHouse(c, h, light));
  candleGroup(c, 1480, GROUND + 26, 96, 914, light);
  for (let i = 0; i < 16; i++)
    boulder(
      c,
      1080 + hash01(i, 915) * 1440,
      GROUND + 14 + hash01(i, 916) * 84,
      4 + hash01(i, 917) ** 2 * 11,
      918 + i,
      light,
    );
  veil(c, 0, W, 840, H, light.shade, 0, 0.32);
}

// ── the storm to the north ──

const STORM = {
  crown: hex("#8d86b4"),
  body: hex("#3c3863"),
  base: hex("#16142c"),
} satisfies Record<string, RGB>;

/** A wall of storm cloud on the horizon, tallest to the right. */
function stormWall(c: Ctx) {
  /** The cloud's top at x: towers on towers. */
  const top = (x: number) => {
    const u = x / W;
    const rise = 90 + 270 * clamp01(u * 1.15) ** 0.8;
    return (
      HY -
      rise -
      (fbm(x / 330, 1, 921, 3) - 0.5) * 210 -
      Math.abs(valueNoise(x / 74, 2, 922) - 0.5) * 70
    );
  };
  texture(c, 0, 0, W, HY + 60, 2.4, (x, y) => {
    // Billows: rounded lumps, each lit on its upper left.
    const lump = (px: number, py: number) =>
      Math.abs(fbm(px / 150, py / 105, 923, 4) - 0.5) * 2;
    const n = lump(x, y);
    const turn = (lump(x - 9, y - 9) - n) * 3.4;
    const edge = (y - top(x)) / 26 + (n - 0.3) * 1.6;
    const a = clamp01(edge) * clamp01((HY + 60 - y) / 60);
    if (a <= 0) return [0, 0, 0, 0];
    const down = clamp01((y - top(x)) / Math.max(1, HY - top(x)));
    let col = mix(STORM.crown, STORM.body, clamp01(down * 2.2 + 0.24));
    col = mix(col, STORM.base, clamp01(down * 1.5 - 0.5));
    col = mix(
      col,
      turn < 0 ? STORM.crown : STORM.base,
      clamp01(Math.abs(turn)) * 0.6 * (1 - down * 0.6),
    );
    return [...col, a * 244];
  });
}

/** The two forks: far off, in the gaps between the village's roofs. */
const FORKS = {
  gold: { x: 1376, y: 150, seed: 931, glow: hex("#ffd65b") },
  blue: { x: 2196, y: 150, seed: 947, glow: hex("#7fb6ff") },
} as const;

/** One fork, out of the cloud and down behind the roofs. */
function fork(
  c: Ctx,
  { x: left, y: head, seed, glow }: (typeof FORKS)[keyof typeof FORKS],
) {
  const w = 300,
    h = 400;
  c.save();
  c.translate(left - w / 2, head);
  type Arm = { pts: [number, number][]; k: number };
  const run = (
    x: number,
    y: number,
    dx: number,
    to: number,
    k: number,
    s: number,
  ): Arm => {
    const n = Math.max(4, Math.round((to - y) / 26));
    const pts: [number, number][] = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const jag = i === 0 ? 0 : (hash01(i, s) - 0.5) * 44 * k ** 0.5;
      return [x + dx * t + jag, y + (to - y) * t];
    });
    return { pts, k };
  };
  const trunk = run(
    w * 0.5,
    10,
    w * (hash01(seed, 1) - 0.5) * 0.3,
    h - 14,
    1,
    seed,
  );
  const arms = [3, 6, 9].flatMap((i, j) => {
    const p = trunk.pts[i];
    if (!p) return [];
    const e = j % 2 ? 1 : -1;
    return [
      run(
        ...p,
        e * (60 + j * 8),
        Math.min(h - 40, p[1] + 110),
        0.5,
        seed + 20 + j,
      ),
    ];
  });
  bloom(c, w / 2, h * 0.3, w * 0.9, h * 0.6, glow, 0.42);
  // The glow, then the white heart, thinner to each end.
  for (const [wide, a, col] of [
    [30, 0.2, glow],
    [15, 0.7, glow],
    [6.6, 1, mix(glow, [255, 255, 255], 0.8)],
  ] as const)
    for (const { pts, k } of [...arms, trunk])
      for (let i = 1; i < pts.length; i++) {
        c.beginPath();
        c.moveTo(...pts[i - 1]);
        c.lineTo(...pts[i]);
        c.lineCap = "round";
        c.lineWidth = pen(wide * k * (1 - (i / pts.length) * 0.55));
        c.strokeStyle = css(col, a);
        c.stroke();
      }
  c.restore();
}

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

export const HEARTHHOLLOW_SKY_SET = {
  id: "hearthhollow-sky",
  pictures: {
    "hearthhollow-sky-up": big((c) => sky(c, DUSK), true),
    "hearthhollow-sky-roofs": big((c) => roofs(c, DUSK)),
    "hearthhollow-storm": big(stormWall),
    "hearthhollow-fork-gold": big((c) => fork(c, FORKS.gold)),
    "hearthhollow-fork-blue": big((c) => fork(c, FORKS.blue)),
  },
} satisfies ScenerySet;
