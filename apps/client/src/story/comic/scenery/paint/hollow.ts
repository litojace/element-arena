/**
 * The Crystal Hollow (chapter 1, panel 9): a cave in the red rock under
 * the Vale, dim, amber crystals standing out of its floor and walls, one
 * shaft of daylight coming down from a hole in the roof on the west.
 * `hollow-far` is the cave's back, `hollow-mid` its floor and the near
 * crystals, `hollow-glow` the crystals' light alone, over them, so a panel
 * can let it rise and fall (docs/scenery-style.md, 3: light is not painted
 * into a picture of things).
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  clamp01,
  fbm,
  grain,
  ink,
  mix,
  rng,
  tone,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import {
  CAVE_DARK,
  CAVE_DIM,
  crystalCluster,
  crystalRubble,
  rubble,
} from "./crystals";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { roundLight } from "./stonework";

const { w: W, h: H } = FRAME;
/** Where the floor meets the back wall. */
const FLOOR = H * 0.7;

/** The hole in the roof, and where its light lands. */
const SHAFT = { top: W * 0.33, foot: W * 0.45, half: 150 };

/** Cave rock per texel: folds and ledges, dark in the cracks. */
function caveAt(x: number, y: number, seed: number, light: number): RGB {
  const fold = fbm(x / 210 + y / 900, y / 330, seed, 4);
  const ledge = fbm(x / 520, y / 40 + fold * 3, seed + 1, 3);
  const crack = 1 - Math.abs(2 * fbm(x / 120, y / 210, seed + 2, 3) - 1);
  let col = mix(CAVE_DARK, CAVE_DIM, clamp01(fold * 1.1 + ledge * 0.7 - 0.55));
  col = tone(col, (ledge - 0.5) * 0.35);
  // Cracks only where the rock is broken, and soft-edged: a fold, not a line.
  const broken = clamp01((fbm(x / 340, y / 300, seed + 6, 2) - 0.5) * 6);
  col = tone(col, -0.38 * broken * clamp01((crack - 0.86) / 0.14) ** 1.6);
  col = tone(col, (valueNoise(x / 2.4, y / 2.4, seed + 4) - 0.5) * 0.12);
  return mix(col, VALE.rockLit, clamp01(light) * 0.6);
}

/** Light that falls down the shaft, 0 to 1 at a texel. */
const shaftAt = (x: number, y: number) => {
  const cx = SHAFT.top + (SHAFT.foot - SHAFT.top) * (y / FLOOR);
  const d = Math.abs(x - cx) / (SHAFT.half * (0.7 + (y / FLOOR) * 0.7));
  return clamp01(1 - d) ** 1.4;
};

function far(c: Ctx) {
  c.beginPath();
  c.rect(0, 0, W, H);
  grain(c, { x: 0, y: 0, w: W, h: H }, 2.5, (x, y) => {
    // The light grazes the back wall and pools at its foot.
    const lit = shaftAt(x, y) * (0.35 + (y / H) * 0.4);
    const side = clamp01(Math.abs(x / W - 0.5) * 2 - 0.45);
    return [...tone(caveAt(x, y, 5, lit), -side * 0.5), 255];
  });
  roof(c);
  // Far crystals, small in the dark at the wall's foot.
  for (const [k, s, seed] of [
    [0.24, 60, 1],
    [0.385, 44, 2],
    [0.52, 52, 3],
    [0.585, 76, 4],
    [0.705, 58, 5],
  ] as const)
    crystalCluster(c, W * k, FLOOR + 12, s, seed, 0.45);
}

/** How far the roof hangs down at `x`: thin round the hole in it. */
const roofAt = (x: number) =>
  (30 + fbm(x / 170, 4, 15, 3) * 64) *
  clamp01(Math.abs(x - SHAFT.top) / 210 - 0.25);

/** The roof: a lip of dark rock, stalactites dripping from it in two rows. */
function roof(c: Ctx) {
  const r = rng(15);
  for (const [row, step, most, dark] of [
    [0, 92, 150, 0.4],
    [1, 178, 270, 0.12],
  ] as const) {
    for (let x = r() * step; x < W; x += step * (0.55 + r() * 0.9)) {
      const len = (36 + r() * r() * most) * clamp01(roofAt(x) / 40);
      if (len > 24)
        stalactite(
          c,
          x,
          roofAt(x) - 10,
          len,
          9 + len * 0.1,
          row * 90 + x,
          dark,
        );
    }
  }
  // The roof hangs in front of where they grow out of it.
  c.beginPath();
  c.moveTo(0, -10);
  for (let x = 0; x <= W + 6; x += 6) c.lineTo(x, roofAt(x));
  c.lineTo(W, -10);
  c.closePath();
  grain(c, { x: 0, y: 0, w: W, h: 110 }, 2, (x, y) => [
    ...tone(caveAt(x, y, 9, shaftAt(x, y) * 0.4), -0.3),
    255,
  ]);
}

/**
 * One stalactite from (x, y): round, wide where it grows out of the roof,
 * drawn out to a drip, ringed where the water has laid it down, lit on the
 * side the shaft is.
 */
