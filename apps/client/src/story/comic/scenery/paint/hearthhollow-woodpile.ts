/**
 * Behind the first house (chapter 6, panel 4) and up in the Chestnut Grove
 * (panel 8a), both close: the woodpile Pyranda hides in, stacked under the
 * eave with the cold square past it; and the trunks of the grove with their
 * leaves and burrs on the ground.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  trace,
  valueNoise,
  veil,
  type Ctx,
  type RGB,
} from "./brush";
import { flagstones, woodpile } from "./hearthhollow-parts";
import { blocksAt, fadeAcross, peaksHouse } from "./peaks-houses";
import {
  DUSK,
  PEAKS,
  ROOFS,
  aired,
  peaksShade,
  type PeaksLight,
} from "./peaks-light";
import {
  chestnutTree,
  festivalPole,
  leafBalls,
  type LeafBall,
} from "./peaks-props";
import { bench, boulder, type Bench } from "./peaks-rock";
import { farCone, lavaField, peaksDome, smokeBanks } from "./peaks-sky";
import { candleGroup } from "./peaks-wax";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

function skyAndField(c: Ctx, light: PeaksLight) {
  peaksDome(c, light);
  smokeBanks(
    c,
    [
      [1500, 150, 900, 26],
      [2300, 260, 800, 20],
      [700, 90, 900, 24],
    ],
    light,
    21,
  );
  farCone(
    c,
    { x: 1620, foot: HY + 12, w: 820, h: 170, seed: 6, far: 0.62 },
    light,
  );
  farCone(
    c,
    { x: 2900, foot: HY + 12, w: 900, h: 210, seed: 9, far: 0.56 },
    light,
  );
  lavaField(c, H, [], light);
}

/** The house's side wall, near: the pile leans on it, an eave over both. */
function sideWall(c: Ctx, x0: number, foot: number, light: PeaksLight) {
  c.beginPath();
  c.rect(x0, 90, W - x0 + 20, foot - 90);
  grain(c, { x: x0, y: 90, w: W - x0, h: foot - 90 }, 1.6, (x, y) => [
    ...blocksAt(
      x,
      y,
      54,
      611,
      0.12 -
        ((x - x0) / 1900) * 0.3 -
        clamp01(1 - (y - 90) / 130) * 0.5 -
        clamp01((y - foot + 60) / 60) * 0.2,
      light,
      0,
    ),
    255,
  ]);
  c.beginPath();
  c.rect(x0, 90, W - x0 + 20, foot - 90);
  ink(c, 3, 0.85);
  // The eave's underside: tile ends over a board, wax hung along it.
  const size = 74;
  for (let x = x0 - 60, i = 0; x < W; x += size, i++) {
    c.beginPath();
    c.moveTo(x, -10);
    c.lineTo(x, 84);
    c.quadraticCurveTo(x + size / 2, 140, x + size, 84);
    c.lineTo(x + size, -10);
    c.closePath();
    const k = 0.2 - (x - x0) / 6200 + (hash01(i, 612) - 0.5) * 0.22;
    const g = c.createLinearGradient(x, 0, x + size, 0);
    g.addColorStop(0, css(aired(light, ROOFS.brick, k + 0.1)));
    g.addColorStop(1, css(aired(light, ROOFS.brick, k - 0.24)));
    c.fillStyle = g;
    c.fill();
    ink(c, 2.6, 0.82);
  }
}

function pile(c: Ctx, light: PeaksLight) {
  const foot = 668;
  // The square past the corner: ground, two cold houses, a bare pole.
  flagstones(c, 620, light, 621);
  const back: Bench = {
    edge: [
      [-20, 560],
      [500, 520],
      [1200, 510],
      [1840, 540],
    ],
    top: 26,
    wall: 120,
    col: 26,
    seed: 622,
    far: 0.14,
  };
  bench(c, back, light);
  flagstones(c, 634, light, 621);
  peaksHouse(
    c,
    {
      x: 520,
      y: 640,
      s: 300,
      roof: "plum",
      wood: [88, 86, 112],
      gable: true,
      seed: 623,
      far: 0.08,
    },
    light,
  );
  peaksHouse(
    c,
    {
      x: 1010,
      y: 636,
      s: 320,
      roof: "honey",
      wood: PEAKS.wood,
      gable: false,
      seed: 624,
      far: 0.08,
    },
    light,
  );
  festivalPole(c, 1360, 662, 420, light, 0.04);
  candleGroup(c, 1250, 668, 110, 625, light, 0.04);
  sideWall(c, 1500, foot, light);
  peaksShade(c, (g) => g.fillRect(1500, foot - 6, W - 1500, 60), 0.4, 16);
  woodpile(c, { x: 1980, y: 742, w: 860, rows: 6, r: 45, seed: 630 }, light);
  // A chopping block and its axe, and what fell off it.
  chopping(c, 2660, 770, 120, light);
  const r = rng(640);
  for (let i = 0; i < 26; i++)
    chip(
      c,
      1500 + r() * 1400,
      772 + r() * 90,
      8 + r() * 15,
      r() * Math.PI,
      light,
    );
  veil(c, 0, W, 820, H, light.shade, 0, 0.38);
}

