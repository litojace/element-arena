/**
 * Stonewool Vale at night (the finale's panels 1 and 2): chapter 1's own
 * painting, thing for thing, under a moon where its sun stood (in the west,
 * out of the frame, so every shade still falls the right way), with the
 * Coliseum's gate open and lamps lit in it and in Pillarfoot. In the sky
 * hang the seven Keepers' colours, seven bands that don't quite meet.
 *
 * - `vale-night-far`: the sky, the range, the mesas, the Coliseum, opaque;
 * - `vale-night-mid`: the hills, the road, the pines, where the cast stands;
 * - `vale-night-near`: the opening's tuft of grass, bottom left;
 * - `vale-night-hole`, `vale-night-earth`: the hole the hunt goes down by, and
 *   the earth out of it, props (hole.ts, dug-earth.ts);
 * - `vale-night-lamps`: the lamps the hunt carries (hand-lamps.ts);
 * - `…-soft`: far, middle and lamps out of focus, for a close panel.
 */
import { RAID_BOSSES } from "../../../../../../../packages/shared/src/raid-roster";
import { OCTAVE_NOTES } from "../../../../../../../packages/shared/src/story/octave";
import { FRAME, HORIZON } from "../vale-frame";
import {
  blob,
  bloom,
  clamp01,
  css,
  fbm,
  hex,
  mix,
  rng,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { crowdLamps, HAND_LAMP_SIZE, paintHandLamp } from "./hand-lamps";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { lit, onLayer, relight, rimLight } from "./shallows-light";
import { NEAR_SIZE } from "./vale-ground";
import { coliseum, farPlain, farRange, mesa } from "./vale-land";
import { VALE_SET } from "./vale";
import { DUG_EARTH_SIZE, dugEarth } from "./dug-earth";
import { HOLE_SIZE, hole } from "./hole";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

const NIGHT = {
  zenith: hex("#131a3a"),
  high: hex("#1f2a55"),
  low: hex("#4a5482"),
  haze: hex("#8088ad"),
  moon: hex("#e6ecff"),
  /** What the moon leaves of a colour: far off, then at our feet. */
  far: [104, 116, 176] as RGB,
  ground: [92, 100, 152] as RGB,
  foot: [70, 76, 124] as RGB,
};

/** Where the Coliseum stands (vale.ts), as a part of the width. */
const COLISEUM_X = 0.535;

function sky(c: Ctx) {
  const g = c.createLinearGradient(0, 0, 0, HY + 20);
  g.addColorStop(0, css(NIGHT.zenith));
  g.addColorStop(0.55, css(NIGHT.high));
  g.addColorStop(1, css(NIGHT.low));
  c.fillStyle = g;
  c.fillRect(0, 0, W, HY + 40);
  // The moon, low off the left edge, as the sun was: only its light shows.
  bloom(c, -120, HY - 110, W * 0.42, H * 0.7, NIGHT.haze, 0.5);
  const r = rng(808);
  for (let i = 0; i < 260; i++) {
    const x = r() * W,
      y = r() ** 1.25 * (HY - 60),
      s = 0.8 + r() ** 5 * 2.4;
    if (s > 2.3) bloom(c, x, y, s * 4, s * 4, NIGHT.moon, 0.2);
    blob(c, x, y, s, s, NIGHT.moon, 0.5 + r() * 0.5);
  }
}

/**
 * The seven bands: curtains of light that flow in from both sides toward one
 * place over the Coliseum, each fading out before it gets there, so no two
 * of them ever quite meet. By note, DO first: where each begins and stops
 * (parts of the width) and how high (px), how far it sways, how many times,
 * from where in its sway, and how tall its light hangs.
 */
interface Band {
  x: readonly [from: number, to: number];
  y: readonly [from: number, to: number];
  sway: number;
  waves: number;
  phase: number;
  tall: number;
}
const BANDS: readonly Band[] = [
  { x: [0.02, 0.47], y: [262, 92], sway: 20, waves: 1.3, phase: 0.2, tall: 74 },
  {
    x: [0.13, 0.495],
    y: [330, 168],
    sway: 17,
    waves: 1.6,
    phase: 3.3,
    tall: 58,
  },
  {
    x: [-0.02, 0.41],
    y: [150, 38],
    sway: 18,
    waves: 1.5,
    phase: 1.7,
    tall: 66,
  },
  { x: [1.03, 0.65], y: [126, 26], sway: 16, waves: 1.4, phase: 0.4, tall: 60 },
  { x: [1, 0.585], y: [228, 66], sway: 22, waves: 1.2, phase: 2.6, tall: 78 },
  {
    x: [0.93, 0.56],
    y: [318, 142],
    sway: 19,
    waves: 1.5,
    phase: 4.4,
    tall: 64,
  },
  { x: [0.27, 0.5], y: [352, 236], sway: 12, waves: 1.2, phase: 5.2, tall: 46 },
];
const bandColours = OCTAVE_NOTES.map(({ keeper }) =>
  hex(RAID_BOSSES[keeper].color),
);
const smooth = (k: number) => {
  const q = clamp01(k);
  return q * q * (3 - 2 * q);
};

/** How brightly band `i` shines at (x, y), 0 to 1. */
function shines(i: number, x: number, y: number) {
  const { x: ends, y: high, sway, waves, phase, tall } = BANDS[i];
  const k = (x / W - ends[0]) / (ends[1] - ends[0]);
  if (k <= 0 || k >= 1) return 0;
  const foot =
    high[0] +
    (high[1] - high[0]) * smooth(k) +
    Math.sin(k * waves * Math.PI * 2 + phase) * sway +
    (fbm(x / 190, i * 7, 811, 3) - 0.5) * 34;
  const up = foot - y;
  // Its foot is its clearest line; it thins upward, in soft rays.
  const ray = 0.45 + 1.1 * fbm(x / 22 + up / 90, i * 5, 812, 3);
  const hangs =
    up < 0 ? Math.exp(-((up / 13) ** 2)) : Math.exp(-up / (tall * ray));
  return hangs * smooth(k / 0.4) * smooth((1 - k) / 0.5);
}

function bands(c: Ctx) {
  onLayer(c, (s) =>
    texture(s, 0, 0, W, HY + 6, 2, (x, y) => {
      let lit = 0;
      const sum = [0, 0, 0];
      for (let i = 0; i < BANDS.length; i++) {
        const a = shines(i, x, y);
        if (a < 0.004) continue;
        lit += a;
        bandColours[i].forEach((v, k) => (sum[k] += v * a));
      }
      if (!lit) return [0, 0, 0, 0];
      const col = sum.map((v) => v / lit) as unknown as RGB;
      return [
        ...mix(col, NIGHT.moon, 0.1),
        255 * 0.72 * (1 - Math.exp(-lit * 1.25)),
      ] as [number, number, number, number];
    }),
  );
}

function far(c: Ctx) {
  sky(c);
  bands(c);
  onLayer(c, (s) => {
    farRange(s);
    mesa(s, -60, W * 0.34, HY - 190, 3);
    mesa(s, W * 0.66, W + 80, HY - 215, 8);
    coliseum(s, COLISEUM_X * W, { k: 1, far: 0.22, gate: "open", dust: 0 });
    farPlain(s);
    relight(s, HY - 200, H, NIGHT.far, NIGHT.ground);
  });
  // Lamps inside the open gate.
  lit(c, COLISEUM_X * W, HY - 14, 13);
}

/** Something drawn by day, by moonlight. */
const moonlit = (paint: (c: Ctx) => void) => (c: Ctx) =>
  onLayer(c, (s) => {
    paint(s);
    relight(s, HY, H, NIGHT.ground, NIGHT.foot);
    rimLight(s, { dx: 2.5, dy: 1.5, col: NIGHT.moon, a: 0.1 });
  });

/** A picture of the day's Vale, by moonlight. */
const byMoon = (name: keyof typeof VALE_SET.pictures) =>
  moonlit(VALE_SET.pictures[name].paint);

function mid(c: Ctx) {
  byMoon("vale-mid")(c);
  for (const [k, y] of COTTAGE_WINDOWS) lit(c, W * k, HY + y, 3.5);
}
/** Pillarfoot's windows (vale.ts): the well hides its middle cottage's. */
const COTTAGE_WINDOWS = [
  [0.7037, 54],
  [0.7558, 38],
] as const;

export const VALE_NIGHT_SET = {
  id: "vale-night",
  pictures: {
    "vale-night-far": {
      w: W,
      h: H,
      opaque: true,
      scale: DEN_SCALE,
      paint: far,
    },
    "vale-night-mid": { w: W, h: H, scale: DEN_SCALE, paint: mid },
    "vale-night-near": {
      ...NEAR_SIZE,
      scale: DEN_SCALE,
      paint: byMoon("vale-near"),
    },
    "vale-night-hole": {
      ...HOLE_SIZE,
      scale: DEN_SCALE,
      paint: moonlit(hole),
    },
    "vale-night-earth": {
      ...DUG_EARTH_SIZE,
      scale: DEN_SCALE,
      paint: moonlit(dugEarth),
    },
    "hand-lamp": { ...HAND_LAMP_SIZE, paint: paintHandLamp },
    "vale-night-lamps": { w: W, h: H, scale: DEN_SCALE, paint: crowdLamps },
  },
  soft: {
    "vale-night-far-soft": { from: "vale-night-far", blur: 14 },
    "vale-night-mid-soft": { from: "vale-night-mid", blur: 9 },
    "vale-night-lamps-soft": { from: "vale-night-lamps", blur: 9 },
  },
} satisfies ScenerySet;
