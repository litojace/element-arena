/**
 * The first flight of the climb (chapter 6): broad basalt steps up through
 * a bench of columns, the Terrace over them, at dusk. The old wax that shut
 * it, and the same wax running off it, are pictures of their own, so one
 * can turn into the other.
 */
import { FRAME } from "../vale-frame";
import { fbm, grain, rng, valueNoise, veil, type Ctx } from "./brush";
import { broadStep, headOfStair, stepOf, type BroadStair } from "./broad-steps";
import { DUSK, PEAKS, aired, type PeaksLight } from "./peaks-light";
import { chestnutTree } from "./peaks-props";
import { along, bench, boulder, obsidian, type Bench } from "./peaks-rock";
import { terraceFromBelow } from "./peaks-terrace";
import { candle, candleGroup } from "./peaks-wax";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";
import { WaxRelief } from "./wax-relief";

const { w: W, h: H } = FRAME;
/** The ground at the bench's foot. */
const GROUND = 676;

const STAIR: BroadStair = {
  x: 2140,
  foot: 712,
  n: 8,
  rise: 46,
  tread: 27,
  half: 250,
  spread: 120,
  worn: 170,
  seed: 951,
};
const HEAD = headOfStair(STAIR);

const FACE: Bench = {
  edge: [
    [-20, 402],
    [760, 352],
    [1500, HEAD],
    [2800, HEAD],
    [3200, 356],
    [3620, 390],
  ],
  top: 22,
  wall: 372,
  col: 50,
  seed: 952,
};
/** The slope over it, before the Terrace's cliff. */
const ABOVE: Bench = {
  edge: [
    [980, 330],
    [1360, 262],
    [2180, 246],
    [2900, 268],
    [3240, 336],
  ],
  top: 26,
  wall: 120,
  col: 26,
  seed: 953,
  far: 0.12,
};

function foot(c: Ctx, light: PeaksLight) {
  terraceFromBelow(
    c,
    { x: 2060, y: 42, w: 560, cliff: 190, seed: 954, far: 0.1 },
    { ...light, sun: PEAKS.basaltLit, dark: Math.max(0.55, light.dark) },
  );
  bench(c, ABOVE, light);
  chestnutTree(c, 1240, along(FACE.edge, 1240) - 8, 236, 955, light, 0.05);
  chestnutTree(c, 2960, along(FACE.edge, 2960) - 8, 200, 956, light, 0.06);
  bench(c, FACE, light);
  c.beginPath();
  c.rect(0, GROUND, W, H - GROUND);
  grain(c, { x: 0, y: GROUND, w: W, h: H - GROUND }, 1.8, (x, y) => {
    const d = (y - GROUND) / (H - GROUND);
    const n = fbm(x / (60 + d * 60), y / (9 + d * 8), 957, 4);
    const grit = (valueNoise(x / 2.3, y / 1.8, 958) - 0.5) * 0.13;
    const trodden = Math.exp(-(((x - STAIR.x) / (420 + d * 500)) ** 2)) * 0.16;
    return [
      ...aired(light, PEAKS.ash, (n - 0.5) * 0.9 + grit + trodden - 0.14),
      255,
    ];
  });
  for (let i = STAIR.n - 1; i >= 0; i--) broadStep(c, STAIR, i, light);
  candleGroup(c, 1180, 724, 190, 961, light);
  candleGroup(c, 2900, 730, 220, 962, light);
  candleGroup(c, 420, 760, 240, 963, light);
  obsidian(c, 3230, 760, 110, 964, light);
  const r = rng(965);
  for (let i = 0; i < 30; i++) {
    const x = r() * W;
    boulder(c, x, GROUND + 14 + r() * 190, 4 + r() * r() * 15, 970 + i, light);
  }
  veil(c, 0, W, 820, H, light.shade, 0, 0.34);
}

// ── the wax ──

/** The wax's own box on the picture. */
const WAX = { x: 1590, y: 236, w: 1110, h: 600 } as const;

