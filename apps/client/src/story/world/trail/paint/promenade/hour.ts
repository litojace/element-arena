/**
 * The Promenade's hour: what its sky, its air and its shade are, and how
 * the finished painting is lit.
 */
import {
  clamp01,
  mix,
  shadowLayer,
  tone,
  UNIT,
  type castShade,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import {
  clouds,
  eveningSky,
  stars,
} from "../../../../comic/scenery/paint/promenade-ends";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import {
  peaks,
  type Summit,
} from "../../../../comic/scenery/paint/promenade-terrace";
import { TRAIL_H, TRAIL_HORIZON } from "../trail-frame";
import { FAR_W } from "../land";

export interface Lit {
  x: number;
  y: number;
  /** How far its light reaches. */
  reach: number;
  power: number;
}

export const HY = TRAIL_H * TRAIL_HORIZON;
export const FOOT = HY + 90;

type Light = readonly [number, number, number];
/** What the night leaves of a color, and what a lamp adds. */
const MOON: Light = [0.42, 0.45, 0.78];
const LAMP: Light = [1.1, 0.78, 0.4];
/** The Glare at full, near its doors: a little more than day. */
const NOON: Light = [1.08, 1.04, 0.96];

/** A stretch of the way over which the night turns to the Glare. */
type Turn = readonly [from: number, to: number];
/**
 * The West Arch is the border: night outside it and just under it, and the
 * Glare all round by the second stage. The sky's turn ends sooner than the
 * ground's: it pans slower, so its part over a stop lies farther west.
 */
const GROUND_TURN: Turn = [330, 1560];
const SKY_TURN: Turn = [330, 1330];

/** How far into the Glare: 0 in the night, 1 in the full midnight noon. */
const glareAt = (x: number, [from, to]: Turn) => {
  const t = clamp01((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** The mountains past the town: each summit's x, height and half width. */
export const RANGE: readonly Summit[] = [
  [60, 96, 300],
  [390, 138, 330],
  [760, 104, 300],
  [1120, 156, 360],
  [1490, 112, 310],
  [1850, 142, 340],
  [2230, 178, 390],
  [2610, 120, 320],
  [2960, 150, 350],
  [3390, 126, 360],
];
/** Behind the town's roofs, where the mountains sink into the haze. */
const NIGHT_HAZE = mix(PROM.nightLow, PROM.duskMid, 0.3);

/** The mountains' colors: dark bodies by night, pale ones in the Glare. */
function rangeAir(col: RGB, height: number, x: number): RGB {
  const low = clamp01(1 - height * 1.15);
  const night = mix(col, NIGHT_HAZE, low ** 1.7);
  const day = glareAt(x, SKY_TURN);
  if (day <= 0) return night;
  const pale = mix(tone(PROM.glareSky, -0.1), PROM.glareSkyLow, low ** 0.8);
  const bright = mix(pale, tone(col, 0.5), 0.14);
  const dawn = 4 * day * (1 - day) * 0.3;
  return mix(mix(night, bright, day), PROM.duskLow, dawn);
}

/**
 * The top of the midnight noon: still a deep blue, so its stars show and
 * the map's own title, cream over it, reads at 3 to 1 or better.
 */
const NOON_HIGH = mix(PROM.glareSky, PROM.nightLow, 0.42);

/** The night sky, then the Glare coming up over it from the east. */
function turningSky(c: Ctx) {
  eveningSky(
    c,
    FOOT,
    [
      [0, PROM.nightHigh],
      [0.55, mix(PROM.nightHigh, PROM.nightLow, 0.75)],
      [1, NIGHT_HAZE],
    ],
    { col: mix(PROM.nightLow, PROM.duskMid, 0.5), much: 0.3, seed: 23 },
  );
  stars(c, STARS);
  const pw = c.canvas.width,
    ph = c.canvas.height,
    k = pw / FAR_W;
  const data = c.getImageData(0, 0, pw, ph);
  const d = data.data;
  for (let y = 0; y < ph; y++) {
    const low = clamp01(y / k / HY);
    const noon = mix(NOON_HIGH, PROM.glareSkyLow, low ** 1.25);
    for (let x = 0; x < pw; x++) {
      const i = (y * pw + x) * 4;
      // Low down it comes first; the stars stay, faint, to the end.
      const turned = clamp01(glareAt(x / k, SKY_TURN) * (0.86 + low * 0.5));
      const star = clamp01((d[i] - 90) / 165) * (1 - low * 0.7);
      const day = turned * (1 - star * 0.45);
      const dawn = 4 * turned * (1 - turned) * (0.2 + low * 0.55);
      for (let ch = 0; ch < 3; ch++) {
        const own = d[i + ch] + (noon[ch] - d[i + ch]) * day;
        d[i + ch] = own + (PROM.duskLow[ch] - own) * dawn * 0.62;
      }
    }
  }
  c.putImageData(data, 0, 0);
}

/** The night's stars, by the Glare hidden. */
export const STARS = { n: 330, to: HY * 0.9, seed: 39, a: 0.95 } as const;

/**
 * The clouds the Glare has washed out: none where it is night, each low in
 * a gap between two mountains, under the map's title.
 */
export const CLOUDS = [
  [1690, 214, 34],
  [2050, 206, 38],
  [2440, 212, 34],
  [2800, 200, 40],
] as const;

export const PROMENADE_HOUR = {
  haze: mix(PROM.glareHaze, PROM.nightLow, 0.24),
  above: mix(PROM.glareSky, PROM.water, 0.4),
  below: PROM.waterLit,
  shade: ((c, draw, blur = 5 * UNIT) =>
    shadowLayer(c, draw, 0.44, blur, "64,48,58")) as typeof castShade,
  sky(c: Ctx) {
    turningSky(c);
    clouds(c, CLOUDS, {
      lit: PROM.white,
      shade: mix(PROM.glareSky, PROM.glareSkyLow, 0.62),
      belly: mix(PROM.glareSky, PROM.glareSkyLow, 0.34),
    });
    peaks(c, {
      base: HY + 40,
      range: RANGE,
      seed: 31,
      col: PROM.peak,
      air: rangeAir,
      joins: 34,
      snow: "gullies",
    });
  },
  /** Light the finished ground by the hour, and by each lamp at night. */
  relight(c: Ctx, w: number, lamps: readonly Lit[]) {
    const pw = c.canvas.width,
      ph = c.canvas.height,
      k = pw / w;
    const data = c.getImageData(0, 0, pw, ph);
    const d = data.data;
    const across = new Float32Array(pw);
    for (let x = 0; x < pw; x++) across[x] = glareAt(x / k, GROUND_TURN);
    for (let y = 0; y < ph; y++)
      for (let x = 0; x < pw; x++) {
        const i = (y * pw + x) * 4;
        if (!d[i + 3]) continue;
        const day = across[x];
        let near = 0;
        if (day < 1)
          for (const l of lamps) {
            const q = Math.hypot(x / k - l.x, (y / k - l.y) * 1.25) / l.reach;
            if (q < 1) near += l.power * (1 - q) ** 2;
          }
        near = Math.min(1.35, near) * (1 - day);
        for (let ch = 0; ch < 3; ch++)
          d[i + ch] *= MOON[ch] + (NOON[ch] - MOON[ch]) * day + LAMP[ch] * near;
      }
    c.putImageData(data, 0, 0);
  },
};
