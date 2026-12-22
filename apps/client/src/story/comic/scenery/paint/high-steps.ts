/**
 * The high steps of Candlewax Peaks (chapter 6, panels 9 and 10): the old
 * festival ring, flagstones in a circle with a carved rim, seen from a
 * little above; and the Terrace stair, broad basalt steps between piers,
 * from close by its foot. Both at dusk, the Terrace over them.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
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
import { onFloor, onPicture, type FloorPlane } from "./floor-plane";
import { onRing, roundJoints, stoneAt, type RoundFloor } from "./round-floor";
import { blocksAt } from "./peaks-houses";
import { DUSK, PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";
import { festivalPole } from "./peaks-props";
import { bench, boulder, obsidian, type Bench } from "./peaks-rock";
import { farCone, lavaField, peaksDome, smokeBanks } from "./peaks-sky";
import { brazier, brazierShade, terraceFromBelow } from "./peaks-terrace";
import { candleGroup } from "./peaks-wax";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

function far(c: Ctx, light: PeaksLight) {
  peaksDome(c, light);
  smokeBanks(
    c,
    [
      [600, 170, 900, 22],
      [2000, 120, 1100, 24],
      [3000, 240, 800, 20],
    ],
    light,
    61,
  );
  farCone(
    c,
    { x: 420, foot: HY + 10, w: 880, h: 176, seed: 35, far: 0.62 },
    light,
  );
  farCone(
    c,
    { x: 3240, foot: HY + 10, w: 900, h: 190, seed: 38, far: 0.6 },
    light,
  );
  lavaField(c, H, [], light);
}

// ── the festival's ring ──

/** The ring's ground, seen from above a fighter's head. */
const GROUND: FloorPlane = { cx: W / 2, horizon: 250, eye: 470, lens: 2300 };
const R = 0.37;
const CARVED = 0.05;
/** Where the ground meets the slope behind. */
const BACK = 520;

/** The ring's flags: rounds of stones about one round stone. */
const FLAGS: RoundFloor = {
  rings: [0, 0.07, 0.15, 0.24, R - CARVED, R],
  stones: [1, 7, 12, 18, 30],
  turn: 0.037,
};
const RIM = FLAGS.stones.length - 1;

function groundAt(x: number, y: number, light: PeaksLight): RGB {
  const { gx, gz } = onFloor(GROUND, x, y);
  const r = Math.hypot(gx, gz - 1);
  const grit = (valueNoise(x / 2.3, y / 1.8, 811) - 0.5) * 0.13;
  const n = fbm(gx * 24, gz * 24, 812, 4);
  const laid = stoneAt(FLAGS, gx, gz);
  if (!laid) {
    // Packed ash, trodden paler on the way up to the ring.
    const path = Math.exp(-((gx / 0.13) ** 2)) * 0.2;
    const k =
      (n - 0.5) * 0.9 + grit + path - 0.06 - clamp01(1 - (r - R) * 22) * 0.3;
    return aired(light, mix(PEAKS.ash, PEAKS.basalt, 0.22), k);
  }
  const id = 40 * laid.ring + laid.stone;
  let k = (hash01(id, 813) - 0.5) * 0.3 + (n - 0.5) * 0.6 + grit + 0.06;
  let col: RGB = mix(PEAKS.stone, PEAKS.ashLit, hash01(id, 814) * 0.4);
  if (laid.ring === RIM) col = mix(col, PEAKS.waxShade, 0.2);
  // Sixty years of fires: black in the middle.
  else if (r < 0.2) k -= clamp01(1 - r / 0.17) * (0.3 + n * 0.4);
  return aired(light, col, k);
}

/** A flame cut in every stone of the rim, full at its foot, worn shallow. */
function carvedFlames(c: Ctx, light: PeaksLight) {
  const half = (t: number) =>
    0.3 * Math.sqrt(clamp01(t * 4)) * clamp01(1 - t) ** 0.8;
  const steps = Array.from({ length: 33 }, (_, i) => (i / 32) ** 1.6);
  for (let stone = 0; stone < FLAGS.stones[RIM]; stone++) {
    const at = (t: number, s: number) =>
      onPicture(
        GROUND,
        ...onRing(
          FLAGS,
          RIM,
          stone + 0.5 + s,
          FLAGS.rings[RIM] + (0.12 + t * 0.76) * CARVED,
        ),
      );
    const cutting = () =>
      trace(c, [
        ...steps.map((t) => at(t, -half(t))),
        ...steps.map((t) => at(t, half(t))).reverse(),
      ]);
    cutting();
    c.fillStyle = css(aired(light, PEAKS.basaltShade, 0.1), 0.52);
    c.fill();
    // Its near lip catches the light; its far one is in its own shade.
    c.lineWidth = pen(2.4);
    c.strokeStyle = css(aired(light, PEAKS.ashLit, 0.3), 0.5);
    c.stroke();
    c.save();
    cutting();
    c.clip();
    c.translate(0, 2.2);
    cutting();
    ink(c, 3, 0.4);
    c.restore();
  }
}

