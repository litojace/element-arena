/**
 * Somebody under flour: white over fur, scarf and goggles alike, the lines and
 * the form still there, the eyes, the inside of the mouth and what it holds clean. It lies in patches
 * as it is patted off.
 */
import { INSIDE, TONGUE } from "../../../engine/talking-heads";
import { rgbOf } from "../../../engine/alone";
import { clamp } from "../../../engine/time";

/** Flour in light, and how much of a shade under it still shows. */
const FLOUR = [255, 251, 243] as const,
  SHADES = 0.16;
/** Ink stays ink: what is darker than the first of these keeps its color,
 *  what is lighter than the second is as white as it gets. */
const INK = [0.31, 0.47] as const;
/** How wide a patch is, in the sheet's pixels, and how soft its edge. */
const PATCH = 110,
  EDGE = 0.34;
/** And how small its grains, broken up again at twice that. */
const GRAIN = 26;
/** White at its thickest, so that whose fur it is can be told. */
const THICK = 0.94;

/** From the mouth's dark to its tongue, and so far off that line is still in
 *  the mouth. */
const [DARK, PINK] = [rgbOf(INSIDE), rgbOf(TONGUE)],
  WAY = PINK.map((v, ch) => v - DARK[ch]),
  WAY_LONG = WAY.reduce((sum, v) => sum + v * v, 0),
  IN_MOUTH = 16;
function isInMouth(r: number, g: number, b: number) {
  const off = [r - DARK[0], g - DARK[1], b - DARK[2]],
    k = clamp(off.reduce((sum, v, ch) => sum + v * WAY[ch], 0) / WAY_LONG);
  return Math.hypot(...off.map((v, ch) => v - WAY[ch] * k)) < IN_MOUTH;
}
const soft = (from: number, to: number, v: number) => {
  const k = clamp((v - from) / (to - from));
  return k * k * (3 - 2 * k);
};
const hash = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Even patches, 0 to 1, always the same at a place. */
function patches(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)],
    [u, v] = [soft(0, 1, x - i), soft(0, 1, y - j)],
    top = hash(i, j) * (1 - u) + hash(i + 1, j) * u,
    low = hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u;
  return top * (1 - v) + low * v;
}
/** How much flour is on a place: all of it at 1, patches below, none at 0. */
function lies(amount: number, x: number, y: number) {
  if (amount >= 1) return 1;
  // Broad drifts, broken up by fine grains.
  const at =
    0.62 * patches(x / PATCH, y / PATCH) +
    0.24 * patches(x / GRAIN, y / GRAIN) +
    0.14 * patches((1.6 * x + y) / GRAIN, (1.6 * y - x) / GRAIN);
  const line = 1 - amount;
  return soft(line - EDGE, line + EDGE, at);
}

/** Flour what `picture` has; `clean` is drawn alone and whatever of it shows
 *  there stays as it is. */
export function flour(
  picture: CanvasRenderingContext2D,
  amount: number,
  clean: CanvasRenderingContext2D,
) {
  const { width, height } = picture.canvas,
    image = picture.getImageData(0, 0, width, height),
    { data } = image,
    kept = clean.getImageData(0, 0, width, height).data;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const same =
      kept[i + 3] > 128 &&
      Math.abs(data[i] - kept[i]) +
        Math.abs(data[i + 1] - kept[i + 1]) +
        Math.abs(data[i + 2] - kept[i + 2]) <
        24;
    if (same || isInMouth(data[i], data[i + 1], data[i + 2])) continue;
    const n = i / 4,
      light = (0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]) / 255,
      k =
        THICK *
        soft(INK[0], INK[1], light) *
        lies(amount, n % width, Math.floor(n / width)),
      shade = 1 - SHADES * (1 - light);
    for (let ch = 0; ch < 3; ch++)
      data[i + ch] += (FLOUR[ch] * shade - data[i + ch]) * k;
  }
  picture.putImageData(image, 0, 0);
}
