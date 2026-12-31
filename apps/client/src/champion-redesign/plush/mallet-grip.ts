import type { Pt } from "../kit";
import type { RedesignView } from "../registry";

/**
 * Where Astrabun's bare paw closes on its mallet, in the art's units. Numbers
 * only: the drawing (mallet-in-paw.ts), the light of a cast and the moves that
 * leave this paw (fx-bits/landmarks.ts) all read them.
 */
export const GRIPS: Record<RedesignView, Pt> = {
  down: [140, 149.2],
  left: [100.5, 147.9],
  // Its arms are turned over from behind (REAR_ARMS_MIRRORED).
  up: [60, 149.2],
};
/** The handle's lean from upright there, from the front (degrees). */
export const HANDLE_LEAN = 22.3;
/**
 * How the mallet lies in a bare paw, before the place it has in a sleeved one:
 * in profile it comes up to the paw, and turns about it.
 */
export const carried = (dir: RedesignView) =>
  dir === "left"
    ? `rotate(-12 ${GRIPS.left.join(" ")}) translate(7.8 -5.6) `
    : "";
