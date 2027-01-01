/**
 * A shadow a page is about, thrown by a lamp behind its figure
 * (ComicActor.lamp): the figure's own shape, laid along the ground from its
 * feet, away from the lamp, over the soft one everybody has there
 * (figure-shade.ts). Whoever stands in one lamp's light has the same kind
 * (owner, 1 Jan): one color, clearest at the feet, softer and paler toward the
 * head, longer the farther from the lamp.
 */
import type { PaintedPose } from "./comic-actors";
import type { PanelSpot } from "./comic-types";
import { el } from "./panel-nodes";

/** How tall a figure is in its picture, px: its shape can be read. */
const TALL = 320;
/** Room round the figure for its soft edge, a share of its height. */
const ROOM = 0.14;
/** How far it reaches toward the viewer, at most, in the figure's heights. */
const LENGTH = 0.72;
/** How far behind the feet's line it starts: under a round foot. */
const UNDER = 0.05;
/** The farthest to the side it ever falls, in the figure's heights, and how
 *  far from the lamp (percent of the panel) it falls two thirds of that. */
const FARTHEST = 1.05,
  ASIDE = 15;
/** It ends this far over its scene's foot, percent of the panel: its head is
 *  seen whole, with the camera in close too (that takes 2 of them). */
const OVER_FOOT = 4;
/** Night stone's own shade, as its posts throw it. */
const TONE = "16, 11, 42";
/**
 * How it changes from the feet (0) to the head (1): how dark it is, and how
 * soft its edge is: its shape made so many times smaller and drawn big again.
 * (No canvas blur: older iPhones have none.)
 */
const ALONG = [
  { at: 0, dark: 0.66, soft: 4 },
  { at: 0.45, dark: 0.54, soft: 8 },
  { at: 1, dark: 0.34, soft: 16 },
] as const;

/** How far to the side it falls (over 0: right), in the figure's heights. */
export const shadowLean = (x: number, lamp: number) =>
  Math.sign(x - lamp) * FARTHEST * (1 - Math.exp(-Math.abs(x - lamp) / ASIDE));

/** A sheet to draw on, `w` by `h` px. */
function sheetOf(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);
  const c = canvas.getContext("2d");
  if (c) c.imageSmoothingQuality = "high";
  return { canvas, c };
}

/** `picture` with its edge `times` as soft: halved and halved, and back. */
function softened(picture: HTMLCanvasElement, times: number) {
  const sizes: number[] = [];
  for (let k = 2; k <= times; k *= 2) sizes.push(k);
  const back = [...sizes].reverse().slice(1);
  return [...sizes, ...back, 1].reduce((from, k) => {
    const { canvas, c } = sheetOf(picture.width / k, picture.height / k);
    c?.drawImage(from, 0, 0, canvas.width, canvas.height);
    return canvas;
  }, picture);
}

/** The figure's shape down to `feet` px of its picture, with room all round. */
function shapeOf(figure: HTMLCanvasElement, feet: number, wide: number) {
  const { canvas, c } = sheetOf(wide, TALL * (1 + 2 * ROOM));
  const room = ROOM * TALL;
  c?.drawImage(
    figure,
    0,
    0,
    figure.width,
    feet,
    room,
    room,
    canvas.width - 2 * room,
    TALL,
  );
  return canvas;
}

/** Paint `shape` as its shadow: each stretch of it as soft and as dark as it is
 *  there, each running over into the next. */
function paintShadow(c: CanvasRenderingContext2D, shape: HTMLCanvasElement) {
  const { width, height } = c.canvas;
  const feet = (1 + ROOM) * TALL;
  ALONG.forEach(({ at, dark, soft }, i) => {
    const part = sheetOf(width, height);
    if (!part.c) return;
    part.c.drawImage(softened(shape, soft), 0, 0);
    part.c.globalCompositeOperation = "source-in";
    const fades = part.c.createLinearGradient(0, feet, 0, feet - TALL);
    const before = ALONG[i - 1],
      after = ALONG[i + 1];
    if (before) fades.addColorStop(before.at, `rgba(${TONE}, 0)`);
    fades.addColorStop(at, `rgba(${TONE}, ${dark})`);
    if (after) fades.addColorStop(after.at, `rgba(${TONE}, 0)`);
    part.c.fillStyle = fades;
    part.c.fillRect(0, 0, width, height);
    c.globalCompositeOperation = "lighter";
    c.drawImage(part.canvas, 0, 0);
  });
}

/**
 * The shadow of a figure standing at `spot`, by a lamp at `lamp` (percent of
 * the panel's width). All it wears casts it, a tall hat too, and nothing
 * under its feet does: there the shadow begins.
 */
export function castShadow(
  { canvas, picture, figure }: PaintedPose,
  spot: PanelSpot,
  lamp: number,
) {
  const wide = picture.right - picture.left,
    tall = figure.bottom - picture.top;
  const perUnit = TALL / tall;
  const shape = shapeOf(
    canvas,
    (canvas.height * tall) / (picture.bottom - picture.top),
    wide * perUnit + 2 * ROOM * TALL,
  );
  const middle =
    ROOM * TALL + ((figure.left + figure.right) / 2 - picture.left) * perUnit;
  const foot = spot.bottom + UNDER * spot.height,
    high = (spot.height * tall) / (figure.bottom - figure.top);
  const length = Math.min(LENGTH, Math.max(0, foot - OVER_FOOT) / high);
  const node = el("canvas", "sc-cast", {
    left: `${spot.x}%`,
    bottom: `${foot - ROOM * high}%`,
    height: `${high * (1 + 2 * ROOM)}%`,
    translate: `${(-100 * middle) / shape.width}% 0`,
    "--feet": `${(100 * (1 + ROOM)) / (1 + 2 * ROOM)}%`,
    "--lean": shadowLean(spot.x, lamp).toFixed(3),
    "--length": length.toFixed(3),
  });
  node.width = shape.width;
  node.height = shape.height;
  const c = node.getContext("2d");
  if (c) paintShadow(c, shape);
  node.setAttribute("aria-hidden", "true");
  return node;
}
