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
  css,
  fbm,
  grain,
  hash01,
  hex,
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
import { DUSK, PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";
import { peaksDome, smokeBanks } from "./peaks-sky";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** Where the walls meet the sand. */
const FLOOR = 640;

/** The court's sand and sandstone. */
const SAND: RGB = hex("#c08d64");
const DRIFT: RGB = hex("#d8bd99");
const BANDS: readonly RGB[] = [
  "#9b4a2b",
  "#b65f38",
  "#8e3c27",
  "#c46a42",
  "#a2462c",
  "#cf9466",
  "#9c4b33",
  "#b5563a",
].map(hex);
const CACTUS: RGB = hex("#5a7046");
const STRAW: RGB = hex("#b08f4f");
const BONE: RGB = hex("#e4d7bc");

/**
 * Banded sandstone per texel: beds of rock, each its own red, bent a
 * little; `band` is a bed's height. Buttresses catch the west light.
 */
function sandstoneAt(
  x: number,
  y: number,
  o: { band: number; relief: number; seed: number; k: number },
  light: PeaksLight,
  far: number,
): RGB {
  const { band, relief, seed, k } = o;
  const bend =
    y + (fbm(x / (band * 9), y / (band * 5), seed, 3) - 0.5) * band * 1.3;
  const bed = Math.floor(bend / band);
  const v = bend / band - bed;
  const col = BANDS[Math.floor(hash01(bed, seed + 1) * BANDS.length)];
  // The face in and out: lit where it turns west, dark where it turns away.
  const at = (px: number) => fbm(px / relief, y / (relief * 5), seed + 2, 3);
  const turn = Math.max(
    -0.4,
    Math.min(0.34, (at(x + relief * 0.12) - at(x - relief * 0.12)) * 3),
  );
  let lit = k + turn + (fbm(x / 13, y / 6, seed + 3, 3) - 0.5) * 0.34;
  // Each bed's lip stands out a little; its foot is undercut.
  if (v < 0.1) lit += 0.16;
  if (v > 0.86) lit -= 0.3 * hash01(bed, seed + 4) + 0.1;
  return aired(light, col, lit, far);
}

interface Mass {
  /** The skyline, left to right. */
  top: readonly (readonly [number, number])[];
  foot: number;
  band: number;
  relief: number;
  seed: number;
  k: number;
  far: number;
}

/** A wall or a mesa: its skyline cut in steps, straight down to its foot. */
function mass(c: Ctx, m: Mass, light: PeaksLight) {
  const rim: [number, number][] = [];
  for (let i = 1; i < m.top.length; i++) {
    const [ax, ay] = m.top[i - 1],
      [bx, by] = m.top[i];
    const n = Math.max(2, Math.round((bx - ax) / 14));
    for (let j = 0; j < n; j++) {
      const x = ax + ((bx - ax) * j) / n;
      const y = ay + ((by - ay) * j) / n;
      rim.push([x, y + (fbm(x / 34, 2, m.seed + 5, 3) - 0.5) * m.band * 0.7]);
    }
  }
  rim.push([...m.top[m.top.length - 1]] as [number, number]);
  const x0 = rim[0][0],
    x1 = rim[rim.length - 1][0];
  const shape = () => trace(c, [[x0, m.foot], ...rim, [x1, m.foot]]);
  const y0 = Math.min(...rim.map(([, y]) => y));
  shape();
  grain(
    c,
    { x: x0, y: y0, w: x1 - x0, h: m.foot - y0 },
    m.far > 0.3 ? 2.4 : 1.7,
    (x, y) => {
      const down = clamp01((y - m.foot + 150) / 150);
      return [
        ...sandstoneAt(x, y, { ...m, k: m.k - down * 0.2 }, light, m.far),
        255,
      ];
    },
  );
  shape();
  ink(c, 2.6, 0.7 * (1 - m.far * 1.4));
}

/** Rubble banked at a wall's foot. */
function talus(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  seed: number,
  light: PeaksLight,
  far: number,
) {
  const r = rng(seed);
  const n = Math.round((x1 - x0) / 26);
  for (let i = 0; i < n; i++)
    rock(
      c,
      x0 + r() * (x1 - x0),
      y + (r() - 0.3) * 18,
      6 + r() * r() * 30,
      seed + i,
      light,
      far,
    );
}

/** A lump of sandstone: facets by which way each turns, flat on its foot. */
function rock(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const r = rng(seed * 7 + 3);
  const n = 7;
  const pts: [number, number][] = Array.from({ length: n }, (_, i) => {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    const d = s * (0.8 + r() * 0.32);
    return [
      x + Math.cos(a) * d,
      i === 0 || i === n - 1 ? y : y + Math.sin(a) * d * 0.74,
    ];
  });
  if (s > 7)
    peaksShade(
      c,
      (g) => {
        g.beginPath();
        g.ellipse(x + s * 0.5, y, s * 1.3, s * 0.17, 0, 0, Math.PI * 2);
        g.fill();
      },
      0.42 * (1 - far),
      s * 0.1,
    );
  const col = BANDS[Math.floor(r() * BANDS.length)];
  const crest = [x - s * 0.1, y - s * 0.44] as const;
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % n];
    const mx = (a[0] + b[0]) / 2 - crest[0],
      my = (a[1] + b[1]) / 2 - crest[1];
    const lit = -(mx * 0.8 + my * 0.7) / (Math.hypot(mx, my) || 1);
    trace(c, [a, b, crest]);
    c.fillStyle = css(aired(light, col, lit * 0.46 + (r() - 0.5) * 0.1, far));
    c.fill();
  });
  trace(c, pts);
  ink(c, Math.min(2.3, 1 + s / 40), 0.75 * (1 - far));
}

