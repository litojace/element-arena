/**
 * The Promenade's hour: what its sky, its air and its shade are, and how
 * the finished painting is lit.
 */
import {
  clamp01,
  css,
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
import { peaks } from "../../../../comic/scenery/paint/promenade-terrace";
import { TRAIL_H, TRAIL_HORIZON } from "../trail-frame";
import { FAR_W } from "../land";

export interface Lit {
  x: number;
  y: number;
  /** How far its light reaches. */
  reach: number;
  power: number;
}

export interface Hour {
  haze: RGB;
  shade: typeof castShade;
  /** What still water holds: the sky overhead, and low down. */
  above: RGB;
  below: RGB;
  sky(c: Ctx): void;
  /** Light the finished ground, `glare` where the Keeper's doors stand. */
  relight?(c: Ctx, w: number, glare: number, lamps: readonly Lit[]): void;
}

const HY = TRAIL_H * TRAIL_HORIZON;
const FOOT = HY + 90;

/** Midnight as bright as noon, the whole way: the comic's own light. */
export const GLARE: Hour = {
  haze: PROM.glareHaze,
  above: PROM.glareSky,
  below: PROM.glareSkyLow,
  shade: (c, draw, blur = 5 * UNIT) =>
    shadowLayer(c, draw, 0.4, blur, "92,62,40"),
  sky(c) {
    eveningSky(
      c,
      FOOT,
      [
        [0, tone(PROM.glareSky, -0.12)],
        [0.5, mix(PROM.glareSky, PROM.glareSkyLow, 0.3)],
        [1, PROM.glareSkyLow],
      ],
      { col: PROM.white, much: 0.4, seed: 3 },
    );
    stars(c, { n: 150, to: HY * 0.72, seed: 5, a: 0.7 });
    clouds(
      c,
      [
        [420, 214, 44],
        [1180, 176, 56],
        [1720, 236, 38],
        [2390, 190, 50],
        [3080, 226, 46],
      ],
      {
        lit: PROM.white,
        shade: mix(PROM.glareSky, PROM.glareSkyLow, 0.62),
        belly: mix(PROM.glareSky, PROM.glareSkyLow, 0.34),
      },
    );
    c.fillStyle = css(PROM.glareSkyLow);
    c.fillRect(0, FOOT - 2, FAR_W, TRAIL_H);
  },
};

type Light = readonly [number, number, number];
/** What the night leaves of a color, and what a lamp adds. */
const MOON: Light = [0.42, 0.45, 0.78];
const LAMP: Light = [1.1, 0.78, 0.4];
/** The Glare at full, near its doors: a little more than day. */
const NOON: Light = [1.08, 1.04, 0.96];

/** How far into the Glare: 0 at the arch's night, 1 at the doors. */
const into = (x: number, glare: number) => {
  const t = clamp01((x / glare - 0.12) / 0.86);
  return t * t * (3 - 2 * t);
};

/** The mountains past the town: each summit's x, height and half width. */
const RANGE = [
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
] as const;

/** Night at the arch, and brighter with every stop, to the doors' noon. */
export const INTO_THE_GLARE: Hour = {
  haze: mix(PROM.glareHaze, PROM.nightLow, 0.24),
  above: PROM.water,
  below: PROM.waterLit,
  shade: (c, draw, blur = 5 * UNIT) =>
    shadowLayer(c, draw, 0.44, blur, "64,48,58"),
  sky(c) {
    const night = (x: number) => 1 - into(x, FAR_W * 0.86);
    eveningSky(
      c,
      FOOT,
      [
        [0, PROM.nightHigh],
        [0.55, mix(PROM.nightHigh, PROM.nightLow, 0.75)],
        [1, mix(PROM.nightLow, PROM.duskMid, 0.45)],
      ],
      { col: mix(PROM.nightLow, PROM.duskMid, 0.5), much: 0.3, seed: 23 },
    );
    stars(c, { n: 330, to: HY * 0.9, seed: 25, a: 0.95 });
    peaks(c, { base: HY + 34, range: RANGE, seed: 31, col: PROM.peakFar });
    // Mist at the mountains' feet, level across them all.
    const mist = c.createLinearGradient(0, HY - 62, 0, HY + 20);
    mist.addColorStop(0, css(PROM.nightLow, 0));
    mist.addColorStop(1, css(PROM.nightLow));
    c.fillStyle = mist;
    c.fillRect(0, HY - 62, FAR_W, 160);
    // The Glare comes up over it from the east, low first.
    const px = c.canvas.width,
      ph = c.canvas.height,
      k = px / FAR_W;
    const data = c.getImageData(0, 0, px, ph);
    const d = data.data;
    for (let y = 0; y < ph; y++) {
      const low = clamp01(y / k / HY);
      const high = mix(
        tone(PROM.glareSky, -0.06),
        PROM.glareSkyLow,
        low ** 1.2,
      );
      for (let x = 0; x < px; x++) {
        const i = (y * px + x) * 4;
        const day = clamp01((1 - night(x / k)) * (0.8 + low * 0.55));
        // On the way from one to the other it goes through rose and gold.
        const dawn = 4 * day * (1 - day) * (0.2 + low * 0.55);
        for (let ch = 0; ch < 3; ch++) {
          const own = d[i + ch] + (high[ch] - d[i + ch]) * day;
          d[i + ch] = own + (PROM.duskLow[ch] - own) * dawn * 0.62;
        }
      }
    }
    c.putImageData(data, 0, 0);
  },
  relight(c, w, glare, lamps) {
    const pw = c.canvas.width,
      ph = c.canvas.height,
      k = pw / w;
    const data = c.getImageData(0, 0, pw, ph);
    const d = data.data;
    const across = new Float32Array(pw);
    for (let x = 0; x < pw; x++) across[x] = into(x / k, glare);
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
