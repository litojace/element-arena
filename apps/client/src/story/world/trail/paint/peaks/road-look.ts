/**
 * The Peaks' road: worn setts through the village, a track over the
 * canyon's sand and the grove's earth, packed ash trodden pale on the climb.
 */
import {
  clamp01,
  fbm,
  hash01,
  mix,
  valueNoise,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import {
  DUSK,
  PEAKS,
  aired,
} from "../../../../comic/scenery/paint/peaks-light";
import { boulder } from "../../../../comic/scenery/paint/peaks-rock";
import type { RoadLook } from "../trail-road";
import { DRIFT, SAND } from "./cover";
import { coversAt, type Cover, type Zone } from "./zones";

const SETT = 17;
const COURSES = 6;

/** Basalt setts, six courses across, polished down the middle by feet. */
function settsAt(s: number, x: number, y: number): RGB {
  const v = ((s + 1) / 2) * COURSES + (fbm(x / 70, s, 51, 2) - 0.5) * 0.3;
  const row = Math.floor(v);
  const u = x / SETT + (row % 2) * 0.5 + (hash01(row, 52) - 0.5) * 0.3;
  const n = Math.floor(u);
  const edge = Math.min((u - n) * 1.5, (n + 1 - u) * 1.5, v - row, row + 1 - v);
  const k =
    0.16 +
    (hash01(n, row + 53) - 0.5) * 0.3 +
    clamp01(0.6 - Math.abs(s)) * 0.3 +
    (fbm(x / 6, y / 4, 54, 2) - 0.5) * 0.3;
  if (edge < 0.12) return aired(DUSK, PEAKS.ashShade, -0.34);
  return aired(DUSK, mix(PEAKS.stone, PEAKS.ash, 0.4), k);
}

/** A trodden track in `base`, paler where feet go, two ruts in it. */
function trackAt(base: RGB, pale: RGB, s: number, x: number, y: number): RGB {
  let k = (fbm(x / 55, y / 12, 55, 3) - 0.5) * 0.4;
  k += (fbm(x / 9, y / 4, 56, 2) - 0.5) * 0.24;
  for (const rut of [-0.44, 0.44]) {
    const d = Math.abs(s - rut - (fbm(x / 240, rut, 57, 2) - 0.5) * 0.14);
    k -= clamp01(1 - d / 0.15) * 0.26;
  }
  k -= clamp01(Math.abs(s) - 0.74) * 1.1;
  return aired(
    DUSK,
    mix(base, pale, clamp01(0.9 - Math.abs(s) * 0.8)),
    k + 0.14,
  );
}

const TRODDEN: Readonly<
  Record<Cover, (s: number, x: number, y: number) => RGB>
> = {
  flags: settsAt,
  sand: (s, x, y) => trackAt(SAND, DRIFT, s, x, y),
  ash: (s, x, y) => trackAt(PEAKS.ash, PEAKS.ashLit, s, x, y),
  leaves: (s, x, y) =>
    trackAt(mix(PEAKS.bark, PEAKS.ash, 0.55), PEAKS.ash, s, x, y),
};

export const peaksRoad = (zones: readonly Zone[]): RoadLook => ({
  base: PEAKS.ash,
  shade: PEAKS.basaltDeep,
  wear: 9,
  at(s, x, y) {
    const [[first, a], next] = coversAt(zones, x, y);
    let col = TRODDEN[first](s, x, y);
    if (next) col = mix(col, TRODDEN[next[0]](s, x, y), 1 - a);
    const grit = (valueNoise(x / 1.6, y / 1.6, 58) - 0.5) * 0.14;
    return mix(col, grit > 0 ? DUSK.sun : DUSK.shade, Math.abs(grit));
  },
  litter: (c, x, y, size, seed) => boulder(c, x, y, size * 0.8, seed, DUSK),
});
