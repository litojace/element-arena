import type { FxContext } from "./skin-fx";

/**
 * How finely a Mythical's rings at rest are cut in a fight, where every
 * piece is drawn anew each frame. A stage and the Plaza paint them once as
 * pictures (ring-bake.ts), large and looked at closely: they keep every
 * piece, and so do moments that draw a ring larger or spin it.
 */

/**
 * Canvas pixels to a unit of the world on a 6.7-inch phone at High, the
 * camera at rest: where fewer pieces were judged to look the same, at 4x, on
 * a light and a dark court, from every side (25 Dec 2026). The camera closer
 * than this (a knockout, solo practice, a big monitor) shows every piece.
 */
const JUDGED_ZOOM = 1.45;

/** Whether this frame draws the fighter live, at a phone's battle size. */
export const battleSized = (ctx: Pick<FxContext, "rings" | "zoom">) =>
  !ctx.rings && !!ctx.zoom && ctx.zoom() <= JUDGED_ZOOM;
