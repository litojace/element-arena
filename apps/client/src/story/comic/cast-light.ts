/**
 * The light a night scene's lamps leave on its cast (Backdrop.light
 * "lanterns"): a thin night shade over each figure, warmth from the lamps'
 * side of the panel that thins across it, and a warm edge on the side that
 * looks at them. Laid on the figures' own pixels, a still's and a playing
 * panel's alike, so the one takes over from the other unseen.
 */

import type { PaintedPose } from "./comic-actors";
import type { PanelSpot } from "./comic-types";

/** The lamps are the crowd's, behind everybody on the left. */
const NIGHT = "rgba(26, 28, 74, 0.36)";
const LAMP = "255, 178, 92";
/** The wash's strength at the panel's left edge; none from `REACH` of it on. */
const WASH = 0.3,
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
/** The wash at `x`, in shares of the panel's width. */
const washAt = (x: number) =>
  `rgba(${LAMP}, ${(WASH * Math.max(0, 1 - Math.max(0, x) / REACH)).toFixed(3)})`;

export class CastLight {
  /** Kept from frame to frame. */
  private readonly edge = document.createElement("canvas");

  /** Light everything drawn on `g`'s canvas. */
  lay(g: CanvasRenderingContext2D, { from, to, height }: OnPanel) {
    const { canvas } = g;
    const edge = this.edgeOf(canvas, height * EDGE);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = NIGHT;
    g.fillRect(0, 0, canvas.width, canvas.height);
    const wash = g.createLinearGradient(0, 0, canvas.width, 0);
    wash.addColorStop(0, washAt(from));
    if (from < REACH && to > REACH)
      wash.addColorStop((REACH - from) / (to - from), washAt(REACH));
    wash.addColorStop(1, washAt(to));
    g.fillStyle = wash;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(edge, 0, 0);
    g.restore();
  }

  /** The left edge of all that is drawn, `wide` px, softer as it goes in. */
  private edgeOf(canvas: HTMLCanvasElement, wide: number) {
    const { edge } = this;
    if (edge.width !== canvas.width) edge.width = canvas.width;
    if (edge.height !== canvas.height) edge.height = canvas.height;
    const e = edge.getContext("2d");
    if (!e)
      throw new Error(
        `cast-light: no 2D context for ${canvas.width} by ${canvas.height} px`,
      );
    e.globalCompositeOperation = "copy";
    e.globalAlpha = 1;
    e.drawImage(canvas, 0, 0);
    e.globalCompositeOperation = "destination-out";
    e.globalAlpha = 0.5;
    e.drawImage(canvas, wide * 0.4, wide * 0.15);
    e.globalAlpha = 1;
    e.drawImage(canvas, wide, wide * 0.35);
    e.globalCompositeOperation = "source-in";
    e.fillStyle = `rgba(${LAMP}, ${EDGE_ALPHA})`;
    e.fillRect(0, 0, edge.width, edge.height);
    return edge;
  }

  destroy() {
    this.edge.width = this.edge.height = 0;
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