function ring(c: Ctx, light: PeaksLight) {
  terraceFromBelow(
    c,
    { x: 1800, y: 96, w: 760, cliff: 250, seed: 60, far: 0.06 },
    { ...light, sun: PEAKS.basaltLit, dark: Math.max(0.5, light.dark) },
  );
  for (const b of SLOPE) bench(c, b, light);
  // The ash is banked unevenly along the wall's foot.
  const bank: [number, number][] = [];
  for (let x = 0; x <= W; x += 8)
    bank.push([x, BACK - fbm(x / 90, 5, 816, 3) ** 2 * 44]);
  trace(c, [[0, H], ...bank, [W, H]]);
  grain(c, { x: 0, y: BACK - 44, w: W, h: H - BACK + 44 }, 1.5, (x, y) => [
    ...groundAt(x, y, light),
    255,
  ]);
  // The rim stands a hand high: its near side's edge, and its ink.
  roundJoints(c, GROUND, FLAGS);
  carvedFlames(c, light);
  // Four bare poles round it, back ones first.
  for (const [gx, gz] of [
    [-0.36, 1.32],
    [0.36, 1.32],
    [-0.56, 0.98],
    [0.56, 0.98],
  ]) {
    const [x, y] = onPicture(GROUND, gx, gz);
    festivalPole(c, x, y, 400 / gz, light);
  }
  candleGroup(c, 900, 566, 130, 821, light, 0.04);
  candleGroup(c, 2720, 570, 150, 822, light, 0.04);
  candleGroup(c, 250, 700, 230, 823, light);
  candleGroup(c, 3330, 720, 250, 824, light);
  obsidian(c, 2960, 610, 110, 825, light);
  const r = rng(826);
  for (let i = 0; i < 26; i++) {
    const x = r() * W,
      y = 560 + r() * 320;
    const { gx, gz } = onFloor(GROUND, x, y);
    if (Math.hypot(gx, gz - 1) > R + 0.04)
      boulder(c, x, y, 4 + r() * r() * 13, 830 + i, light);
  }
  veil(c, 0, W, 830, H, light.shade, 0, 0.34);
}

/** The slope between the ring and the Terrace's cliff. */
const SLOPE: readonly Bench[] = [
  {
    edge: [
      [860, 420],
      [1300, 372],
      [2300, 372],
      [2760, 424],
    ],
    top: 34,
    wall: 90,
    col: 24,
    seed: 841,
    far: 0.08,
  },
  {
    edge: [
      [-20, 520],
      [700, 458],
      [1800, 440],
      [2900, 462],
      [3620, 524],
    ],
    top: 34,
    wall: 96,
    col: 28,
    seed: 842,
    far: 0.03,
  },
];

// ── the Terrace stair ──

/** One step's front: from its left end to its right, its top, its height. */
const stepAt = (i: number) => {
  // Nearer steps are taller and wider: i counts up from the ground.
  const near = 1 / (1 + i * 0.16);
  const sum = Array.from({ length: i }, (_, j) => 1 / (1 + j * 0.16)).reduce(
    (a, b) => a + b,
    0,
  );
  return {
    rise: 56 * near,
    tread: 30 * near,
    foot: 832 - sum * 86,
    half: 500 + near * 330,
  };
};
const STEPS = 9;
/** The top step is level with the cliff's edge: the stair comes out on it. */
const HEAD = stepAt(STEPS - 1).foot - stepAt(STEPS - 1).rise;