/** A hoodoo: a waisted column of soft beds under one hard, flat cap. */
function hoodoo(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const w = h * 0.3;
  const lean = (hash01(seed, 1) - 0.5) * h * 0.08;
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + w * 0.8, y, w * 1.5, w * 0.16, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.5 * (1 - far),
    w * 0.1,
  );
  const neck = y - h * 0.82;
  // Half its width at height t (0 foot, 1 neck): beds bulge, joints pinch.
  const half = (t: number) =>
    w *
    (0.6 - t * 0.27) *
    (1 + 0.13 * Math.sin(t * 17 + seed) + (fbm(t * 9, seed, 5, 2) - 0.5) * 0.3);
  const side = (e: -1 | 1) =>
    Array.from({ length: 29 }, (_, i): [number, number] => {
      const t = i / 28;
      return [x + lean * t + e * half(t), y - (y - neck) * t];
    });
  const column = () => trace(c, [...side(-1), ...side(1).reverse()]);
  const paint = (
    box: { x: number; y: number; w: number; h: number },
    k: number,
  ) =>
    grain(c, box, 1.5, (tx, ty) => {
      const u = (tx - x - lean * clamp01((y - ty) / h)) / w;
      return [
        ...sandstoneAt(
          tx,
          ty,
          { band: h * 0.075, relief: 60, seed, k: k - u * 0.8 },
          light,
          far,
        ),
        255,
      ];
    });
  column();
  paint({ x: x - w, y: neck, w: w * 2, h: y - neck }, 0);
  column();
  ink(c, 2.6, 0.82 * (1 - far));
  // The cap: wider than its neck, broken underneath.
  const cx = x + lean,
    cw = w * 0.86,
    ch = h * 0.18;
  const cap = () =>
    trace(c, [
      [cx - cw * 0.98, neck - ch * 0.2],
      [cx - cw * 0.9, neck - ch * 0.86],
      [cx - cw * 0.5, neck - ch],
      [cx + cw * 0.44, neck - ch * 0.96],
      [cx + cw * 0.94, neck - ch * 0.8],
      [cx + cw, neck - ch * 0.12],
      [cx + cw * 0.5, neck + ch * 0.1],
      [cx + cw * 0.2, neck - ch * 0.02],
      [cx - cw * 0.34, neck + ch * 0.08],
    ]);
  cap();
  grain(
    c,
    { x: cx - cw, y: neck - ch, w: cw * 2, h: ch * 1.2 },
    1.4,
    (tx, ty) => {
      const v = (ty - neck + ch) / ch;
      const k =
        0.34 -
        v * 0.44 -
        ((tx - cx) / cw) * 0.24 +
        (fbm(tx / 16, ty / 6, seed + 9, 3) - 0.5) * 0.4;
      return [...aired(light, hex("#cf9466"), k, far), 255];
    },
  );
  cap();
  ink(c, 2.6, 0.82 * (1 - far));
}

// ── the floor ──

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

/** A tuft of dry grass: blades from one root, bent by the wind to the right. */
function tuft(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  light: PeaksLight,
) {
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + s * 0.3, y, s * 0.6, s * 0.09, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.4,
    s * 0.06,
  );
  const n = 13;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) - 0.5;
    const tall = s * (0.6 + hash01(i, seed) * 0.5) * (1 - Math.abs(u) * 0.6);
    const tip = [x + u * s * 1.3 + s * 0.22, y - tall] as const;
    const blade = () => {
      c.beginPath();
      c.moveTo(x + u * s * 0.2, y);
      c.quadraticCurveTo(x + u * s * 0.5, y - tall * 0.7, ...tip);
    };
    blade();
    ink(c, 3, 0.7);
    blade();
    c.lineWidth = pen(1.9);
    c.strokeStyle = css(
      aired(light, STRAW, 0.24 - u * 0.5 + hash01(i, seed + 1) * 0.1),
    );
    c.stroke();
  }
}

