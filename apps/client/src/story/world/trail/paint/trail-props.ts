/**
 * The things a trail scene is made of, as data: each kind's footprint at
 * size 1 (its width and height in painting units, standing on its foot at
 * the picture's foot), whether it is a landmark that must stay in view, and
 * whether it may stand behind a stop (the Keeper's building). Pure: the
 * placement and its test read these; prop-paint.ts draws each kind at the
 * same size.
 */

export type PropKind =
  | "pine"
  | "bush"
  | "rock"
  | "scree"
  | "flowers"
  | "signpost"
  | "boulder"
  | "cottage"
  | "well"
  | "windmill"
  | "sheep"
  | "tunnel"
  | "cart"
  | "amber"
  | "column"
  | "brokenColumn"
  | "drum"
  | "tent"
  | "dummy"
  | "fence"
  | "cliff"
  | "gateWall"
  | "ringPillar"
  | "coliseum";

export interface PropShape {
  /** Width and height at size 1, in painting units. */
  w: number;
  h: number;
  /** A landmark: no unrelated prop may hide more than 15% of it. */
  landmark?: boolean;
  /** May stand behind a stop, farther off (the Keeper's lair). */
  backdrop?: boolean;
  /**
   * How deep its footprint is on the ground at size 1 (half its depth,
   * seen from the camera), for a building whose foot is its front edge:
   * its contact shadow lies round the whole footprint.
   */
  footDepth?: number;
}

export const PROP_SHAPES: Readonly<Record<PropKind, PropShape>> = {
  pine: { w: 92, h: 210 },
  bush: { w: 52, h: 34 },
  rock: { w: 44, h: 30 },
  scree: { w: 26, h: 16 },
  flowers: { w: 24, h: 14 },
  signpost: { w: 70, h: 130 },
  boulder: { w: 200, h: 104, landmark: true },
  cottage: { w: 110, h: 100, landmark: true },
  well: { w: 74, h: 96 },
  windmill: { w: 100, h: 130 },
  sheep: { w: 40, h: 28 },
  tunnel: { w: 190, h: 120, landmark: true },
  cart: { w: 96, h: 52 },
  amber: { w: 34, h: 40 },
  column: { w: 58, h: 230, landmark: true },
  brokenColumn: { w: 58, h: 160, landmark: true },
  drum: { w: 56, h: 30 },
  tent: { w: 118, h: 124, landmark: true },
  dummy: { w: 60, h: 110 },
  fence: { w: 110, h: 34 },
  cliff: { w: 190, h: 190, landmark: true },
  gateWall: { w: 210, h: 220, landmark: true },
  ringPillar: { w: 60, h: 230, landmark: true },
  // props/coliseum.ts: the podium's width; from its foot to the banners
  // on the far rim.
  coliseum: { w: 472, h: 268, landmark: true, backdrop: true, footDepth: 60 },
};
