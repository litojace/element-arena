/**
 * Where a battle pet stands at its champion's heel: behind the way the
 * champion faces, a step to the side, on open ground. Its errands already
 * keep to open ground (pet-roam.ts); the heel did not, so a champion beside
 * a court block's end could put its pet inside the block, drawn over it with
 * its shadow under it (issue #1431).
 */

/** How far behind and beside its champion it stands (world px). */
export const HEEL_BEHIND = 44;
export const HEEL_BESIDE = 10;

export interface HeelInput {
  /** The champion's ground point. */
  x: number;
  feetY: number;
  /** The side it keeps (-1 left of the champion, 1 right). */
  side: -1 | 1;
  /** Open ground at a ground point; without it every spot is open. */
  free?: (x: number, y: number) => boolean;
  /** Where the pet stands now, kept when neither side is open. */
  at?: { x: number; y: number };
}

export interface Heel {
  x: number;
  y: number;
  /** The side it ended up on. */
  side: -1 | 1;
}

/**
 * Its heel spot: on its side if that is open ground, else the other side,
 * else where it stands now (if open), else its champion's own ground point.
 */
export function heelSpot({ x, feetY, side, free, at }: HeelInput): Heel {
  const y = feetY + HEEL_BESIDE * 0.4;
  const spot = (s: -1 | 1): Heel => ({ x: x + s * HEEL_BEHIND, y, side: s });
  if (!free) return spot(side);
  for (const s of [side, -side as -1 | 1]) {
    const h = spot(s);
    if (free(h.x, h.y)) return h;
  }
  if (at && Number.isFinite(at.x) && free(at.x, at.y))
    return { x: at.x, y: at.y, side };
  return { x, y, side };
}
