/**
 * On the Sky Terrace (chapter 6, panels 11 to 16): the court's own floor
 * (world-art/sky-terrace.ts) from a fighter's height. Big slabs of dressed
 * basalt, the ritual circle's rings with its bronze band, three iron
 * braziers standing in it, the parapet and its piers behind, and past them
 * the volcanic field far below. Every brazier is cold in the pictures; the
 * three fires are a light picture of their own.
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
  trace,
  valueNoise,
  veil,
  type Ctx,
  type RGB,
} from "./brush";
import { circleOn, onFloor, onPicture, type FloorPlane } from "./floor-plane";
import { blocksAt, houseLights, peaksHouse } from "./peaks-houses";
import {
  DUSK,
  NIGHT,
  PEAKS,
  aired,
  peaksShade,
  type PeaksLight,
} from "./peaks-light";
import { bench, type Bench } from "./peaks-rock";
import { farCone, lavaField, peaksDome, smokeBanks } from "./peaks-sky";
import { brazier, brazierShade } from "./peaks-terrace";
import { candleGroup } from "./peaks-wax";
import { roundJoints, stoneAt, type RoundFloor } from "./round-floor";
import { FIRE_SHAPES, fireColumn, fireGlow } from "./sky-terrace-fire";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
const BRONZE: RGB = hex("#b98a4e");

// ── the floor's own plane ──

/** Where the parapet stands behind the circle. */
const BACK = 640;
/** The floor from a fighter's height; the circle's middle is (0, 1). */
const FLOOR: FloorPlane = { cx: W / 2, horizon: HY, eye: 230, lens: 2500 };
/** The court's 290 px circle, in the floor's units. */
const R = 0.34;
const court = (px: number) => (px / 290) * R;
/** The rings' radii and their stones, as the court has them. */
const CIRCLE: RoundFloor = {
  rings: [0, 64, 122, 180, 234, 290].map(court),
  stones: [1, 8, 14, 20, 30],
  turn: 0.031,
};
/** The three braziers: one at the back, two to the sides. */
export const FIRES = [
  [0, 1.215],
  [-0.215, 0.88],
  [0.215, 0.88],
] as const;
const RING_ROUND = court(56);

/** How dark a joint `d` floor units off is, `px` picture pixels a unit there. */
const joint = (d: number, px: number, wide = 1.7) =>
  clamp01(1 - Math.abs(d) * px + wide) * 0.5;

/** The floor at a picture point: which stone, and how it takes the light. */
function floorAt(
  x: number,
  y: number,
  light: PeaksLight,
  circle: boolean,
): RGB {
  const { gx, gz, across, away } = onFloor(FLOOR, x, y);
  const r = Math.hypot(gx, gz - 1);
  let id: number,
    k = 0,
    bronze = 0;
  const laid = circle ? stoneAt(CIRCLE, gx, gz) : undefined;
  if (laid) {
    id = 100 + laid.ring * 40 + laid.stone;
    // The band lies flatter to the eye the more it runs across it.
    const c = Math.abs(gx) / (r || 1);
    const px = across * c + away * (1 - c);
    bronze = clamp01(2.4 - Math.abs(r - court(247)) * px);
  } else {
    // Courses of long slabs, the next one's joints never over the last's.
    const row = Math.floor((gz + 4) / 0.088);
    const v = (gz + 4) / 0.088 - row;
    const long = 0.24 + hash01(row, 71) * 0.06;
    const u = (gx + 20) / long + hash01(row, 72);
    const cell = Math.floor(u);
    id = row * 57 + cell;
    k -= joint(Math.min(v, 1 - v) * 0.088, away);
    k -= joint(Math.min(u - cell, cell + 1 - u) * long, across);
  }
  const own = hash01(id, 73);
  k += (own - 0.5) * 0.34;
  k += (fbm(gx * 26, gz * 26, 74, 4) - 0.5) * 0.62;
  k += (valueNoise(x / 2.3, y / 1.7, 75) - 0.5) * 0.1;
  // Ash in the lee of the parapet and between the stones.
  const ash = clamp01((fbm(gx * 7, gz * 9, 76, 3) - 0.5) * 3.4) * 0.5;
  let col = mix(PEAKS.basalt, PEAKS.ash, ash + own * 0.14);
  col = mix(col, BRONZE, bronze * 0.85);
  return aired(light, col, k + 0.06 + bronze * 0.12);
}

function floor(c: Ctx, light: PeaksLight, top: number, circle: boolean) {
  c.beginPath();
  c.rect(0, top - 4, W, H - top + 4);
  grain(c, { x: 0, y: top - 4, w: W, h: H - top + 4 }, 1.4, (x, y) => [
    ...floorAt(x, y, light, circle),
    255,
  ]);
}

