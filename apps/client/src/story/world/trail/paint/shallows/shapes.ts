/**
 * Pearlwater Shallows' kinds of things and their footprints (trail-props.ts
 * says what each number is). Drawn by draw.ts. A thing the comic paints
 * takes its height from its box there (ART_BOXES, in the comic painter's own
 * units), so the two never drift apart.
 */
import type { PropShape } from "../trail-props";

/** The comic props the trail borrows, each by what it covers there. */
export const ART_BOXES = {
  bakery: { x: 2250, y: 272, w: 424, h: 392 },
  boatHouse: { x: 2936, y: 280, w: 392, h: 386 },
  harborHouse: { x: 2622, y: 308, w: 350, h: 354 },
  house: { x: 3254, y: 356, w: 480, h: 308 },
  lampPost: { x: 24, y: 18, w: 132, h: 424 },
  crabPot: { x: 10, y: 28, w: 180, h: 84 },
  reeds: { x: 10, y: 30, w: 220, h: 234 },
  reedBed: { x: 4, y: 4, w: 352, h: 282 },
  seedling: { x: 18, y: 22, w: 110, h: 150 },
  mooring: { x: 14, y: 26, w: 312, h: 68 },
  rowboat: { x: 14, y: 18, w: 232, h: 74 },
  wreck: { x: 70, y: 54, w: 650, h: 402 },
  anchor: { x: 46, y: 22, w: 284, h: 146 },
  iceSlide: { x: 130, y: 10, w: 1740, h: 690 },
  iceBoulder: { x: 30, y: 34, w: 280, h: 148 },
} as const;
export type ArtKind = keyof typeof ART_BOXES;

export type ShallowsKind =
  | ArtKind
  | "crate"
  | "ruinColumn"
  | "ruinStump"
  | "reef"
  | "pearlClam"
  | "seaStar"
  | "scallop"
  | "weed"
  | "lilyPan"
  | "tidePool"
  | "frostPool"
  | "idolSteps";

const art = (
  kind: ArtKind,
  w: number,
  more: Partial<PropShape> = {},
): PropShape => ({
  w,
  h: Math.round((w * ART_BOXES[kind].h) / ART_BOXES[kind].w),
  ...more,
});

export const SHALLOWS_SHAPES: Readonly<Record<ShallowsKind, PropShape>> = {
  bakery: art("bakery", 112, { landmark: true }),
  boatHouse: art("boatHouse", 108, { landmark: true }),
  harborHouse: art("harborHouse", 100, { landmark: true }),
  house: art("house", 112, { landmark: true }),
  lampPost: art("lampPost", 40),
  crabPot: art("crabPot", 40),
  reeds: art("reeds", 92),
  reedBed: art("reedBed", 110),
  seedling: art("seedling", 30),
  mooring: art("mooring", 108),
  rowboat: art("rowboat", 92),
  wreck: art("wreck", 214, { landmark: true, between: true }),
  anchor: art("anchor", 74),
  iceSlide: art("iceSlide", 168, { landmark: true, between: true }),
  iceBoulder: art("iceBoulder", 74),
  crate: { w: 34, h: 32 },
  ruinColumn: { w: 40, h: 148, landmark: true },
  ruinStump: { w: 40, h: 78, landmark: true },
  reef: { w: 90, h: 44 },
  pearlClam: { w: 58, h: 52, landmark: true },
  seaStar: { w: 18, h: 10 },
  scallop: { w: 18, h: 14 },
  weed: { w: 40, h: 14 },
  lilyPan: { w: 112, h: 44, flat: true },
  tidePool: { w: 112, h: 38, flat: true },
  frostPool: { w: 112, h: 44, flat: true },
  // The lowest step's width; from its foot to the frills' tips.
  idolSteps: { w: 470, h: 300, landmark: true, backdrop: true, footDepth: 12 },
};
