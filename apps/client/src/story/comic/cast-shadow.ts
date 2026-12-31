/**
 * The shadow a lamp behind a figure throws in front of it (ComicActor.lamp):
 * the figure's own shape, laid along the ground from its feet, away from the
 * lamp: sharp where it stands, softer and fainter toward its head, as a
 * lamp's is. (No canvas blur: older iPhones have none.)
 */
import type { PaintedPose } from "./comic-actors";
import type { PanelSpot } from "./comic-types";
import { el } from "./panel-nodes";

/** How a shadow looks. Lengths are shares of the figure's height. */
interface Look {
  /** How tall its picture is, px. */
  tall: number;
  /** How far it reaches toward the viewer. */
  length: number;
  /** How far behind the feet's line it starts: under a round foot. */
  under: number;
  /** Percent of the panel's width beside the lamp at which it falls as far
   *  to the side as the figure is tall: more, the further back the lamp is. */
  aside: number;
  /** How far its head's outermost copies fan out from the middle one. */
  spread: number;
  /** How dark it is at the feet and at the head, 0 to 1. */
  dark: readonly [feet: number, head: number];
}
/** Everybody's: few pixels, as it lies squashed and soft. */
const SOFT: Look = {
  tall: 150,
  length: 0.36,
  under: 0,
  aside: 9,
  spread: 0.06,
  dark: [0.7, 0.3],
};
/** One the story is about (ComicActor.clearShadow): its shape can be read. */
const CLEAR: Look = {
  tall: 320,
  length: 0.72,
  under: 0.05,
  aside: 18,
  spread: 0.012,
  dark: [0.88, 0.72],
};
/** Room each side of the figure for its soft edge, a share of its height. */
const ROOM = 0.12;
/** The farthest to the side it ever falls, in the figure's heights. */
const FARTHEST = 1.05;
/** It is this many of its shape, fanned out from the feet. */
const COPIES = 9;

/** How far to the side it falls (over 0: right), in the figure's heights. */
export const shadowLean = (x: number, lamp: number, aside = SOFT.aside) =>
  Math.max(-FARTHEST, Math.min(FARTHEST, (x - lamp) / aside));

/** The shape of a figure's picture down to `feet` px, dark: feet at the foot. */
function paintShape(
  c: CanvasRenderingContext2D,
  figure: HTMLCanvasElement,
  feet: number,
  { spread, dark }: Look,
) {
  const { width: w, height: h } = c.canvas;
  const room = ROOM * h;
  c.imageSmoothingQuality = "high";
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = 1 / COPIES;
  for (let i = 0; i < COPIES; i++) {
    const out = ((i / (COPIES - 1)) * 2 - 1) * spread;
    c.setTransform(1, 0, -out, 1, out * h, 0);
    c.drawImage(figure, 0, 0, figure.width, feet, room, 0, w - 2 * room, h);
  }
  c.resetTransform();
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-in";
  const fades = c.createLinearGradient(0, h, 0, 0);
  dark.forEach((alpha, end) =>
    fades.addColorStop(end, `rgba(13, 9, 24, ${alpha})`),
  );
  c.fillStyle = fades;
  c.fillRect(0, 0, w, h);
}

/**
 * The shadow of a figure standing at `spot`, by a lamp at `lamp` (percent of
 * the panel's width). All it wears casts it, a tall hat too, and nothing
 * under its feet does: there the shadow begins. A `clear` one is longer, dark
 * and sharp.
 */
export function castShadow(
  { canvas, picture, figure }: PaintedPose,
  spot: PanelSpot,
  lamp: number,
  clear = false,
) {
  const look = clear ? CLEAR : SOFT;
  const wide = picture.right - picture.left,
    tall = figure.bottom - picture.top;
  const perUnit = look.tall / tall;
  const width = Math.round((wide / tall + 2 * ROOM) * look.tall);
  const middle =
    ROOM * look.tall +
    ((figure.left + figure.right) / 2 - picture.left) * perUnit;
  const node = el("canvas", "sc-cast", {
    left: `${spot.x}%`,
    bottom: `${spot.bottom + look.under * spot.height}%`,
    height: `${(spot.height * tall) / (figure.bottom - figure.top)}%`,
    translate: `${(-100 * middle) / width}% 0`,
    "--lean": shadowLean(spot.x, lamp, look.aside).toFixed(3),
    "--length": String(look.length),
  });
  node.height = look.tall;
  node.width = width;
  const c = node.getContext("2d");
  if (c)
    paintShape(
      c,
      canvas,
      (canvas.height * tall) / (picture.bottom - picture.top),
      look,
    );
  if (clear) node.dataset.clear = "";
  node.setAttribute("aria-hidden", "true");
  return node;
}
