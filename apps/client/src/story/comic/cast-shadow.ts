/**
 * A shadow with a shape, in the chapter about shadows (owner, 1 Jan): thrown
 * by the light behind a figure (Backdrop.throws), its own shape laid along the
 * ground from its feet, away from that light, over the soft one everybody has
 * there (figure-shade.ts). The light is the place's, so whoever stands on that
 * ground has the same kind: one color, clearest at the feet, softer and paler
 * toward the head, longer the farther from the light.
 */
import type { Backdrop, ThrowingLight } from "./backdrops/backdrop";
import type { PaintedPose } from "./comic-actors";
import { alwaysSeen, cameraOf, shadeLeft, stillAlpha } from "./comic-timing";
import type { ComicActor, ComicPanel } from "./comic-types";
import { el } from "./panel-nodes";
import { fadeShadow } from "./shade-node";
import { across, PAGE_SHAPE, standOf } from "./figure-shade";

/** How tall a figure is in its picture, px: its shape can be read. */
const TALL = 320;
/** Room round the figure for its soft edge, a share of its height. */
const ROOM = 0.14;
/** How far it reaches toward the viewer, at most, in the figure's heights. */
const LENGTH = 0.72;
/** How far behind the feet's line it starts: under a round foot. */
const UNDER = 0.05;
/** The farthest to the side it ever falls, in the figure's heights, and how
 *  far from the light (in the panel's heights) it falls two thirds of that. */
const FARTHEST = 1.05,
  ASIDE = 0.375;
/** It ends this far over its ground's front edge (the scene's foot), and over
 *  the foot of what the camera shows, percent of the panel: its head is seen
 *  whole. */
const OVER_FOOT = 4,
  OVER_SEEN = 2;
/** It falls no flatter than so much aside for one toward us: where there is
 *  little ground in front, it would be a streak. */
const FLATTEST = 3.3;
/** It is never cut to less of its length than this by the picture's side. */
const SHORTEST = 0.6;
/** What is kept of its picture, once soft: nothing in it is finer. */
const KEPT = 1 / 2;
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

/**
 * Whether `a` throws its shape at `place`. Nobody whose feet aren't on that
 * ground does, nor anybody without a shadow (a copy, an Echo).
 */
export const throwsShape = (a: ComicActor, { throws, ground }: Backdrop) =>
  !!throws &&
  ground !== "none" &&
  !a.noShadow &&
  !a.on &&
  !a.floats &&
  !a.onlySoft &&
  !a.layer;

/**
 * How far to the side it falls (over 0: right), in the figure's heights, from
 * `x`, in the panel's heights right of its middle.
 */
export function shadowLean(x: number, light: ThrowingLight) {
  if ("lean" in light) return light.lean;
  const from = x - (light.x / 100 - 0.5) * PAGE_SHAPE;
  const { farthest = FARTHEST } = light;
  return Math.sign(from) * farthest * (1 - Math.exp(-Math.abs(from) / ASIDE));
}

/** A figure of a panel, for its shadow: how high it is with all it wears, and
 *  how wide each side of its middle, in the panel's heights. */
interface Thrown {
  actor: ComicActor;
  high: number;
  half: number;
}

/** A `lean` for the same `length`, fallen `by` degrees nearer toward us. (On
 *  the ground: turned on the screen, a shape so flat is a streak.) */
function turned(lean: number, length: number, by: number) {
  if (!by || !lean) return lean;
  const falls = Math.atan2(length, Math.abs(lean)) + (by * Math.PI) / 180;
  return (Math.sign(lean) * length) / Math.tan(falls);
}

/**
 * How its shape lies: `lean` to the side and `length` toward us, both in its
 * own heights. It falls the light's way whatever its length: where the ground
 * in front or the picture at the side ends too soon, it is a shorter one.
 */
function lieOf(
  { actor, high, half }: Thrown,
  panel: ComicPanel,
  light: ThrowingLight,
) {
  const { spot } = actor;
  const seen = alwaysSeen(cameraOf(panel));
  const ends = Math.max((light.front ?? 0) + OVER_FOOT, seen.foot + OVER_SEEN);
  const falls = shadowLean(across(standOf(actor, panel.width)), light);
  const room = (spot.bottom + UNDER * spot.height - ends) / 100;
  const length = Math.min(LENGTH, Math.max(0, room) / high);
  const lean = turned(
    Math.sign(falls) * Math.min(Math.abs(falls), length * FLATTEST),
    length,
    actor.crooked ?? 0,
  );
  const beside =
    ((lean < 0 ? spot.x - seen.left : seen.right - spot.x) / 100) *
      PAGE_SHAPE *
      panel.width -
    half;
  const fits = Math.min(1, Math.max(0, beside) / (Math.abs(lean) * high));
  return { lean: lean * fits, length: length * Math.max(fits, SHORTEST) };
}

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
 * The shadow of `a` in `panel`, by its place's `light`. All it wears casts it,
 * a tall hat too, and nothing under its feet does: there the shadow begins.
 */
export function castShadow(
  { canvas, picture, figure }: PaintedPose,
  a: ComicActor,
  panel: ComicPanel,
  light: ThrowingLight,
) {
  const { spot } = a;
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
  const { lean, length } = lieOf(
    {
      actor: a,
      high: high / 100,
      half: ((figure.right - figure.left) / 2 / tall) * (high / 100),
    },
    panel,
    light,
  );
  const node = el("canvas", "sc-cast", {
    left: `${spot.x}%`,
    bottom: `${foot - ROOM * high}%`,
    height: `${high * (1 + 2 * ROOM)}%`,
    "--aside": `${(-100 * middle) / shape.width}%`,
    "--feet": `${(100 * (1 + ROOM)) / (1 + 2 * ROOM)}%`,
    "--lean": lean.toFixed(3),
    "--length": length.toFixed(3),
  });
  node.width = shape.width * KEPT;
  node.height = shape.height * KEPT;
  const painted = sheetOf(shape.width, shape.height);
  if (painted.c) paintShadow(painted.c, shape);
  node
    .getContext("2d")
    ?.drawImage(painted.canvas, 0, 0, node.width, node.height);
  node.setAttribute("aria-hidden", "true");
  return node;
}

/** It goes where its figure goes, `moved` px aside, with as much of it left as
 *  of the soft one at its feet. */
export function leaveCast(
  node: HTMLCanvasElement,
  moved: number,
  up: number,
  alpha: number,
) {
  node.style.setProperty("--moved", `${moved.toFixed(1)}px`);
  node.style.opacity = shadeLeft(up, alpha).dark.toFixed(3);
}

/** As its still has it: where it stands in the end. */
export function restCast(node: HTMLCanvasElement, a: ComicActor) {
  leaveCast(node, 0, 0, a.into ? 0 : stillAlpha(a));
  fadeShadow(node, a, 0);
}