/** A ring set in the floor round each brazier: the marks the fight lights. */
function rings(c: Ctx, light: PeaksLight) {
  for (const [gx, gz] of FIRES) {
    const path = (k: number) =>
      trace(c, circleOn(FLOOR, gx, gz, RING_ROUND * k));
    path(1);
    c.fillStyle = css(aired(light, PEAKS.glass, -0.2), 0.4);
    c.fill();
    ink(c, 6, 0.6);
    path(1);
    c.lineWidth = pen(3.2);
    c.strokeStyle = css(aired(light, PEAKS.glassLit, 0.4));
    c.stroke();
    path(0.84);
    c.lineWidth = pen(1.5);
    c.strokeStyle = css(aired(light, PEAKS.glassLit, 0.1), 0.8);
    c.stroke();
  }
}

/** A brazier's foot on the picture, and its height there. */
const standing = ([gx, gz]: readonly [number, number]) => {
  const [x, y] = onPicture(FLOOR, gx, gz);
  return { x, y, h: 158 / gz };
};

function braziers(c: Ctx, light: PeaksLight) {
  FIRES.forEach((f, i) => {
    const { x, y, h } = standing(f);
    brazierShade(c, x, y, h);
    brazier(c, x, y, h, 711 + i, light);
  });
}

/** The parapet: dressed blocks under a pale coping, its piers along it. */
function parapet(
  c: Ctx,
  o: { foot: number; tall: number; block: number; piers: readonly number[] },
  light: PeaksLight,
) {
  const { foot, tall, block, piers } = o;
  const top = foot - tall;
  c.beginPath();
  c.rect(0, top, W, tall);
  grain(c, { x: 0, y: top, w: W, h: tall }, 1.4, (x, y) => [
    ...blocksAt(
      x,
      y,
      block,
      721,
      0.02 - clamp01((y - top) / tall) * 0.22,
      light,
      0.05,
    ),
    255,
  ]);
  c.beginPath();
  c.rect(-10, top, W + 20, tall);
  ink(c, 2.2, 0.8);
  c.beginPath();
  c.roundRect(-10, top - tall * 0.18, W + 20, tall * 0.28, 4);
  c.fillStyle = css(aired(light, PEAKS.ashLit, 0, 0.05));
  c.fill();
  ink(c, 2.2, 0.8);
  // Its shade on the floor behind the light, then the piers.
  peaksShade(c, (g) => g.fillRect(-20, foot - 4, W + 40, 16), 0.55, 6);
  piers.forEach((x, i) =>
    brazier(c, x, foot + tall * 0.08, tall * 3.2, 731 + i, light, 0.03),
  );
}

/** Lava rivers across the field far below: thin and close at the horizon. */
function riversBelow(c: Ctx, light: PeaksLight) {
  for (const [i, down] of [0.12, 0.34, 0.72].entries()) {
    const y = HY + 10 + down * 84;
    const wide = 1.4 + down * 7;
    const bend = (x: number) =>
      y + (fbm(x / (260 + down * 300), i, 771, 3) - 0.5) * (26 + down * 70);
    const band = (k: number): [number, number][] => {
      const up: [number, number][] = [],
        low: [number, number][] = [];
      for (let x = -20; x <= W + 20; x += 14) {
        // Crust closes over it here and there, and it opens again.
        const open = clamp01(
          (fbm(x / (210 + down * 160), i + 9, 772, 3) - 0.42) * 5,
        );
        const own = wide * k * open * (0.6 + fbm(x / 50, i, 773, 2));
        up.push([x, bend(x) - own]);
        low.push([x, bend(x) + own]);
      }
      return [...up, ...low.reverse()];
    };
    trace(c, band(2.6));
    c.fillStyle = css(PEAKS.lavaDeep, 0.16);
    c.fill();
    trace(c, band(1));
    c.fillStyle = css(mix(PEAKS.lava, light.haze, 0.34 - down * 0.3), 0.95);
    c.fill();
    trace(c, band(0.4));
    c.fillStyle = css(mix(PEAKS.lavaCore, light.haze, 0.3 - down * 0.3), 0.95);
    c.fill();
  }
}

function far(c: Ctx, light: PeaksLight) {
  peaksDome(c, light);
  smokeBanks(
    c,
    [
      [760, 140, 1000, 24],
      [1900, 220, 900, 20],
      [2900, 100, 1100, 26],
    ],
    light,
    51,
  );
  farCone(
    c,
    { x: 980, foot: HY + 10, w: 840, h: 178, seed: 25, far: 0.6 },
    light,
  );
  farCone(
    c,
    { x: 2660, foot: HY + 10, w: 980, h: 216, seed: 28, far: 0.54 },
    light,
  );
  farCone(
    c,
    { x: 1860, foot: HY + 6, w: 460, h: 84, seed: 29, far: 0.72 },
    light,
  );
  lavaField(c, H, [], light);
  riversBelow(c, light);
}

