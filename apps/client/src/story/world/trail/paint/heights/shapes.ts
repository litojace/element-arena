/**
 * Dozy Heights' kinds of things and their footprints (trail-props.ts says
 * what each number is). Drawn by draw.ts. A thing the comic paints takes
 * its height from its box there (ART_BOXES, in the comic painter's own
 * units), so the two never drift apart.
 */
import type { PropShape } from "../trail-props";

/** The comic props the trail borrows, each by what it covers there. */
export const ART_BOXES = {
  roseHouse: { x: -100, y: -196, w: 200, h: 208 },
  mintHouse: { x: -100, y: -180, w: 200, h: 192 },
  butterHouse: { x: -100, y: -190, w: 200, h: 202 },
  lilacHouse: { x: -100, y: -180, w: 200, h: 192 },
  streetLamp: { x: -16, y: -152, w: 74, h: 156 },
  puffTree: { x: -70, y: -176, w: 140, h: 180 },
  cloudSheep: { x: -82, y: -98, w: 176, h: 104 },
  observatory: { x: -120, y: -262, w: 240, h: 278 },
  perch: { x: 50, y: 4, w: 380, h: 250 },
  barrel: { x: -46, y: -106, w: 92, h: 114 },
  coil: { x: -62, y: -70, w: 150, h: 74 },
  airship: { x: -170, y: -76, w: 390, h: 212 },
  crook: { x: -38, y: -240, w: 76, h: 244 },
  dreamtPond: { x: 28, y: 0, w: 364, h: 164 },
  lostDreams: { x: 0, y: 0, w: 320, h: 344 },
} as const;
export type ArtKind = keyof typeof ART_BOXES;

export type HeightsKind =
  | ArtKind
  | "pasture"
  | "bollard"
  | "crystals"
  | "starGlobe"
  | "mortar"
  | "pillows"
  | "nest";

const art = (
  kind: ArtKind,
  w: number,
  more: Partial<PropShape> = {},
): PropShape => ({
  w,
  h: Math.round((w * ART_BOXES[kind].h) / ART_BOXES[kind].w),
  ...more,
});

export const HEIGHTS_SHAPES: Readonly<Record<HeightsKind, PropShape>> = {
  roseHouse: art("roseHouse", 112, { landmark: true, foot: 0.7 }),
  mintHouse: art("mintHouse", 112, { landmark: true, foot: 0.7 }),
  butterHouse: art("butterHouse", 112, { landmark: true, foot: 0.7 }),
  lilacHouse: art("lilacHouse", 112, { landmark: true, foot: 0.7 }),
  streetLamp: art("streetLamp", 44, { foot: 0.3 }),
  puffTree: art("puffTree", 78, { foot: 0.2 }),
  cloudSheep: art("cloudSheep", 78),
  observatory: art("observatory", 118, { landmark: true, foot: 0.7 }),
  // Floating, or moored in the air: they cast no shade on the turf.
  perch: art("perch", 124, { flat: true, between: true }),
  airship: art("airship", 236, { flat: true, landmark: true }),
  // Rings on the turf and dreams in the air: nothing here casts a shade.
  dreamtPond: art("dreamtPond", 94, { flat: true }),
  lostDreams: art("lostDreams", 184, { flat: true, between: true }),
  crook: art("crook", 27),
  barrel: art("barrel", 28),
  coil: art("coil", 40),
  pasture: { w: 112, h: 34 },
  bollard: { w: 14, h: 34 },
  crystals: { w: 46, h: 44 },
  starGlobe: { w: 66, h: 92, landmark: true, foot: 0.5 },
  mortar: { w: 58, h: 70, landmark: true },
  pillows: { w: 92, h: 58 },
  // The deck's lowest step; from its foot to the crescent's top.
  nest: { w: 470, h: 290, landmark: true, backdrop: true, footDepth: 14 },
};
