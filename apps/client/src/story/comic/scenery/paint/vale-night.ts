/**
 * Stonewool Vale at night (the finale's panels 1 and 2): chapter 1's own
 * painting, thing for thing, under a moon where its sun stood (in the west,
 * out of the frame, so every shade still falls the right way), with the
 * Coliseum's gate open and lamps lit in it and in Pillarfoot. In the sky
 * hang the seven Keepers' colours, each a band that stops short of closing.
 *
 * - `vale-night-far`: the sky, the range, the mesas, the Coliseum, opaque;
 * - `vale-night-mid`: the hills, the road, the pines, where the cast stands;
 * - `vale-night-near`: the opening's tuft of grass, bottom left;
 * - `vale-night-boulder`: the boulder across the road, a prop;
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
import { crowdLamps } from "./hand-lamps";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { lit, onLayer, relight, rimLight } from "./shallows-light";
import { NEAR_SIZE } from "./vale-ground";
import { coliseum, farPlain, farRange, mesa } from "./vale-land";
import { VALE_SET } from "./vale";
import { BOULDER_SIZE } from "./vale-boulder";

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
 * The seven bands: arches one inside another over the Coliseum, DO's the
 * widest, each soft as an aurora and each open at its crown. The two ends
 * of a band never meet.
 */
const BANDS = {
  /** The outermost, and how much smaller each one inside it is (px). */
  outer: { x: 1330, y: 492 },
  step: { x: 122, y: 41 },
  wide: 0.044,
  /** How far each side of its crown a band stops (radians), by note. */
  gap: [0.2, 0.32, 0.24, 0.38, 0.26, 0.34, 0.42],
};
const bandColours = OCTAVE_NOTES.map(({ keeper }) =>
  hex(RAID_BOSSES[keeper].color),
);

function bands(c: Ctx) {
  const cx = COLISEUM_X * W,
    cy = HY + 6;
  onLayer(c, (s) =>
    texture(s, 0, 0, W, HY + 6, 2, (x, y) => {
      const wave = (fbm(x / 340, y / 210, 811, 3) - 0.5) * 0.045;
      const u = (x - cx) / BANDS.outer.x,
        v = (cy - y) / BANDS.outer.y;
      for (let i = 0; i < bandColours.length; i++) {
        const kx = 1 - (i * BANDS.step.x) / BANDS.outer.x,
          ky = 1 - (i * BANDS.step.y) / BANDS.outer.y;
        const at = Math.hypot(u / kx, v / ky) + wave;
        const across = Math.abs(at - 1) / (BANDS.wide / Math.min(kx, ky));
        if (across >= 1) continue;
        // Its open crown, each end fading off into the dark.
        const lean = Math.abs(Math.atan2(u / kx, v / ky));
        const open = clamp01((lean - BANDS.gap[i]) / 0.2);
        // Curtains: threads of light along it, thinner toward the ground.
        const thread = 0.62 + 0.75 * (fbm(x / 26, y / 300, 812 + i, 2) - 0.3);
        const low = clamp01((v / ky) * 5);
        const a = (1 - across ** 2) * open * thread * low;
        return [
          ...mix(bandColours[i], NIGHT.moon, 0.12),
          255 * 0.6 * clamp01(a),
        ] as [number, number, number, number];
      }
      return [0, 0, 0, 0];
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

/** A picture of the day's Vale, by moonlight. */
const byMoon = (name: keyof typeof VALE_SET.pictures) => (c: Ctx) =>
  onLayer(c, (s) => {
    VALE_SET.pictures[name].paint(s);
    relight(s, HY, H, NIGHT.ground, NIGHT.foot);
    rimLight(s, { dx: 2.5, dy: 1.5, col: NIGHT.moon, a: 0.1 });
  });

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
    "vale-night-boulder": { ...BOULDER_SIZE, paint: byMoon("vale-boulder") },
    "vale-night-lamps": { w: W, h: H, scale: DEN_SCALE, paint: crowdLamps },
  },
  soft: {
    "vale-night-far-soft": { from: "vale-night-far", blur: 14 },
    "vale-night-mid-soft": { from: "vale-night-mid", blur: 9 },
    "vale-night-lamps-soft": { from: "vale-night-lamps", blur: 9 },
  },
} satisfies ScenerySet;