/** A stump, the axe left in it. */
function chopping(c: Ctx, x: number, y: number, s: number, light: PeaksLight) {
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + s * 0.2, y, s * 0.85, s * 0.16, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.55,
    8,
  );
  const side = () => {
    c.beginPath();
    c.moveTo(x - s * 0.5, y - s * 0.62);
    c.lineTo(x - s * 0.6, y - s * 0.04);
    c.quadraticCurveTo(x, y + s * 0.18, x + s * 0.6, y - s * 0.04);
    c.lineTo(x + s * 0.5, y - s * 0.62);
    c.closePath();
  };
  side();
  grain(
    c,
    { x: x - s * 0.62, y: y - s * 0.7, w: s * 1.24, h: s * 0.9 },
    1.4,
    (tx, ty) => [
      ...aired(
        light,
        PEAKS.bark,
        0.2 - ((tx - x) / s) * 0.5 + (fbm(tx / 7, ty / 50, 641, 3) - 0.5) * 0.9,
        0,
      ),
      255,
    ],
  );
  side();
  ink(c, 2.8, 0.85);
  c.beginPath();
  c.ellipse(x, y - s * 0.62, s * 0.5, s * 0.15, 0, 0, Math.PI * 2);
  grain(
    c,
    { x: x - s / 2, y: y - s * 0.8, w: s, h: s * 0.4 },
    1.3,
    (tx, ty) => {
      const q = Math.hypot(tx - x, (ty - y + s * 0.62) * 3.3) / (s * 0.5);
      return [
        ...aired(
          light,
          mix(PEAKS.woodLit, PEAKS.wax, 0.4),
          Math.sin(q * 24 + fbm(tx / 12, ty / 6, 642, 2) * 4) * 0.1 + 0.08,
          0,
        ),
        255,
      ];
    },
  );
  c.beginPath();
  c.ellipse(x, y - s * 0.62, s * 0.5, s * 0.15, 0, 0, Math.PI * 2);
  ink(c, 2.4, 0.85);
  // The axe: its edge sunk in the wood, its haft leaning back.
  c.save();
  c.translate(x - s * 0.02, y - s * 0.62);
  c.rotate(0.5);
  c.beginPath();
  c.roundRect(-s * 0.045, -s * 1.16, s * 0.09, s * 1.02, s * 0.04);
  c.fillStyle = css(aired(light, PEAKS.woodLit, 0.2));
  c.fill();
  ink(c, 2.4, 0.85);
  trace(c, [
    [-s * 0.09, -s * 0.36],
    [s * 0.12, -s * 0.36],
    [s * 0.17, s * 0.02],
    [-s * 0.16, s * 0.04],
  ]);
  c.fillStyle = css(aired(light, PEAKS.ironLit, 0.16));
  c.fill();
  ink(c, 2.4, 0.85);
  c.restore();
}

function chip(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  turn: number,
  light: PeaksLight,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, 0.5);
  c.rotate(turn);
  trace(c, [
    [-s, -s * 0.24],
    [s * 0.7, -s * 0.34],
    [s, s * 0.2],
    [-s * 0.8, s * 0.3],
  ]);
  c.fillStyle = css(
    aired(
      light,
      mix(PEAKS.woodLit, PEAKS.wax, 0.4),
      hash01(x, 651) * 0.2 - 0.04,
    ),
  );
  c.fill();
  ink(c, 1.5, 0.7);
  c.restore();
}

// ── the grove ──