/** How far toward us the stair stands at each height, its edges melted. */
const stairDepth = (() => {
  const per = 2;
  const rows = Math.ceil(WAX.h / per);
  const raw = new Float32Array(rows);
  for (let i = 0; i < STAIR.n; i++) {
    const s = stepOf(STAIR, i);
    for (let j = 0; j < rows; j++) {
      const y = WAX.y + j * per;
      raw[j] +=
        Math.min(1, Math.max(0, (y - s.top + s.tread) / s.tread)) * s.rise;
    }
  }
  const soft = raw.map((_, j) => {
    let sum = 0,
      n = 0;
    for (let k = -5; k <= 5; k++)
      if (raw[j + k] !== undefined) {
        sum += raw[j + k];
        n++;
      }
    return (sum / n) * 0.62;
  });
  return (y: number) => {
    const j = Math.min(rows - 1.001, Math.max(0, (y - WAX.y) / per));
    const a = Math.floor(j);
    return soft[a] + (soft[a + 1] - soft[a]) * (j - a);
  };
})();

/** Half the stair's width at height `y`. */
const wideAt = (y: number) => {
  const t = (y - HEAD) / (STAIR.foot - HEAD);
  const up = stepOf(STAIR, STAIR.n - 1).half,
    low = stepOf(STAIR, 0).half;
  return up + (low - up) * Math.min(1, Math.max(0, t));
};
/** 1 on a tread's front edge, where wax spreads before it falls; else 0. */
const spreadAt = (y: number) => {
  let most = 0;
  for (let i = 0; i < STAIR.n; i++) {
    const s = stepOf(STAIR, i);
    most = Math.max(most, 1 - Math.abs(y - s.top + 2) / (s.tread * 0.9));
  }
  return Math.max(0, most);
};

/** One stream of wax down the stair. */
interface Stream {
  /** Where it runs, across the stair (-1 to 1). */
  u: number;
  from: number;
  to: number;
  /** Half its width at the top, and what is left of that at its end. */
  half: number;
  thins: number;
  thick: number;
  bead: number;
  seed: number;
  /** How far it wanders, px. */
  sway?: number;
}
function stream(wax: WaxRelief, o: Stream) {
  const { u, from, to, half, thins, seed, sway = 16 } = o;
  wax.run({
    x: (y) =>
      STAIR.x + u * wideAt(y) + (fbm(y / 150, u * 4, seed, 2) - 0.5) * sway * 2,
    from,
    to,
    half: (t) => {
      const y = from + (to - from) * t;
      // Into its pool it spreads out; hanging, it thins toward its drop.
      const foot = o.bead ? 0 : Math.max(0, (t - 0.88) / 0.12) ** 2 * 0.9;
      return (
        half *
        (1 - (1 - thins) * t + spreadAt(y) * 0.1 + foot) *
        (0.92 + fbm(t * 4, 2, seed + 1, 2) * 0.16)
      );
    },
    thick: o.thick,
    bead: o.bead,
  });
}

/** A puddle: tongues of wax run out over the ground, round at their rims. */
function puddle(
  wax: WaxRelief,
  o: { x: number; y: number; rx: number; ry: number; thick: number },
  seed: number,
) {
  const { x, y, rx, ry, thick } = o;
  wax.lay(
    [x - rx * 1.4, x + rx * 1.4, y - ry * 1.4, y + ry * 1.5],
    (px, py) => {
      const dx = (px - x) / rx,
        dy = (py - y) / ry;
      const far = Math.hypot(dx, dy) || 1;
      const lobe =
        0.84 + fbm((dx / far) * 2.4 + 9, (dy / far) * 1.7 + 5, seed, 2) * 0.32;
      const d = (Math.abs(dx) ** 2.3 + Math.abs(dy) ** 2.3) ** (1 / 2.3) / lobe;
      if (d >= 1) return 0;
      const rim = Math.min(1, ((1 - d) * ry) / (thick * 0.9));
      return thick * Math.sqrt(rim * (2 - rim));
    },
  );
}

/**
 * The sheet over the whole flight, its sides run down in lobes. `kept` says
 * how much of it is left at a place: 1 all, 0 none.
 */
