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

type Colour = readonly [r: number, g: number, b: number];
/** The lamps are the crowd's, behind everybody on the left. */
const NIGHT: Colour = [26, 28, 74];
const NIGHT_ALPHA = 0.36;
const LAMP: Colour = [255, 178, 92];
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
/** The edge is cut out at this share of the canvas's size: a soft line. */
const EDGE_SCALE = 0.5;

/** Where a canvas lies in its panel. */
export interface OnPanel {
  /** Its left and right side, in shares of the panel's width. */
  from: number;
  to: number;
  /** The panel's height, in the canvas's pixels. */
  height: number;
  /** Where on the canvas anything is drawn, if not all over it (its pixels). */
  within?: Within;
}
export interface Within {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
const clipTo = (g: CanvasRenderingContext2D, w: Within, scale = 1) => {
  g.beginPath();
  g.rect(
    w.left * scale,
    w.top * scale,
    (w.right - w.left) * scale,
    (w.bottom - w.top) * scale,
  );
  g.clip();
};
/** How much of the lamps' light is left at `x`, in shares of the panel's width. */
const leftAt = (x: number) => Math.max(0, 1 - Math.max(0, x) / REACH);

/**
 * The one see-through colour that, laid on a figure at `x`, does what three
 * would: the night over it, all of it brought up by the lamps, their warmth.
 */
export function shadeAt(x: number): { colour: Colour; alpha: number } {
  const left = leftAt(x),
    up = 1 + LIFT * left,
    warm = WARMTH * left;
  const alpha = 1 - (1 - NIGHT_ALPHA) * up * (1 - warm);
  const channel = (i: 0 | 1 | 2) =>
    (NIGHT[i] * NIGHT_ALPHA * up * (1 - warm) + LAMP[i] * warm) / alpha;
  return { colour: [channel(0), channel(1), channel(2)], alpha };
}

/** Steps `shadeAt` is told to a gradient in: between them it is straight. */
const STOPS = 12;

/** The night and the lamps' light across `g`'s canvas. */
function nightAcross(
  g: CanvasRenderingContext2D,
  { from, to }: Pick<OnPanel, "from" | "to">,
) {
  const across = g.createLinearGradient(0, 0, g.canvas.width, 0);
  for (let i = 0; i <= STOPS; i++) {
    const { colour, alpha } = shadeAt(from + ((to - from) * i) / STOPS);
    across.addColorStop(
      i / STOPS,
      `rgba(${colour.map(Math.round).join(", ")}, ${alpha.toFixed(3)})`,
    );
  }
  return across;
}

export class CastLight {
  /** Kept from frame to frame. */
  private readonly scratch = document.createElement("canvas");

  /**
   * Light everything drawn on `g`'s canvas. Each frame of a playing panel:
   * two drawings over what the cast covers, the rest a quarter of its pixels
   * (docs/network-performance.md).
   */
  lay(g: CanvasRenderingContext2D, on: OnPanel) {
    const { canvas } = g;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    if (on.within) clipTo(g, on.within);
    const edge = this.edgeOf(canvas, on.height * EDGE, on.within);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = nightAcross(g, on);
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(edge, 0, 0, canvas.width, canvas.height);
    g.restore();
  }

  /** The left edge of all that is drawn, `wide` px, softer as it goes in. */
  private edgeOf(canvas: HTMLCanvasElement, wide: number, within?: Within) {
    const { scratch } = this;
    const width = Math.max(1, Math.round(canvas.width * EDGE_SCALE)),
      height = Math.max(1, Math.round(canvas.height * EDGE_SCALE));
    if (scratch.width !== width) scratch.width = width;
    if (scratch.height !== height) scratch.height = height;
    const e = scratch.getContext("2d");
    if (!e)
      throw new Error(`cast-light: no 2D context for ${width} by ${height} px`);
    const lay = (right: number, down: number) =>
      e.drawImage(canvas, right * EDGE_SCALE, down * EDGE_SCALE, width, height);
    e.save();
    if (within) clipTo(e, within, EDGE_SCALE);
    e.globalCompositeOperation = "copy";
    e.globalAlpha = 1;
    lay(0, 0);
    e.globalCompositeOperation = "destination-out";
    e.globalAlpha = 0.5;
    lay(wide * 0.4, wide * 0.15);
    e.globalAlpha = 1;
    lay(wide, wide * 0.35);
    e.globalCompositeOperation = "source-in";
    e.fillStyle = `rgba(${LAMP.join(", ")}, ${EDGE_ALPHA})`;
    e.fillRect(0, 0, width, height);
    e.restore();
    return scratch;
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