/** Warm earth under leaves, from `top` down. */
function leafFloor(c: Ctx, top: number, light: PeaksLight) {
  const rim: [number, number][] = [];
  for (let x = 0; x <= W; x += 8)
    rim.push([x, top + (fbm(x / 120, 3, 661, 3) - 0.5) * 26]);
  trace(c, [...rim, [W, H], [0, H]]);
  grain(c, { x: 0, y: top - 20, w: W, h: H - top + 20 }, 1.8, (x, y) => {
    const depth = clamp01((y - top) / (H - top));
    const z = 0.35 + depth;
    const n = fbm(x / (60 * z), y / (13 * z), 662, 4);
    const crumbs = (valueNoise(x / 2.2, y / 1.7, 663) - 0.5) * 0.14;
    const rust = clamp01((fbm(x / (150 * z), y / (34 * z), 664, 3) - 0.46) * 3);
    const earth = mix(PEAKS.bark, PEAKS.ashShade, 0.4);
    const col = mix(earth, PEAKS.leaf, rust * 0.42);
    return [
      ...aired(light, col, (n - 0.5) * 0.7 - depth * 0.1 + crumbs, 0),
      255,
    ];
  });
}

/** A near trunk, off the top of the panel. */
function trunk(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + w * 0.7, y, w * 1.5, w * 0.17, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.5,
    w * 0.08,
  );
  const lean = (hash01(seed, 1) - 0.5) * w * 0.9;
  const shape = () => {
    c.beginPath();
    c.moveTo(x - w * 1.05, y + w * 0.06);
    c.quadraticCurveTo(x - w * 0.5, y - w * 0.3, x - w * 0.46, y - w * 1.3);
    c.quadraticCurveTo(x - w * 0.44, y - w * 3, x - w * 0.42 + lean, -20);
    c.lineTo(x + w * 0.4 + lean, -20);
    c.quadraticCurveTo(x + w * 0.42, y - w * 3, x + w * 0.46, y - w * 1.2);
    c.quadraticCurveTo(x + w * 0.52, y - w * 0.3, x + w * 1.1, y + w * 0.05);
    c.quadraticCurveTo(x + w * 0.5, y - w * 0.04, x + w * 0.2, y + w * 0.09);
    c.quadraticCurveTo(x - w * 0.4, y - w * 0.05, x - w * 1.05, y + w * 0.06);
    c.closePath();
  };
  shape();
  grain(
    c,
    {
      x: x - w * 1.2,
      y: -20,
      w: w * 2.4 + Math.abs(lean),
      h: y + w * 0.2 + 20,
    },
    1.6,
    (tx, ty) => {
      const u = (tx - x - lean * clamp01(1 - ty / y)) / w;
      // Chestnut bark: long ridges that wind a little round the trunk.
      const ridge = fbm(u * 9 + ty / 260, ty / 150, seed, 4);
      const crack = ridge < 0.4 ? (0.4 - ridge) * 3.4 : 0;
      return [
        ...aired(
          light,
          mix(PEAKS.bark, PEAKS.wood, 0.36),
          0.2 - u * 0.66 - crack + (ridge - 0.5) * 0.5,
          far,
        ),
        255,
      ];
    },
  );
  shape();
  ink(c, 3, 0.85 * (1 - far));
}

/** What lies under a small thing on the ground: its shade, to the right. */
const under = (c: Ctx, x: number, y: number, r: number) =>
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + r * 0.3, y, r * 1.2, r * 0.3, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.5,
    3,
  );

/** A chestnut: a brown drop with a pale foot, lying on its side. */
function chestnut(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  turn: number,
  light: PeaksLight,
) {
  under(c, x, y + r * 0.6, r);
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  const nut = () => {
    c.beginPath();
    c.moveTo(0, -r * 1.12);
    c.bezierCurveTo(r * 0.5, -r * 0.8, r * 1.1, -r * 0.3, r * 0.86, r * 0.4);
    c.quadraticCurveTo(0, r * 0.92, -r * 0.86, r * 0.4);
    c.bezierCurveTo(-r * 1.1, -r * 0.3, -r * 0.5, -r * 0.8, 0, -r * 1.12);
    c.closePath();
  };
  nut();
  c.fillStyle = fadeAcross(c, -r, r, [136, 66, 38], light);
  c.fill();
  c.save();
  c.clip();
  c.beginPath();
  c.ellipse(0, r * 0.66, r * 1.1, r * 0.42, 0, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.wax, -0.16));
  c.fill();
  c.restore();
  nut();
  ink(c, Math.min(2.2, 1 + r / 16), 0.85);
  c.beginPath();
  c.moveTo(-r * 0.5, -r * 0.1);
  c.quadraticCurveTo(-r * 0.46, -r * 0.5, -r * 0.16, -r * 0.72);
  c.lineCap = "round";
  c.lineWidth = pen(Math.max(1.6, r * 0.16));
  c.strokeStyle = css(PEAKS.waxLit, 0.6);
  c.stroke();
  c.restore();
}

