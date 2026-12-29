/**
 * Somebody under flour: white over fur, scarf and goggles alike, the lines and
 * the form still there, the eyes, the inside of the mouth and what it holds clean. It lies in patches
 * as it is patted off.
 */
import { INSIDE, TONGUE } from "../../../engine/talking-heads";
import { rgbOf } from "../../../engine/alone";
import { newCanvas } from "../../../engine/paint";
import { clamp, mix } from "../../../engine/time";

/** Flour in light, and how much of a shade under it still shows. */
const FLOUR = [250, 250, 252] as const,
  SHADES = 0.12;
/** Ink stays ink: what is darker than the first of these keeps its color,
 *  what is lighter than the second is as white as it gets. */
const INK = [0.31, 0.47] as const;
/** How wide a patch is, in the sheet's pixels, and how soft its edge. */
const PATCH = 110,
  EDGE = 0.34;
/** And how small its grains, broken up again at twice that. */
const GRAIN = 26;
/** Where somebody all white has the least of it. */
const THINNEST = 0.76;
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
/** How far a pixel is paint and not a drawn line, 0 to 1. */
export const isPaint = (r: number, g: number, b: number) =>
  soft(...INK, (0.3 * r + 0.59 * g + 0.11 * b) / 255);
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
  // (All white, it is still thinner here than there: the fur shows through.)
  if (amount >= 1)
    return mix(THINNEST, 1, soft(0.25, 0.6, patches(x / PATCH, y / PATCH)));
  // Broad drifts, broken up by fine grains.
  const at =
    0.62 * patches(x / PATCH, y / PATCH) +
    0.24 * patches(x / GRAIN, y / GRAIN) +
    0.14 * patches((1.6 * x + y) / GRAIN, (1.6 * y - x) / GRAIN);
  const line = 1 - amount;
  return soft(line - EDGE, line + EDGE, at);
}

/** Flour's own shade, and how deep it is at the most. */
const SHADE = [186, 176, 208] as const,
  SHADED = 0.62;
/** How much less flour stays in a crease, and on glass. */
const CREASED = 0.75,
  ON_GLASS = 0.45;
/** White over one pixel of `data`: `k` of it, 0 to 1, in so much shade. Ink
 *  stays ink. */
function whiten(data: Uint8ClampedArray, i: number, much: number, under = 0) {
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]],
    light = (0.3 * r + 0.59 * g + 0.11 * b) / 255,
    k = THICK * isPaint(r, g, b) * much,
    shade = 1 - SHADES * (1 - light);
  for (let ch = 0; ch < 3; ch++)
    data[i + ch] +=
      (mix(FLOUR[ch], SHADE[ch], SHADED * under) * shade - data[i + ch]) * k;
}
/** Where `kept` shows the same as `data`, or a mouth is: left as it is. */
function staysClean(
  data: Uint8ClampedArray,
  i: number,
  kept: Uint8ClampedArray,
) {
  const same =
    kept[i + 3] > 128 &&
    Math.abs(data[i] - kept[i]) +
      Math.abs(data[i + 1] - kept[i + 1]) +
      Math.abs(data[i + 2] - kept[i + 2]) <
      24;
  return same || isInMouth(data[i], data[i + 1], data[i + 2]);
}
/** The sheet this many times smaller is enough to find what looks up in. */
const COARSE = 4;
/** What is blue and light: goggles, and what else of glass there is. */
const isGlass = (data: Uint8ClampedArray, i: number) =>
  data[i + 2] - data[i] > 45 && data[i + 1] > 150;
/** For each pixel, from the picture's lines: how far it is in shade, just over
 *  the line that ends a round form below (chin, belly, ears, tail), and how
 *  deep in a crease, between lines, 0 to 1. */
