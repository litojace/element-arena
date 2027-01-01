/**
 * A shadow the story is about, thrown by a lamp behind its figure
 * (ComicActor.lamp): the figure's own shape, laid along the ground from its
 * feet, away from the lamp: sharp where it stands, a little softer and
 * fainter toward its head, as a lamp's is. Everybody else's is one soft shape
 * at their feet (figure-shade.ts). (No canvas blur: older iPhones have none.)
 */
import type { PaintedPose } from "./comic-actors";
import type { PanelSpot } from "./comic-types";
import { el } from "./panel-nodes";

/** How it looks. Lengths are shares of the figure's height. */
const LOOK = {
  /** How tall its picture is, px: its shape can be read. */
  tall: 320,
  /** How far it reaches toward the viewer, at most. */
  length: 0.72,
  /** How far behind the feet's line it starts: under a round foot. */
  under: 0.05,
  /** Percent of the panel's width beside the lamp at which it falls as far
   *  to the side as the figure is tall: more, the further back the lamp is. */
  aside: 18,
  /** How far its head's outermost copies fan out from the middle one. */
  spread: 0.012,
  /** How dark it is at the feet and at the head, 0 to 1. */
  dark: [0.88, 0.72],
} as const;
/** Room each side of the figure for its soft edge, a share of its height. */
const ROOM = 0.12;
/** The farthest to the side it ever falls, in the figure's heights. */
const FARTHEST = 1.05;
/** It ends this far over its scene's foot, percent of the panel: its head is
 *  seen whole, with the camera in close too (that takes 2 of them). */
const OVER_FOOT = 4;
/** It is this many of its shape, fanned out from the feet. */
const COPIES = 9;

/** How far to the side it falls (over 0: right), in the figure's heights. */
export const shadowLean = (x: number, lamp: number) =>
  Math.max(-FARTHEST, Math.min(FARTHEST, (x - lamp) / LOOK.aside));

/** The shape of a figure's picture down to `feet` px, dark: feet at the foot. */
function paintShape(
  c: CanvasRenderingContext2D,
  figure: HTMLCanvasElement,
  feet: number,
) {
  const { spread, dark } = LOOK;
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
 * under its feet does: there the shadow begins.
 */
export function castShadow(
  { canvas, picture, figure }: PaintedPose,
  spot: PanelSpot,
  lamp: number,
) {
  const wide = picture.right - picture.left,
    tall = figure.bottom - picture.top;
  const perUnit = LOOK.tall / tall;
  const width = Math.round((wide / tall + 2 * ROOM) * LOOK.tall);
  const middle =
    ROOM * LOOK.tall +
    ((figure.left + figure.right) / 2 - picture.left) * perUnit;
  const foot = spot.bottom + LOOK.under * spot.height,
    high = (spot.height * tall) / (figure.bottom - figure.top);
  const length = Math.min(LOOK.length, Math.max(0, foot - OVER_FOOT) / high);
  const node = el("canvas", "sc-cast", {
    left: `${spot.x}%`,
    bottom: `${foot}%`,
    height: `${high}%`,
    translate: `${(-100 * middle) / width}% 0`,
    "--lean": shadowLean(spot.x, lamp).toFixed(3),
    "--length": length.toFixed(3),
  });
  node.height = LOOK.tall;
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