/** An empty burr: a ball of spines, split open like a bowl. */
function burr(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  seed: number,
  light: PeaksLight,
) {
  under(c, x, y + r * 0.5, r * 1.1);
  const husk: RGB = [156, 122, 64];
  const spines = (from: number, to: number, n: number, reach: number) => {
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = from + ((to - from) * i) / n;
      const long = reach * (0.84 + hash01(i, seed) * 0.34);
      c.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.6);
      c.lineTo(x + Math.cos(a) * r * long, y + Math.sin(a) * r * long * 0.86);
    }
  };
  // The bowl: its spined outside below, its pale lining above, a jagged lip.
  spines(-0.1, Math.PI + 0.1, 22, 1.24);
  ink(c, 2.6, 0.8);
  spines(-0.1, Math.PI + 0.1, 22, 1.18);
  c.lineWidth = pen(1.5);
  c.strokeStyle = css(aired(light, husk, 0.3));
  c.stroke();
  const lip: [number, number][] = [];
  for (let i = 0; i <= 8; i++)
    lip.push([x - r * 0.94 + (i / 8) * r * 1.88, y - r * (i % 2 ? 0.44 : 0.1)]);
  c.beginPath();
  c.moveTo(...lip[0]);
  lip.slice(1).forEach((p) => c.lineTo(...p));
  c.bezierCurveTo(x + r, y + r * 0.96, x - r, y + r * 0.96, ...lip[0]);
  c.closePath();
  c.fillStyle = fadeAcross(c, x - r, x + r, husk, light);
  c.fill();
  ink(c, 2, 0.82);
  spines(0.35, Math.PI - 0.35, 9, 0.98);
  ink(c, 1.2, 0.5);
}

/** A fallen leaf, long and toothless at this size, lying flat. */
export function fallen(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  light: PeaksLight,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, 0.45);
  c.rotate(hash01(seed, 1) * Math.PI * 2);
  c.beginPath();
  c.moveTo(-s, 0);
  c.quadraticCurveTo(-s * 0.1, -s * 0.62, s, 0);
  c.quadraticCurveTo(-s * 0.1, s * 0.62, -s, 0);
  c.closePath();
  const col = [PEAKS.leaf, PEAKS.leafLit, PEAKS.leafDeep][
    Math.floor(hash01(seed, 2) * 3)
  ];
  c.fillStyle = css(aired(light, col, (hash01(seed, 3) - 0.5) * 0.3));
  c.fill();
  ink(c, 1.5, 0.6);
  c.beginPath();
  c.moveTo(-s * 1.2, 0);
  c.lineTo(s * 0.7, 0);
  ink(c, 1.1, 0.45);
  c.restore();
}

/** The boughs over the top of the panel, between the near trunks. */
function canopy(c: Ctx, light: PeaksLight) {
  const r = rng(671);
  // Each bough: where along the top, how wide, how far it hangs.
  for (const [x, wide, deep] of [
    [60, 420, 150],
    [520, 480, 120],
    [1060, 640, 176],
    [1620, 420, 92],
    [2080, 460, 104],
    [2650, 660, 180],
    [3180, 480, 128],
    [3560, 380, 150],
  ]) {
    const balls: LeafBall[] = [];
    for (let i = 0; i < 9; i++) {
      const u = i / 8 - 0.5;
      balls.push({ x: x + u * wide * 1.1, y: -8, r: 60 });
      const hang = deep * (1 - (2 * u) ** 2) + 12;
      balls.push({
        x: x + u * wide,
        y: hang * 0.42 - 26 + r() * 22,
        r: 56 + r() * 26,
      });
      balls.push({
        x: x + u * wide * 0.8,
        y: hang * 0.8 - 34,
        r: 46 + r() * 22,
      });
    }
    leafBalls(
      c,
      balls,
      { cx: x, cy: deep * 0.2, h: 560, n: 760, line: 2.6, r },
      light,
    );
  }
}

/** The lowest the near trunks' roots reach. */
const TRUNK_FOOT = 728;

