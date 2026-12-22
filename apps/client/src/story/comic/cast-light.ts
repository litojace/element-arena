/**
 * The light a night scene's lamps leave on its cast (Backdrop.light
 * "lanterns"): a thin night shade over each figure, its own colours brought
 * back up from the lamps' side of the panel (a dark coat stays dark), a
 * little of their warmth with it, both thinning across the panel, and a warm
 * edge on the side that looks at them. Laid on the figures' own pixels, a still's and a playing
 * panel's alike, so the one takes over from the other unseen.
 */

import type { PaintedPose } from "./comic-actors";
import type { PanelSpot } from "./comic-types";

/** The lamps are the crowd's, behind everybody on the left. */
const NIGHT = "rgba(26, 28, 74, 0.36)";
const LAMP = "255, 178, 92";
/**
 * At the panel's left edge, how much of a figure's own colour the lamps
 * bring up, and how much of theirs they lay on it; none from `REACH` on.
 */
const LIFT = 0.42,
  WARMTH = 0.13,
  REACH = 0.8;
/** The edge: how wide, in shares of the panel's height, and how strong. */
const EDGE = 0.013,
  EDGE_ALPHA = 0.62;

/** Where a canvas lies in its panel. */
export interface OnPanel {
  /** Its left and right side, in shares of the panel's width. */
  from: number;
  to: number;
  /** The panel's height, in the canvas's pixels. */
  height: number;
}
/** How much of the lamps' light is left at `x`, in shares of the panel's width. */
const leftAt = (x: number) => Math.max(0, 1 - Math.max(0, x) / REACH);

/** The lamps' light across `g`'s canvas, `strength` at the panel's left edge. */
function lampLight(
  g: CanvasRenderingContext2D,
  { from, to }: Pick<OnPanel, "from" | "to">,
  strength: number,
) {
  const light = g.createLinearGradient(0, 0, g.canvas.width, 0);
  const at = (x: number) =>
    `rgba(${LAMP}, ${(strength * leftAt(x)).toFixed(3)})`;
  light.addColorStop(0, at(from));
  if (from < REACH && to > REACH)
    light.addColorStop((REACH - from) / (to - from), at(REACH));
  light.addColorStop(1, at(to));
  return light;
}

export class CastLight {
  /** Kept from frame to frame. */
  private readonly scratch = document.createElement("canvas");

  /** Light everything drawn on `g`'s canvas. */
  lay(g: CanvasRenderingContext2D, { from, to, height }: OnPanel) {
    const { canvas } = g;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = NIGHT;
    g.fillRect(0, 0, canvas.width, canvas.height);
    const thinning = (strength: number) => lampLight(g, { from, to }, strength);
    g.globalCompositeOperation = "lighter";
    g.drawImage(this.liftOf(canvas, thinning(LIFT)), 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = thinning(WARMTH);
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(this.edgeOf(canvas, height * EDGE), 0, 0);
    g.restore();
  }

  /** The scratch canvas holding all that is drawn. */
  private copyOf(canvas: HTMLCanvasElement) {
    const { scratch } = this;
    if (scratch.width !== canvas.width) scratch.width = canvas.width;
    if (scratch.height !== canvas.height) scratch.height = canvas.height;
    const e = scratch.getContext("2d");
    if (!e)
      throw new Error(
        `cast-light: no 2D context for ${canvas.width} by ${canvas.height} px`,
      );
    e.globalCompositeOperation = "copy";
    e.globalAlpha = 1;
    e.drawImage(canvas, 0, 0);
    return e;
  }

  /** All that is drawn, as much of it as `light` is strong. */
  private liftOf(canvas: HTMLCanvasElement, light: CanvasGradient) {
    const e = this.copyOf(canvas);
    e.globalCompositeOperation = "destination-in";
    e.fillStyle = light;
    e.fillRect(0, 0, canvas.width, canvas.height);
    return e.canvas;
  }

  /** The left edge of all that is drawn, `wide` px, softer as it goes in. */
  private edgeOf(canvas: HTMLCanvasElement, wide: number) {
    const e = this.copyOf(canvas);
    e.globalCompositeOperation = "destination-out";
    e.globalAlpha = 0.5;
    e.drawImage(canvas, wide * 0.4, wide * 0.15);
    e.globalAlpha = 1;
    e.drawImage(canvas, wide, wide * 0.35);
    e.globalCompositeOperation = "source-in";
    e.fillStyle = `rgba(${LAMP}, ${EDGE_ALPHA})`;
    e.fillRect(0, 0, canvas.width, canvas.height);
    return e.canvas;
  }

  destroy() {
    this.scratch.width = this.scratch.height = 0;
  }
}

/** Light a still placed in a panel (panel-nodes.ts `placedFigure`), once. */
export function lightStill(
  still: HTMLCanvasElement,
  { picture, figure }: PaintedPose,
  spot: PanelSpot,
) {
  const g = still.getContext("2d");
  if (!g) throw new Error("cast-light: a still has no 2D context");
  const perUnit = still.width / (picture.right - picture.left);
  const tall = (figure.bottom - figure.top) * perUnit;
  const light = new CastLight();
  const x = spot.x / 100;
  light.lay(g, { from: x, to: x, height: (tall * 100) / spot.height });
  light.destroy();
}
