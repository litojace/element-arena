/**
 * A colour laid over a whole figure: an Echo's pale violet, a silhouette's
 * black. The live figure (whole-figure.ts) and its still (comic-panel.ts)
 * take the same one, so nothing changes colour when the motion ends.
 */
import { ECHO_SKILL_COLOR } from "../../spire-art";
import type { ComicActor } from "./comic-types";

export interface Wash {
  /** A CSS colour. */
  color: string;
  /** How much of it lies over the figure, 0 to 1. */
  alpha: number;
}

/**
 * The violet of an Echo's ring and skills in a fight, so it is known by it
 * there too; it shows on a dark cave and on a bright road alike.
 */
const ECHO_WASH: Wash = {
  color: `#${ECHO_SKILL_COLOR.toString(16).padStart(6, "0")}`,
  alpha: 0.42,
};
/** Only its shape shows (its still: story.css, .is-silhouette). */
const SHAPE_WASH: Wash = { color: "#000", alpha: 1 };

/** The wash over an actor, if it has one. */
export function washOf(a: Pick<ComicActor, "echo" | "silhouette">) {
  if (a.silhouette) return SHAPE_WASH;
  return a.echo ? ECHO_WASH : undefined;
}

/** Lays `wash` over all that is drawn on `sheet` so far, and nowhere else. */
export function layOver(sheet: CanvasRenderingContext2D, wash: Wash) {
  sheet.save();
  sheet.setTransform(1, 0, 0, 1, 0, 0);
  sheet.globalAlpha = wash.alpha;
  sheet.globalCompositeOperation = "source-atop";
  sheet.fillStyle = wash.color;
  sheet.fillRect(0, 0, sheet.canvas.width, sheet.canvas.height);
  sheet.restore();
}