/** What fell, back to front: smaller the farther back it lies. */
function litter() {
  const r = rng(680);
  return Array.from({ length: 640 }, (_, i) => {
    const x = 60 + r() * (W - 120),
      y = 652 + r() * 230,
      near = 0.42 + (y - 652) / 270,
      seed = 700 + i;
    const draw = (c: Ctx, light: PeaksLight) => {
      if (i % 64 === 0) burr(c, x, y, 19 * near, seed, light);
      else if (i % 40 === 0)
        chestnut(c, x, y, 13 * near, 1.2 + hash01(seed, 4) * 1.2, light);
      else fallen(c, x, y, 19 * near, seed, light);
    };
    return { y, draw };
  }).sort((a, b) => a.y - b.y);
}

function grove(c: Ctx, light: PeaksLight) {
  leafFloor(c, 604, light);
  // The wood goes on behind them, crown against crown, in the haze.
  for (const [row, y, h, far] of [
    [0, 598, 110, 0.72],
    [1, 604, 140, 0.6],
  ])
    for (let i = 0; i < 40; i++)
      chestnutTree(
        c,
        -40 + i * 94 + row * 47 + (hash01(i, 670 + row) - 0.5) * 50,
        y + hash01(i, 672 + row) * 6,
        h * (0.8 + hash01(i, 674 + row) * 0.4),
        900 + row * 50 + i,
        light,
        far,
      );
  // The shelf's trees behind, in clumps, the farther ones in more haze.
  const trees: [number, number, number, number][] = [
    [150, 612, 260, 0.36],
    [360, 620, 330, 0.24],
    [700, 610, 230, 0.4],
    [840, 616, 300, 0.3],
    [1330, 608, 210, 0.44],
    [1470, 616, 290, 0.32],
    [1900, 606, 180, 0.5],
    [2030, 610, 220, 0.42],
    [2330, 620, 340, 0.24],
    [2520, 610, 230, 0.4],
    [2960, 616, 300, 0.3],
    [3130, 608, 220, 0.44],
    [3430, 620, 330, 0.24],
  ];
  trees.forEach(([x, y, h, far], i) =>
    chestnutTree(c, x, y, h, 681 + i, light, far),
  );
  bloom(c, W / 2, 606, W * 0.6, 34, light.haze, 0.2);
  leafFloor(c, 640, light);
  const lying = litter();
  // What lies behind the trunks' feet, the trunks, then what lies before.
  lying.filter((l) => l.y < TRUNK_FOOT).forEach((l) => l.draw(c, light));
  trunk(c, 1010, 690, 120, 690, light, 0.06);
  trunk(c, 2700, 700, 136, 691, light, 0.04);
  trunk(c, 330, 704, 150, 692, light);
  trunk(c, 3350, 690, 128, 693, light, 0.04);
  boulder(c, 2470, 716, 48, 694, light);
  boulder(c, 1240, 712, 34, 695, light);
  lying.filter((l) => l.y >= TRUNK_FOOT).forEach((l) => l.draw(c, light));
  canopy(c, light);
  veil(c, 0, W, 820, H, light.shade, 0, 0.36);
}

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

const LOGS = { w: 570, h: 200 } as const;
export const COUNTED = { w: 700, h: 220 } as const;
/** Pyranda's chestnuts, laid in rows to be counted: forty-six of them. */
export function counted(c: Ctx, light: PeaksLight) {
  let id = 0;
  [11, 12, 11, 12].forEach((n, row) => {
    const near = 0.8 + row * 0.12,
      y = 40 + row * 42 + row * row * 3,
      gap = 50 * near;
    for (let i = 0; i < n; i++, id++)
      chestnut(
        c,
        COUNTED.w / 2 + (i - (n - 1) / 2) * gap + (hash01(id, 661) - 0.5) * 9,
        y + (hash01(id, 662) - 0.5) * 8,
        23 * near,
        (hash01(id, 663) - 0.5) * 0.9,
        light,
      );
  });
}

export const HEARTHHOLLOW_WOODPILE_SET = {
  id: "hearthhollow-woodpile",
  pictures: {
    "hearthhollow-dusk": big((c) => skyAndField(c, DUSK), true),
    "hearthhollow-woodpile": big((c) => pile(c, DUSK)),
    "hearthhollow-grove": big((c) => grove(c, DUSK)),
    "hearthhollow-chestnuts": { ...COUNTED, paint: (c) => counted(c, DUSK) },
    // The pile's front row, a prop: whoever hides in the pile is behind it.
    "hearthhollow-logs": {
      ...LOGS,
      paint: (c) =>
        woodpile(
          c,
          { x: 270, y: 166, w: 500, rows: 2, r: 45, seed: 655 },
          DUSK,
        ),
    },
  },
} satisfies ScenerySet;