function stair(c: Ctx, light: PeaksLight) {
  const cliff: Bench = {
    edge: [
      [-20, 366],
      [700, HEAD],
      [2900, HEAD],
      [3620, 368],
    ],
    top: 16,
    wall: 372,
    col: 56,
    seed: 851,
    far: 0.03,
  };
  bench(c, cliff, light);
  // Ground, then the steps from the top one down, each before the last.
  c.beginPath();
  c.rect(0, 660, W, H - 660);
  grain(c, { x: 0, y: 660, w: W, h: H - 660 }, 1.8, (x, y) => {
    const d = (y - 660) / (H - 660);
    const n = fbm(x / (60 + d * 60), y / (9 + d * 8), 852, 4);
    const grit = (valueNoise(x / 2.3, y / 1.8, 853) - 0.5) * 0.13;
    return [...aired(light, PEAKS.ash, (n - 0.5) * 0.9 + grit - 0.1), 255];
  });
  for (let i = STEPS - 1; i >= 0; i--) step(c, i, light);
  for (const e of [-1, 1] as const) {
    brazierShade(c, W / 2 + e * 950, 846, 360);
    brazier(c, W / 2 + e * 950, 850, 360, 861 + e, light);
    brazierShade(c, W / 2 + e * 735, HEAD - 3, 190);
    brazier(c, W / 2 + e * 735, HEAD - 2, 190, 864 + e, light, 0.03);
  }
  candleGroup(c, 640, 760, 190, 871, light);
  candleGroup(c, 3010, 764, 170, 872, light);
  const r = rng(873);
  for (let i = 0; i < 22; i++)
    boulder(c, r() * W, 850 + r() * 44, 4 + r() * r() * 14, 874 + i, light);
  veil(c, 0, W, 840, H, light.shade, 0, 0.34);
}

function step(c: Ctx, i: number, light: PeaksLight) {
  const { rise, tread, foot, half } = stepAt(i);
  const x0 = W / 2 - half,
    w = half * 2,
    top = foot - rise;
  const back = half - tread * 1.6;
  const riser = () => {
    c.beginPath();
    c.rect(x0, top, w, rise);
  };
  riser();
  grain(c, { x: x0, y: top, w, h: rise }, 1.5, (x, y) => {
    const v = (y - top) / rise;
    return [
      ...blocksAt(
        x,
        y - top + i * 400,
        rise * 1.02,
        881 + i,
        -0.1 - v * 0.24,
        light,
        0,
      ),
      255,
    ];
  });
  riser();
  ink(c, 2.4, 0.8);
  const land = () =>
    trace(c, [
      [x0, top],
      [W / 2 - back, top - tread],
      [W / 2 + back, top - tread],
      [x0 + w, top],
    ]);
  land();
  grain(c, { x: x0, y: top - tread, w, h: tread }, 1.5, (x, y) => {
    // Hollowed and paler in the middle, where everyone climbs.
    const worn = Math.exp(-(((x - W / 2) / 380) ** 2)) * 0.2;
    const v = (top - y) / tread;
    const n = fbm(x / 60, y / 6, 890 + i, 4);
    return [
      ...aired(
        light,
        mix(PEAKS.stone, PEAKS.ash, 0.5),
        0.22 + worn - v * 0.3 + (n - 0.5) * 0.6,
      ),
      255,
    ];
  });
  land();
  ink(c, 2, 0.7);
  // The step above throws a little shade on this one's back.
  peaksShade(
    c,
    (g) => g.fillRect(W / 2 - back, top - tread, back * 2, tread * 0.3),
    0.4,
    3,
  );
}

/** What is left of the Echo Captain: a soap bubble's ring, thinning out. */
const BUBBLE = { w: 360, h: 360 } as const;
function bubble(c: Ctx) {
  const m = BUBBLE.w / 2;
  for (const [r, a] of [
    [150, 0.85],
    [141, 0.35],
  ]) {
    const g = c.createLinearGradient(m - r, m - r, m + r, m + r);
    [hex("#fff6e0"), hex("#ffb7c9"), hex("#bfe9ff"), hex("#ffe2a0")].forEach(
      (col, i) => g.addColorStop(i / 3, css(col, a)),
    );
    c.beginPath();
    c.arc(m, m, r, 0, Math.PI * 2);
    c.lineWidth = pen(r === 150 ? 6.6 : 12);
    c.strokeStyle = g;
    c.stroke();
  }
  c.beginPath();
  c.ellipse(m - 72, m - 84, 30, 13, -0.75, 0, Math.PI * 2);
  c.fillStyle = css(hex("#fffaf0"), 0.8);
  c.fill();
}

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

export const HIGH_STEPS_SET = {
  id: "high-steps",
  pictures: {
    "high-steps-far": big((c) => far(c, DUSK), true),
    "high-steps-ring": big((c) => ring(c, DUSK)),
    "high-steps-stair": big((c) => stair(c, DUSK)),
    "high-steps-bubble": { ...BUBBLE, paint: bubble },
  },
} satisfies ScenerySet;
