/**
 * The Lancer's Court laid out in ground units (promenade-view.ts): a floor
 * sunk `deep` under the gardens, seen from its south side, and how a point
 * of the ground above it is found.
 */
import { PROM } from "./promenade-palette";
import { EYE, NEAR, viewFrom } from "./promenade-view";

export const COURT = {
  /** Half its width, and how far its north wall stands. */
  half: 1900,
  back: 2250,
  deep: 150,
  /** The steps down into it, in its north wall's middle: half their width. */
  steps: 640,
  /** Where the two lanes cross, and the sun laid in the floor round it. */
  heart: 1050,
  sun: 400,
} as const;

/** Its light: the Glare from the Atrium, northeast, low. */
export const COURT_VIEW = viewFrom(1800, {
  haze: PROM.glareHaze,
  half: 5200,
  glare: true,
});

/** The gardens' ground, `deep` over the floor, seen at a frame point. */
export const gardenAt = (px: number, py: number) => {
  const s = Math.max(0.02, (py - COURT_VIEW.horizon) / (EYE - COURT.deep));
  return { x: (px - COURT_VIEW.vx) / s, d: NEAR / s, s };
};

/** The two lanes: each a line across the floor through `heart`, by its slope. */
export const LANES = [-1.45, 1.45] as const;
export const LANE_HALF = 96;
/** How far a ground point lies from a lane's middle, over `LANE_HALF`. */
export const offLane = (slope: number, x: number, d: number) =>
  (x - slope * (d - COURT.heart)) / Math.hypot(1, slope) / LANE_HALF;