/** A saguaro, `h` tall: a ribbed trunk, two arms turned up. */
function saguaro(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  light: PeaksLight,
  far = 0,
) {
  const w = h * 0.13;
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + w * 1.8, y, w * 2.6, w * 0.3, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.45 * (1 - far),
    w * 0.2,
  );
  // A limb: a line with round ends; its ribs follow it.
  const limb = (path: () => void, wide: number) => {
    path();
    c.lineCap = "round";
    c.lineJoin = "round";
    c.lineWidth = pen(wide / pen(1) + 4.4);
    c.strokeStyle = css(PEAKS.basaltDeep, 0.85 * (1 - far));
    c.stroke();
    const ribs = 5;
    for (let i = 0; i < ribs; i++) {
      const u = i / (ribs - 1);
      path();
      c.lineWidth = pen((wide / pen(1)) * (1 - u * 0.92));
      c.strokeStyle = css(aired(light, CACTUS, -0.42 + u * 0.72, far));
      c.save();
      c.translate(-wide * 0.2 * u, 0);
      c.stroke();
      c.restore();
    }
  };
  const arm = (e: -1 | 1, from: number, out: number, up: number) =>
    limb(() => {
      c.beginPath();
      c.moveTo(x, y - h * from);
      c.lineTo(x + e * out * 0.6, y - h * from);
      c.quadraticCurveTo(
        x + e * out,
        y - h * from,
        x + e * out,
        y - h * from - out * 0.4,
      );
      c.lineTo(x + e * out, y - h * up);
    }, w * 0.68);
  arm(-1, 0.4, h * 0.2, 0.68);
  arm(1, 0.5, h * 0.19, 0.8);
  limb(() => {
    c.beginPath();
    c.moveTo(x, y - w * 0.3);
    c.lineTo(x, y - h + w / 2);
  }, w);
  // Spines: pale ticks up the ribs.
  c.beginPath();
  for (let i = 0; i < h / 9; i++) {
    const sy = y - h * 0.06 - i * 8.4;
    for (const u of [-0.26, 0.04, 0.3]) {
      c.moveTo(x + u * w, sy + u * 9);
      c.lineTo(x + u * w + 3, sy + u * 9 - 3);
    }
  }
  c.lineWidth = pen(1.1);
  c.strokeStyle = css(aired(light, BONE, 0.1, far), 0.7);
  c.stroke();
}

/** A bleached skull, half in the sand, looking at us. */
function skull(c: Ctx, x: number, y: number, s: number, light: PeaksLight) {
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + s * 0.3, y, s * 1.1, s * 0.14, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.45,
    s * 0.1,
  );
  const horn = (e: -1 | 1) => {
    c.beginPath();
    c.moveTo(x + e * s * 0.36, y - s * 0.78);
    c.quadraticCurveTo(
      x + e * s * 1.02,
      y - s * 0.76,
      x + e * s * 1.12,
      y - s * 1.24,
    );
    c.quadraticCurveTo(
      x + e * s * 0.8,
      y - s * 0.98,
      x + e * s * 0.34,
      y - s * 0.98,
    );
    c.closePath();
    c.fillStyle = css(aired(light, BONE, e < 0 ? 0 : -0.3));
    c.fill();
    ink(c, 1.9, 0.8);
  };
  horn(-1);
  horn(1);
  c.beginPath();
  c.moveTo(x - s * 0.44, y - s * 0.96);
  c.quadraticCurveTo(x, y - s * 1.14, x + s * 0.44, y - s * 0.96);
  c.quadraticCurveTo(x + s * 0.46, y - s * 0.6, x + s * 0.22, y - s * 0.4);
  c.lineTo(x + s * 0.2, y + s * 0.02);
  c.lineTo(x - s * 0.2, y + s * 0.02);
  c.lineTo(x - s * 0.22, y - s * 0.4);
  c.quadraticCurveTo(x - s * 0.46, y - s * 0.6, x - s * 0.44, y - s * 0.96);
  c.closePath();
  const g = c.createLinearGradient(x - s * 0.44, 0, x + s * 0.44, 0);
  g.addColorStop(0, css(aired(light, BONE, 0.24)));
  g.addColorStop(1, css(aired(light, BONE, -0.34)));
  c.fillStyle = g;
  c.fill();
  ink(c, 2, 0.82);
  for (const e of [-1, 1]) {
    c.beginPath();
    c.ellipse(
      x + e * s * 0.25,
      y - s * 0.66,
      s * 0.1,
      s * 0.12,
      e * 0.3,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(PEAKS.basaltDeep, 0.9);
    c.fill();
    c.beginPath();
    c.ellipse(
      x + e * s * 0.08,
      y - s * 0.14,
      s * 0.035,
      s * 0.08,
      0,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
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

export const CANYON_SET = {
  id: "canyon",
  pictures: {
    "canyon-far": big((c) => far(c, DUSK), true),
    "canyon-mid": big((c) => mid(c, DUSK)),
    "canyon-rock": { ...ROCK, paint: (c) => standingRock(c, DUSK) },
  },
} satisfies ScenerySet;