function sheet(
  wax: WaxRelief,
  thick: number,
  seed: number,
  kept: (u: number, y: number) => number = () => 1,
) {
  wax.lay([WAX.x, WAX.x + WAX.w, HEAD - 8, STAIR.foot + 20], (x, y) => {
    const e = x < STAIR.x ? -1 : 1;
    const half =
      wideAt(y) * (0.86 + fbm(y / 110, e * 3 + 9, seed, 2) * 0.16) +
      spreadAt(y) * 7;
    const in_ = (half - Math.abs(x - STAIR.x)) / (thick * 1.1);
    const left = kept((x - STAIR.x) / wideAt(y), y);
    if (in_ <= 0 || left <= 0) return 0;
    const rim = Math.min(1, in_, left);
    // It thins away into the pool at its foot.
    const foot = Math.min(1, (STAIR.foot + 20 - y) / 46);
    return thick * Math.sqrt(rim * (2 - rim)) * foot;
  });
}

/** What stopped on each step hangs over its edge in a fringe of drips. */
function fringe(
  wax: WaxRelief,
  r: () => number,
  o: { each: number; thick: number },
  kept: (u: number, y: number) => number = () => 1,
) {
  for (let i = 0; i < STAIR.n; i++) {
    const s = stepOf(STAIR, i);
    // The lip they hang from: a fold of wax over the edge, deep here and
    // hardly there at all a little farther on.
    wax.lay(
      [STAIR.x - s.half, STAIR.x + s.half, s.top - 22, s.top + 46],
      (x, y) => {
        const u = (x - STAIR.x) / s.half;
        const fold = fbm(x / 58, i * 5, 1101, 3);
        const left = Math.min(
          1,
          kept(u, s.top - 4) * 2,
          (0.97 - Math.abs(u)) * 9,
          (fold - 0.3) * 5,
        );
        if (left <= 0) return 0;
        const at = y - s.top + 4 - (fbm(x / 80, i * 3, 1102, 2) - 0.5) * 18;
        const deep = (5 + Math.max(0, fold - 0.34) * 78) * left;
        const v = at / (at < 0 ? 15 * left : deep);
        if (v * v >= 1) return 0;
        return Math.sqrt(1 - v * v) * (o.thick + 4) * Math.sqrt(left);
      },
    );
    for (let k = 0; k < o.each; k++) {
      const u = -0.96 + ((k + 0.5 + (r() - 0.5) * 0.9) / o.each) * 1.92;
      const long = r() ** 2,
        half = 4 + r() ** 1.6 * 13;
      if (kept(u, s.top - 6) < 0.5) continue;
      stream(wax, {
        u,
        from: s.top - 8,
        // Never so short that it is only a ball.
        to:
          s.top +
          Math.max(half * 2.4, s.rise * (0.3 + long * 1.2) * (i ? 1 : 0.7)),
        half: half * 1.15,
        thins: 0.62,
        thick: o.thick + half,
        bead: 0.12,
        seed: 1100 + i * 30 + k,
        sway: 3,
      });
    }
  }
}

const FOOT_POOL = {
  x: STAIR.x + 14,
  y: STAIR.foot + 22,
  rx: 470,
  ry: 58,
} as const;
const HEAD_POOL = { x: STAIR.x, y: HEAD - 8, rx: 330, ry: 24 } as const;

/** Candle stubs left on it: across the stair, on which step, height, half width. */
const STUBS = [
  [-0.5, 7, 66, 15],
  [-0.37, 7, 38, 12],
  [0.44, 5, 78, 18],
  [0.57, 5, 44, 14],
  [-0.64, 2, 84, 20],
] as const;

