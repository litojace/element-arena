/**
 * Half of a ring on the ground, for rings drawn in two halves: the far half
 * behind the fighter, the near half in front of it.
 *
 * The two halves meet at the ring's side points, where a flat ellipse bends
 * hardest. Sampled plainly, each half's last segment there is a chord tilted
 * well off the vertical (with 10 segments on the menus' 0.2-flat ground,
 * about 38°), and a stroke ends square to its last segment: the two ends met
 * in a notch, and on the Legendary aura's gold rim the ring looked broken at
 * both sides in the Lobby, Shop and Wardrobe (owner, 1 Dec 2026).
 *
 * So each half starts and ends with a short segment along the ellipse's
 * tangent there, which is vertical: both halves' ends are cut on the same
 * level line through the side point and close up. Enough segments in
 * between keep the bend round.
 */
export interface Pt {
  x: number;
  y: number;
}

/** The fewest segments a half gets, unless the caller names a lower floor. */
export const GROUND_ARC_MIN_SEGMENTS = 24;
/**
 * Enough for a half of a ring up to 70 units wide: what strokeEllipse gives
 * a ring of any size (graphics-list/paths.ts). At 12 corners show on Medium
 * and High.
 */
export const SMALL_GROUND_ARC_SEGMENTS = 16;

/**
 * Points along half of the ellipse centred on (x, y): the near half (angles
 * 0 to π, the lower one on screen) when `near`, else the far half (π to 2π).
 */
export function groundHalfRing(
  x: number,
  y: number,
  rx: number,
  ry: number,
  near: boolean,
  segments = GROUND_ARC_MIN_SEGMENTS,
  fewest = GROUND_ARC_MIN_SEGMENTS,
): Pt[] {
  const n = Math.max(fewest, Math.ceil(segments));
  const start = near ? 0 : Math.PI;
  const step = Math.PI / n;
  /** The short tangent piece at each end: a fifth of a segment's height. */
  const tip = ry * Math.sin(step) * 0.2;
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = start + i * step;
    // The side points exactly, so both halves end on the same point.
    const end = i === 0 || i === n;
    pts.push({
      x: x + (end ? ((i === 0) === near ? rx : -rx) : Math.cos(a) * rx),
      y: end ? y : y + Math.sin(a) * ry,
    });
  }
  // Sin turns the tangent toward this half.
  const down = near ? 1 : -1;
  pts.splice(1, 0, { x: pts[0].x, y: pts[0].y + down * tip });
  const last = pts[pts.length - 1];
  pts.splice(pts.length - 1, 0, { x: last.x, y: last.y + down * tip });
  return pts;
}
