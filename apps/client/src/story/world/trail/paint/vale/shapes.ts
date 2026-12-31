/**
 * Stonewool Vale's kinds of things and their footprints (trail-props.ts
 * says what each number is). Drawn by draw.ts.
 */
import type { PropShape } from "../trail-props";

export type ValeKind =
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
  | "bannerPost"
  | "coliseum";

export const VALE_SHAPES: Readonly<Record<ValeKind, PropShape>> = {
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
  bannerPost: { w: 44, h: 200, landmark: true },
  // coliseum.ts: the podium's width; from its foot to the banners
  // on the far rim.
  coliseum: { w: 472, h: 268, landmark: true, backdrop: true, footDepth: 60 },
};