function formOf(of: CanvasRenderingContext2D) {
  const { width, height } = of.canvas,
    small = [width / COARSE, height / COARSE] as const,
    lines = newCanvas(...small);
  lines.c.drawImage(of.canvas, 0, 0, ...small);
  const image = lines.c.getImageData(0, 0, ...small),
    { data } = image;
  const solid = (i: number) => image.data[i + 3] >= 128,
    /** Whether a line is within it: its outline is no crease. */
    isWithin = (i: number) =>
      [1, -1, small[0], -small[0]].every((way) => solid(i + 4 * OUTLINE * way));
  const within = lines.c.createImageData(...small),
    all = lines.c.createImageData(...small);
  for (let i = 0; i < data.length; i += 4) {
    const light = 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2],
      line = light < INK[0] * 255;
    // (Outside it counts as a line: that is where a form ends.)
    all.data[i + 3] = !solid(i) || line ? 255 : 0;
    within.data[i + 3] = solid(i) && line && isWithin(i) ? 255 : 0;
  }
  lines.c.putImageData(all, 0, 0);
  const inner = newCanvas(...small);
  inner.c.putImageData(within, 0, 0);
  const spread = (from: HTMLCanvasElement, by: number) => {
    const soft = newCanvas(width, height);
    soft.c.filter = `blur(${by}px)`;
    soft.c.drawImage(from, 0, 0, width, height);
    const { data } = soft.c.getImageData(0, 0, width, height);
    return (x: number, y: number) =>
      y < 0 || y >= height ? 255 : data[4 * (y * width + x) + 3];
  };
  const wide = spread(lines.canvas, FORM.deep * 0.5),
    near = spread(inner.canvas, FORM.crease);
  return {
    under: (x: number, y: number) =>
      soft(0.06, 0.5, (wide(x, y + FORM.deep) - wide(x, y - FORM.deep)) / 255),
    crease: (x: number, y: number) => soft(0.05, 0.26, near(x, y) / 255),
  };
}
/** Wider than its outline, in the coarse picture's pixels. */
const OUTLINE = 5;
/** In the sheet's pixels: how deep the shade is, and how wide a crease. */
const FORM = { deep: 34, crease: 13 } as const;
/** So much of it stays where it is hard to pat off. */
const STAYS = 1;
/** How far a pixel is one of those that `on` shows, 0 to 1. */
function isOn(data: Uint8ClampedArray, i: number, on?: Uint8ClampedArray) {
  if (!on?.[i + 3]) return 0;
  const off = [0, 1, 2].reduce(
    (sum, ch) => sum + Math.abs(data[i + ch] - on[i + ch]),
    0,
  );
  return off < 24 ? on[i + 3] / 255 : 0;
}
/** Flour what `picture` has; `clean` is drawn alone and whatever of it shows
 *  there stays as it is. What shows of `stays` keeps its flour, however little
 *  `amount` is. */
export function flour(
  picture: CanvasRenderingContext2D,
  amount: number,
  clean: CanvasRenderingContext2D,
  stays?: CanvasRenderingContext2D,
) {
  const { width, height } = picture.canvas,
    image = picture.getImageData(0, 0, width, height),
    { data } = image,
    white = stays?.getImageData(0, 0, width, height).data,
    form = formOf(picture),
    kept = clean.getImageData(0, 0, width, height).data;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3] || staysClean(data, i, kept)) continue;
    const [x, y] = [(i / 4) % width, Math.floor(i / 4 / width)],
      holds =
        (1 - CREASED * form.crease(x, y)) *
        (isGlass(data, i) ? 1 - ON_GLASS : 1),
      much = Math.max(
        lies(amount, x, y),
        isOn(data, i, white) * lies(STAYS, x, y),
      );
    whiten(data, i, much * holds, form.under(x, y));
  }
  picture.putImageData(image, 0, 0);
}
/** Round little grains, turned so that no row of them shows. */
const grains = (x: number, y: number) =>
  0.5 * patches(x / 19, y / 19) +
  0.5 * patches((0.8 * x + 0.6 * y) / 13, (0.8 * y - 0.6 * x) / 13);
/** How white one of them is. */
const SPECKS = 0.42;
/** For each pixel, 0 to 255, how much it lies under open air from above and
 *  not from below: a soft band `deep` pixels thick along every upper edge. */
function looksUp(of: HTMLCanvasElement, deep: number) {
  const { width, height } = of,
    small = [width / COARSE, height / COARSE] as const,
    air = newCanvas(...small),
    blurred = newCanvas(...small);
  air.c.fillRect(0, 0, ...small);
  air.c.globalCompositeOperation = "destination-out";
  air.c.drawImage(of, 0, 0, ...small);
  blurred.c.filter = `blur(${(deep * 0.42) / COARSE}px)`;
  blurred.c.drawImage(air.canvas, 0, 0);
  const whole = newCanvas(width, height);
  whole.c.drawImage(blurred.canvas, 0, 0, width, height);
  const { data } = whole.c.getImageData(0, 0, width, height),
    off = Math.round(deep / 2);
  return (x: number, y: number) => {
    const at = (row: number) =>
      row < 0 || row >= height ? 255 : data[4 * (row * width + x) + 3];
    return (at(y - off) - at(y + off)) / 255;
  };
}
/** What came down on something: a cap on whatever looks up, `deep` pixels
 *  thick with a ragged lower edge, and a few grains below it. */
export function dust(
  picture: CanvasRenderingContext2D,
  { deep, much }: { deep: number; much: number },
  clean?: CanvasRenderingContext2D,
) {
  const { width, height } = picture.canvas,
    up = looksUp(picture.canvas, deep),
    image = picture.getImageData(0, 0, width, height),
    { data } = image,
    kept = clean?.getImageData(0, 0, width, height).data;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = 4 * (y * width + x);
      if (!data[i + 3] || (kept && staysClean(data, i, kept))) continue;
      const rag = 0.22 * patches(x / (deep * 0.6), y / (deep * 0.6)),
        cap = soft(0.16 + rag, 0.34 + rag, up(x, y)),
        grain = SPECKS * soft(0.6, 0.74, grains(x, y));
      whiten(data, i, much * Math.max(cap, grain));
    }
  picture.putImageData(image, 0, 0);
}
