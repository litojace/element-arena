/**
 * How wide an upright picture (9:16) must be, in world units, to hold two
 * fighters with their names and health bars: small is good, since the
 * narrower the picture, the bigger they are on a phone. Read by the finders
 * here and by the moment Reels' camera (../../instagram/moment-reels/).
 */
type Spot = { x: number; y: number };

/** World units kept round the fighters: bodies, and names and bars above. */
const ROOM = { side: 55, top: 95, bottom: 40 };
/** The part of the picture they stay in, clear of words and buttons: its
 * height against the picture's width. */
const FREE_HEIGHT = 1130 / 1080;

/** What holds both: its middle, how wide the picture is then, and the sides
 * that must be in it. */
export function holds(spots: Spot[]) {
  const xs = spots.map((s) => s.x),
    ys = spots.map((s) => s.y);
  const left = Math.min(...xs) - ROOM.side,
    right = Math.max(...xs) + ROOM.side,
    top = Math.min(...ys) - ROOM.top,
    foot = Math.max(...ys) + ROOM.bottom;
  return {
    x: (left + right) / 2,
    y: (top + foot) / 2,
    wide: Math.max(right - left, (foot - top) / FREE_HEIGHT),
    left,
    right,
  };
}
