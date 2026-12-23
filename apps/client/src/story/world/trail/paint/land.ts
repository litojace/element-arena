/**
 * A chapter's trail as two painted layers (docs/story-trail.md):
 *
 * - far: the sky, its low western sun and what stands on the horizon,
 *   opaque. It drifts behind the ground as the player pans (parallax).
 * - ground: the land, the road along the layout's bends (narrowing as it
 *   recedes, ending at the Keeper's set piece), every scene's props laid
 *   along it (trail-placement.ts) farthest first with their contact shadows.
 *   Transparent above the land.
 *
 * Each place paints its own (vale/land.ts); lands.ts says which chapter is
 * where.
 */
import type { Ctx } from "../../../comic/scenery/paint/brush";
import { FRAME } from "../../../comic/scenery/vale-frame";
import type { TrailFrame } from "./trail-frame";

interface TrailLayers {
  far(c: Ctx): void;
  ground(c: Ctx, frame: TrailFrame): void;
}
export interface TrailLand extends TrailLayers {
  /** The layers that look otherwise until the stage that turns the place is
   *  won (../trail-turns.ts). */
  before?: Partial<TrailLayers>;
}

/** The far layer's width in painting units: the comic's frame. */
export const FAR_W = FRAME.w;

/**
 * Run a frame-wide comic painter across `width`, stretched to fit: the
 * comic's wide painters span its frame (FRAME.w), and a trail wider than
 * that never repeats them, so there is no seam.
 */
export function spanning(c: Ctx, width: number, draw: () => void) {
  c.save();
  c.scale(Math.max(1, width / FRAME.w), 1);
  draw();
  c.restore();
}
