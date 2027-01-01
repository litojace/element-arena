/**
 * Chapter 2's moving waters (../water/): the wave that stands, the same wave
 * gone to ice (one shape in one place, so that one turns into the other), and
 * the splash somebody comes out of.
 */
import type { MovingWater, PictureProp } from "../comic-types";

/** What the low sun makes of the water. */
export const DUSK = { color: "#7d4f98", alpha: 0.24 } as const;

/** Where a swell stands: the middle of its foot, percent of the panel. */
export interface SwellSpot {
  x: number;
  bottom: number;
  /** Of the size it is drawn at. */
  size: number;
}

/** How far the ice's picture goes up and down from the swell's spot at size
 *  1, percent of the panel (900 units): TALL and UNDER in
 *  scripts/comic-blender/shallows_ice/model.py. */
const ICE_TALL = (100 * 440) / 900;
const ICE_UNDER = (100 * 50) / 900;

/** The swell, at its full height at `lands` ms. */
export const swellAt = (
  spot: SwellSpot,
  how: { lands: number } & Omit<MovingWater, "of" | keyof SwellSpot>,
): MovingWater => ({ of: "shallows-swell", ...spot, ...how });

/** The ice it leaves where it stood. */
export const iceAt = ({ x, bottom, size }: SwellSpot): PictureProp => ({
  picture: "shallows-slide",
  spot: {
    x,
    bottom: bottom - ICE_UNDER * size,
    height: (ICE_TALL + ICE_UNDER) * size,
  },
});

/** Water that shoots up in front of all from `at` ms on, stands full for a
 *  moment about half a second later, and falls back from the top down. */
export const splashAt = (
  spot: { x: number; bottom: number; size: number },
  at: number,
  how: Pick<MovingWater, "front" | "wash"> = { front: true },
): MovingWater => ({ of: "shallows-fountain", ...spot, lands: at, ...how });