/** Shut: the whole flight under it, set hard. */
function shut(c: Ctx, light: PeaksLight, curtains: boolean) {
  const wax = new WaxRelief(WAX, stairDepth);
  puddle(wax, { ...FOOT_POOL, thick: 20 }, 982);
  sheet(wax, 20, 984);
  puddle(wax, { ...HEAD_POOL, thick: 20 }, 981);
  const r = rng(983);
  const n = curtains ? 12 : 30;
  for (let i = 0; i < n; i++) {
    const stout = i % 3 === 0;
    const down = r() < (curtains ? 0.4 : 0.55);
    const half = stout ? 26 + r() * 16 : 8 + r() * 10;
    stream(wax, {
      u: -0.93 + ((i + 0.5 + (r() - 0.5) * 0.8) / n) * 1.86,
      from: HEAD - 4,
      to: down
        ? STAIR.foot + 10
        : HEAD + (0.35 + r() * 0.5) * (STAIR.foot - HEAD),
      half,
      thins: down ? 0.9 : 0.55,
      thick: 24 + half * 0.55,
      bead: down ? 0 : 0.18,
      seed: 990 + i,
    });
  }
  if (curtains) fringe(wax, r, { each: 21, thick: 22 });
  wax.paint(c, light, { wet: 0, seed: 985 });
  // The candles it came from, burned down where they stood, stuck fast.
  const collars = new WaxRelief(WAX, stairDepth);
  STUBS.forEach(([u, i, h, w], k) => {
    const s = stepOf(STAIR, i);
    const x = STAIR.x + u * s.half,
      y = s.top - 2;
    candle(c, x, y, h, w, 1300 + k, light);
    puddle(
      collars,
      { x, y: y + w * 0.24, rx: w * 1.8, ry: w * 0.6, thick: 5 },
      1290 + k,
    );
  });
  collars.paint(c, light, { wet: 0, seed: 1289, shade: 0, bare: true });
}

/**
 * What is left as it melts: thick by the sides and the top, open in the
 * middle, the holes ragged.
 */
const melting = (u: number, y: number) => {
  const t = (y - HEAD) / (STAIR.foot - HEAD);
  const patch = fbm(u * 3.2 + 4, y / 74, 1405, 3) - 0.5;
  return (
    (Math.abs(u) - 0.5) * 3.4 +
    patch * 3.2 -
    0.28 -
    t * 0.15 +
    (t < 0.1 ? 0.6 : 0)
  );
};

/** Running: it opens over the steps in patches, streams bright between. */
function running(c: Ctx, light: PeaksLight) {
  const wax = new WaxRelief(WAX, stairDepth);
  puddle(wax, { ...FOOT_POOL, y: STAIR.foot + 34, ry: 62, thick: 11 }, 1402);
  puddle(wax, { ...HEAD_POOL, rx: 290, ry: 17, thick: 9 }, 1401);
  sheet(wax, 12, 984, melting);
  fringe(wax, rng(1403), { each: 22, thick: 11 }, melting);
  for (const [i, [u, from, half, to]] of (
    [
      [-0.72, 0.1, 13, 1],
      [-0.5, 0, 9, 1],
      [-0.29, 0, 6, 0.45],
      [0.07, 0, 8, 0.74],
      [0.24, 0, 7, 1],
      [0.46, 0, 7, 0.52],
      [0.63, 0.05, 12, 1],
      [0.82, 0.2, 14, 1],
    ] as const
  ).entries())
    stream(wax, {
      u,
      from: HEAD - 2 + (STAIR.foot - HEAD) * from,
      to: HEAD + (STAIR.foot + 22 - HEAD) * to,
      half,
      thins: to === 1 ? 0.8 : 0.55,
      thick: half * 0.7 + 7,
      bead: to === 1 ? 0 : 0.35,
      seed: 1410 + i,
      sway: 26,
    });
  wax.paint(c, light, { wet: 1, seed: 1404, shade: 0.42 });
}

const big = (paint: (c: Ctx) => void): ScenePicture => ({
  w: W,
  h: H,
  scale: DEN_SCALE,
  paint,
});
/** A picture of the wax alone, cut to its box. */
const waxOnly = (paint: (c: Ctx) => void): ScenePicture => ({
  w: WAX.w,
  h: WAX.h,
  scale: DEN_SCALE,
  paint(c) {
    c.save();
    c.translate(-WAX.x, -WAX.y);
    paint(c);
    c.restore();
  },
});

export const CLIMB_SET = {
  id: "climb",
  pictures: {
    "climb-foot": big((c) => foot(c, DUSK)),
    "climb-wax-a": waxOnly((c) => shut(c, DUSK, false)),
    "climb-wax-b": waxOnly((c) => shut(c, DUSK, true)),
    "climb-wax-running": waxOnly((c) => running(c, DUSK)),
  },
} satisfies ScenerySet;
