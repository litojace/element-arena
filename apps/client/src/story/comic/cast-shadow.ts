/**
 * The shadow a lamp behind a figure throws in front of it (ComicActor.lamp):
 * the figure's own shape, laid along the ground from its feet, away from the
 * lamp: sharp where it stands, softer and fainter toward its head, as a
 * lamp's is. (No canvas blur: older iPhones have none.)
 */
import type { PaintedPose } from "./comic-actors";
import type { PanelSpot } from "./comic-types";
import { el } from "./panel-nodes";

/** How tall its picture is, px: few, as it lies squashed and soft. */
const TALL = 150;
/** Room each side of the figure for its soft edge, a share of `TALL`. */
const ROOM = 0.12;
/** How far it reaches toward the viewer, a share of the figure's height. */
const LENGTH = 0.36;
/** Percent of the panel's width beside the lamp at which it falls as far
 *  to the side as the figure is tall, and the farthest it ever falls. */
const ASIDE = 9,
  FARTHEST = 1.05;
/** It is this many of its shape, fanned out from the feet: how far the
 *  outer ones' heads are from the middle one's, a share of `TALL`. */
const COPIES = 9,
  SPREAD = 0.06;

/** How far to the side it falls (over 0: right), in the figure's heights. */
export const shadowLean = (x: number, lamp: number) =>
  Math.max(-FARTHEST, Math.min(FARTHEST, (x - lamp) / ASIDE));

/** The shape of a figure's picture down to `feet` px, dark: feet at the foot. */
function paintShape(
  c: CanvasRenderingContext2D,
  figure: HTMLCanvasElement,
  feet: number,
) {
  const { width: w, height: h } = c.canvas;
  const room = ROOM * h;
  c.imageSmoothingQuality = "high";
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = 1 / COPIES;
  for (let i = 0; i < COPIES; i++) {
    const out = ((i / (COPIES - 1)) * 2 - 1) * SPREAD;
    c.setTransform(1, 0, -out, 1, out * h, 0);
    c.drawImage(figure, 0, 0, figure.width, feet, room, 0, w - 2 * room, h);
  }
  c.resetTransform();
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-in";
  const dark = c.createLinearGradient(0, h, 0, 0);
  dark.addColorStop(0, "rgba(13, 9, 24, 0.7)");
  dark.addColorStop(1, "rgba(13, 9, 24, 0.3)");
  c.fillStyle = dark;
  c.fillRect(0, 0, w, h);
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
  const width = Math.round((wide / tall + 2 * ROOM) * TALL);
  const middle =
    ROOM * TALL + ((figure.left + figure.right) / 2 - picture.left) * perUnit;
  const node = el("canvas", "sc-cast", {
    left: `${spot.x}%`,
    bottom: `${spot.bottom}%`,
    height: `${(spot.height * tall) / (figure.bottom - figure.top)}%`,
    translate: `${(-100 * middle) / width}% 0`,
    "--lean": shadowLean(spot.x, lamp).toFixed(3),
    "--length": String(LENGTH),
  });
  node.height = TALL;
  node.width = width;
  const c = node.getContext("2d");
  if (c)
    paintShape(
      c,
      canvas,
      (canvas.height * tall) / (picture.bottom - picture.top),
    );
  node.setAttribute("aria-hidden", "true");
  return node;
}
