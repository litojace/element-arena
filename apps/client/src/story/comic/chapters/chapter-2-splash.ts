/** Chapter 2's splashes that fall: water up from a spot, stands, drops. */
import type { PictureProp } from "../comic-types";

/** Where and when water shoots up, and when it falls again. */
export interface Splash {
  /** Where it stands, in percent of the panel. */
  spot: { x: number; bottom: number; height: number };
  /** It shoots up from the ground from this ms on, for `rises`. */
  at: number;
  rises: number;
  /** It drops from this ms on, for `falls`. */
  dropsAt: number;
  falls: number;
  /** How narrow it starts, of its width. */
  narrow: number;
  /** How long its fades take: as it shoots up, and as the last of it goes. */
  over: number;
}

/**
 * Water that shoots up in front of all, stands, then drops out of the frame
 * and bares what came up behind it from the top down. Fading it where it
 * stands reads as a wall of water that blinks out. The picture's own place
 * is where it has fallen to: it slides there from where it stood.
 */
export function fallingSplash({
  spot,
  at,
  rises,
  dropsAt,
  falls,
  narrow,
  over,
}: Splash): PictureProp {
  // Its top ends up at the panel's foot.
  const drop = spot.bottom + spot.height;
  const foot = 100 - spot.bottom + drop;
  return {
    picture: "shallows-spray",
    front: true,
    spot: { ...spot, bottom: spot.bottom - drop },
    at,
    over,
    until: dropsAt + falls - over * 0.75,
    grow: {
      from: { x: narrow, y: 0.15 },
      about: { x: spot.x, y: foot },
      at,
      ms: rises,
    },
    slide: { from: { x: 0, y: -drop }, at: dropsAt, ms: falls, falls: true },
  };
}