function mid(c: Ctx, light: PeaksLight) {
  floor(c, light, BACK, true);
  roundJoints(c, FLOOR, CIRCLE);
  parapet(
    c,
    {
      foot: BACK,
      tall: 62,
      block: 26,
      piers: [-100, 430, 960, 2640, 3170, 3700],
    },
    light,
  );
  rings(c, light);
  braziers(c, light);
  candleGroup(c, 690, BACK + 26, 120, 741, light);
  candleGroup(c, 2915, BACK + 28, 132, 742, light);
  veil(c, 0, W, 810, H, light.shade, 0, 0.4);
}

/** The three columns of fire: where each stands in its bowl, and its size. */
const COLUMNS = FIRES.map((f, i) => {
  const { x, y, h } = standing(f);
  return {
    x,
    y: y - h * 0.9,
    w: h * 0.54,
    h: h * 2.6,
    shape: FIRE_SHAPES[i],
    floor: y,
    seed: 751 + i * 7,
  };
});
const fires = (c: Ctx) =>
  COLUMNS.forEach((f) => fireColumn(c, f.x, f.y, f.w, f.h, f.shape, f.seed));
/** Their light: round them, and in pools on the floor. */
const fireLight = (c: Ctx) =>
  COLUMNS.forEach((f) => {
    fireGlow(c, f.x, f.y, f.w, f.h);
    bloom(c, f.x, f.floor + 8, f.w * 4.8, f.w * 0.78, PEAKS.lava, 0.55);
  });

/** Where the village stands under the terrace, farthest row first. */
const BELOW = [
  { y: 634, s: 50, far: 0.5 },
  { y: 662, s: 66, far: 0.32 },
  { y: 704, s: 86, far: 0.14 },
] as const;

/**
 * The village below and behind the terrace: roofs over roofs down the
 * mount's side, each row's walls behind the next, the last behind the
 * parapet, haze between them and a few windows lit.
 */
function villageBelow(c: Ctx, light: PeaksLight) {
  const roofs = ["honey", "plum", "rust", "slate", "brick"] as const;
  BELOW.forEach(({ y, s, far }, row) => {
    let x = 560 - row * 90 + hash01(row, 782) * 40;
    for (let i = 0; x < 3040 + row * 90; i++) {
      const seed = 785 + row * 60 + i;
      const house = {
        x,
        y: y + (hash01(seed, 1) - 0.5) * s * 0.3 + ((x - 1800) / 1500) ** 2 * 8,
        s: s * (0.88 + hash01(seed, 2) * 0.24),
        roof: roofs[Math.floor(hash01(seed, 3) * roofs.length)],
        wood: PEAKS.wood,
        gable: hash01(seed, 4) > 0.45,
        seed,
        far,
      };
      peaksHouse(c, house, light);
      if (hash01(seed, 5) > 0.72) houseLights(c, house, 0.9 - far);
      x += s * (0.86 + hash01(seed, 6) * 0.6);
    }
    veil(c, 0, W, y - s * 0.7, y + 6, light.haze, 0, 0.34);
  });
}

/** The terrace's edge: the parapet close by, the village's roofs far below. */
function edge(c: Ctx, light: PeaksLight) {
  // The mount's side they stand on, ash-grey, falling away at both ends.
  const slope: Bench = {
    edge: [
      [180, 740],
      [620, 700],
      [1800, 690],
      [2980, 700],
      [3420, 740],
    ],
    top: 96,
    wall: 60,
    col: 20,
    seed: 781,
    far: 0.42,
  };
  bench(c, slope, light);
  villageBelow(c, light);
  floor(c, light, 748, false);
  parapet(c, { foot: 750, tall: 96, block: 40, piers: [230, 3370] }, light);
  candleGroup(c, 880, 776, 130, 801, light);
  veil(c, 0, W, 820, H, light.shade, 0, 0.4);
}

/** The stair's last pier, close by the eye: an empty brazier on it. */
const PIER = { w: 560, h: 900 } as const;
function nearPier(c: Ctx, light: PeaksLight) {
  brazier(c, 270, 1010, 860, 761, light);
}

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

export const SKY_TERRACE_SET = {
  id: "sky-terrace",
  pictures: {
    "sky-terrace-far": big((c) => far(c, DUSK), true),
    "sky-terrace-mid": big((c) => mid(c, DUSK)),
    "sky-terrace-night-far": big((c) => far(c, NIGHT), true),
    "sky-terrace-night": big((c) => mid(c, NIGHT)),
    "sky-terrace-fires": big(fires),
    "sky-terrace-glow": big(fireLight),
    "sky-terrace-edge": big((c) => edge(c, NIGHT)),
    "sky-terrace-pier": { ...PIER, paint: (c) => nearPier(c, DUSK) },
  },
} satisfies ScenerySet;
