/**
 * The trail's one camera (owner, 21 Dec: "tuân theo quy luật góc nhìn tự
 * nhiên"): a slightly raised three-quarter view, as the comic's Vale
 * panels, with one horizon across the whole trail. Lower on the picture is
 * nearer: things there are bigger and clearer; higher up, toward the
 * horizon, they are smaller and paler in the haze. The road narrows as it
 * recedes. Pure numbers, so the placement (trail-placement.ts) and its
 * test use the same camera as the painters.
 */
import type { FloorPlane } from "../../../comic/scenery/paint/floor-plane";
import { TRAIL_H, TRAIL_HORIZON } from "./trail-frame";

/** The horizon, in painting units. */
export const HORIZON_Y = TRAIL_H * TRAIL_HORIZON;

/** How near a ground height is: 0 at the horizon, 1 at the picture's foot. */
export const nearness = (y: number) =>
  Math.max(0, Math.min(1, (y - HORIZON_Y) / (TRAIL_H - HORIZON_Y)));

/**
 * How big something standing at ground height `y` is drawn, against its
 * size at the picture's foot: a gentle falloff, a raised camera's.
 */
export const depthScale = (y: number) => 0.7 + 0.65 * nearness(y);

/** How much haze lies between the eye and ground height `y` (0..1). */
export const hazeAt = (y: number) => 0.32 * (1 - nearness(y)) ** 1.4;

/** The road's full width at the picture's foot, in painting units. */
export const ROAD_W_NEAR = 74;

/** The trail's camera over a round floor whose middle is (x, y). */
export const planeAt = (x: number, y: number): FloorPlane => ({
  cx: x,
  horizon: y - 330,
  eye: 330,
  lens: 1080,
});