function stalactite(
  c: Ctx,
  x: number,
  y: number,
  len: number,
  half: number,
  seed: number,
  dark: number,
) {
  const lit = x < SHAFT.top ? -1 : 1;
  const wide = (t: number) =>
    half *
    ((1 - t) ** 1.5 * 0.86 + 0.12 * (1 - t ** 4)) *
    (1 + (fbm(t * len * 0.05, 1, seed, 2) - 0.5) * 0.3);
  const body = () => {
    c.beginPath();
    for (let k = 0; k <= 24; k++)
      c.lineTo(x - wide(k / 24), y + (k / 24) * len);
    for (let k = 24; k >= 0; k--)
      c.lineTo(x + wide(k / 24), y + (k / 24) * len);
    c.closePath();
  };
  body();
  grain(c, { x: x - half * 1.3, y, w: half * 2.6, h: len }, 1.5, (tx, ty) => {
    const t = clamp01((ty - y) / len);
    const u = ((tx - x) / Math.max(1, wide(t))) * lit;
    const ring = fbm(tx / 60, ty / 5, seed + 2, 2) - 0.5;
    let col = tone(
      mix(CAVE_DARK, CAVE_DIM, 0.62),
      roundLight(u) * 0.9 + ring * 0.3,
    );
    col = mix(col, VALE.rockLit, shaftAt(tx, ty) * 0.35);
    return [...tone(col, -dark), 255];
  });
  body();
  ink(c, 1.8, 0.55);
}

/**
 * The near crystals: x, foot, height, seed. They stand at the wall, their
 * feet behind the cast's, so nobody stands inside one.
 */
const NEAR: readonly [number, number, number, number][] = [
  [0.205, 0.765, 310, 11],
  [0.262, 0.775, 150, 12],
  [0.79, 0.762, 280, 13],
  [0.843, 0.775, 350, 14],
  [0.752, 0.775, 110, 15],
];

function mid(c: Ctx) {
  // The floor: uneven rock, the shaft's pool of light on it.
  const edge = (x: number) =>
    FLOOR + (fbm(x / 190, 2, 6, 3) - 0.5) * 46 + Math.abs(x / W - 0.5) * 20;
  const floor = () => {
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W + 6; x += 6) c.lineTo(x, edge(x));
    c.lineTo(W, H);
    c.closePath();
  };
  floor();
  grain(c, { x: 0, y: FLOOR - 40, w: W, h: H - FLOOR + 40 }, 2, (x, y) => {
    const pool = clamp01(
      1 - Math.hypot((x - SHAFT.foot - 60) / 520, (y - H * 0.83) / 105),
    );
    const slab = fbm(x / 160, y / 26, 7, 4);
    let col = mix(CAVE_DARK, CAVE_DIM, clamp01(slab * 1.5 - 0.3));
    col = tone(col, (fbm(x / 20, y / 6, 8, 3) - 0.5) * 0.4);
    col = tone(col, (valueNoise(x / 1.9, y / 1.9, 10) - 0.5) * 0.16);
    if (y - edge(x) < 9) col = tone(col, 0.1);
    col = mix(col, VALE.road, pool ** 0.8 * 0.62);
    // Darker toward the frame's foot and sides.
    col = tone(col, -clamp01((y - H * 0.88) / (H * 0.16)) * 0.4);
    return [...tone(col, -clamp01(Math.abs(x / W - 0.5) * 2 - 0.5) * 0.5), 255];
  });
  floor();
  ink(c, 1.8, 0.45);
  for (const [k, y, s, seed] of [
    [0.33, 0.765, 30, 91],
    [0.645, 0.76, 26, 92],
    [0.6, 0.9, 20, 93],
  ] as const)
    rubble(c, W * k, H * y, s, seed);
  const r = rng(19);
  for (let i = 0; i < 60; i++)
    rubble(c, r() * W, H * (0.76 + r() * 0.22), 2.5 + r() * 6, 700 + i);
  for (const [k, y, s, seed] of NEAR) {
    crystalCluster(c, W * k, H * y, s, seed);
    crystalRubble(c, W * k, H * y, s, seed);
  }
}

/** Only light: the crystals' and the shaft's. See-through everywhere else. */
function glow(c: Ctx) {
  c.beginPath();
  c.moveTo(SHAFT.top - SHAFT.half * 0.6, 0);
  c.lineTo(SHAFT.top + SHAFT.half * 0.6, 0);
  c.lineTo(SHAFT.foot + SHAFT.half * 1.7, H * 0.86);
  c.lineTo(SHAFT.foot - SHAFT.half * 0.8, H * 0.86);
  c.closePath();
  c.save();
  c.filter = "blur(26px)";
  const g = c.createLinearGradient(0, 0, 0, H * 0.86);
  g.addColorStop(0, "rgba(255,240,206,.5)");
  g.addColorStop(1, "rgba(255,226,170,.06)");
  c.fillStyle = g;
  c.fill();
  c.restore();
  for (const [k, y, s] of NEAR)
    bloom(c, W * k, H * y - s * 0.45, s * 1.25, s * 0.95, VALE.amber, 0.4);
  for (const k of [0.24, 0.52, 0.585])
    bloom(c, W * k, FLOOR - 16, 120, 80, VALE.amber, 0.22);
}

export const HOLLOW_SET = {
  id: "hollow",
  pictures: {
    "hollow-far": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: far },
    "hollow-mid": { w: W, h: H, scale: DEN_SCALE, paint: mid },
    // All soft light: half the pixels hold it.
    "hollow-glow": { w: W, h: H, scale: DEN_SCALE / 2, paint: glow },
  },
} satisfies ScenerySet;
