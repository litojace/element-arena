/**
 * Where things lie in a painted Stonewool Vale picture (scenery/paint/,
 * docs/story-scenery.md). Shared by the painters, which draw to it, and the
 * comic, which stands its cast on it: a figure's feet on the road land on
 * the road the picture shows, at any panel size.
 *
 * A wide picture is FRAME.w × FRAME.h, 4:1, wider than any panel, so the
 * comic fits it to the panel's height and crops its sides (comic-backdrops.ts):
 * its heights are the panel's heights. What matters to a shot stays inside
 * the middle (`SAFE`), what a narrow close panel shows is its centre.
 */
export const FRAME = { w: 3600, h: 900 } as const;

/** Heights as parts of the picture's (and so the panel's) height. */
export const HORIZON = 0.56;
export const ROAD_TOP = 0.74;
export const ROAD_BOTTOM = 0.9;

/**
 * The part of a wide picture a full-width panel shows on a phone held
 * sideways (about 3.1:1, the widest panel), as parts of the width. Tall
 * pieces (trees, the well, the signpost) stand in it only outside `CAST`.
 */
export const SAFE = { from: 0.11, to: 0.89 } as const;
/**
 * Where the cast stands across the opening's ground panels, as parts of
 * the picture's width (panel x 22% to 66% at 3.1:1, comic chapter data):
 * nothing tall behind them there, so no tree grows out of a head.
 */
export const CAST = { from: 0.3, to: 0.69 } as const;
