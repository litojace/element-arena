/**
 * The plan of the Spire as the owner first picked it ("C", 21 Dec 2026): one
 * tapered tower on a rock, a switchback stair to a flag at the top, a lit
 * window in each bend. PLAY's tile and the rooms list draw it small
 * (menu-icons.ts, "spire") and the comic's night map builds its tower on it
 * (comic/scenery/paint/map-spire.ts). The story's world map has the
 * seven-tier tower instead (scripts/world-map-paint).
 */

/** The picture's box, in its own units. */
export const SPIRE_LANDMARK_BOX = { width: 60, height: 110 } as const;

/** A point in the picture's units. */
export type Point = readonly [x: number, y: number];
/** An arched window: its foot's middle, its width and height. */
export type SpireWindow = { x: number; foot: number; w: number; h: number };

const CX = 30;
/** The body: its foot and top, and its half width at each. */
const BODY = { foot: 97, top: 22, footHalf: 18, topHalf: 7 } as const;
/** The stair's band, as wide as the map's road at this scale. */
export const STAIR_WIDTH = 3.6;
const RUNS = 5;
const RISE = 13.4;
const WINDOW = { w: 3.2, h: 4.8 } as const;
const DOOR = { w: 4.6, h: 6.4 } as const;

/** The body's half width at height `y`. */
const halfAt = (y: number) =>
  BODY.topHalf +
  ((y - BODY.top) / (BODY.foot - BODY.top)) * (BODY.footHalf - BODY.topHalf);

/**
 * The stair's corners, from the foot up: each bend just inside one side,
 * the next on the other.
 */
export function spireStair(): Point[] {
  return Array.from({ length: RUNS + 1 }, (_, i) => {
    const y = BODY.foot - 4 - i * RISE;
    const side = i % 2 === 0 ? -1 : 1;
    return [CX + side * (halfAt(y) - 1.5), y] as const;
  });
}

/**
 * The windows and the door, each in the open wedge a bend leaves on the
 * far side, so no stair run crosses one (tests/unit/spire-landmark.test.ts).
 */
export function spireWindows(): SpireWindow[] {
  const stair = spireStair();
  const bends = stair.slice(1, -1).map(([x, y]) => {
    const side = x > CX ? -1 : 1;
    return {
      x: CX + side * halfAt(y) * 0.5,
      foot: y + WINDOW.h / 2,
      ...WINDOW,
    };
  });
  // The door, at the foot, on the side the first run climbs away from.
  const [x0] = stair[0];
  const door = {
    x: CX + (x0 > CX ? -1 : 1) * halfAt(BODY.foot) * 0.45,
    foot: BODY.foot,
    ...DOOR,
  };
  return [door, ...bends];
}
