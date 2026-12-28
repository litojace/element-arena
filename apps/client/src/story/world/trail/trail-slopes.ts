/**
 * The trails whose road goes down (or up) on its way, instead of winding
 * along one plain (trail-layout.ts): how low each stop with a scene sits, as
 * a share of the trail's height, in trail order. The road is level at every
 * stop and falls between two, so the stops' rings, stars and cards stand as
 * they do on any other trail. The painters and the game read the same row.
 */
export const TRAIL_SLOPES: Readonly<Record<string, readonly number[]>> = {
  // The finale: the night road, over the rim of Pangrove's hole, down its
  // tunnel, and along the hall's floor.
  finale: [0.572, 0.568, 0.64, 0.672, 0.672, 0.672],
};
