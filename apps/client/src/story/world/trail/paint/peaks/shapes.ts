/**
 * Candlewax Peaks' kinds of things and their footprints (trail-props.ts
 * says what each number is). Drawn by draw.ts. A thing the comic paints
 * takes its height from its box there (ART_BOXES, in the comic painter's own
 * units), so the two never drift apart.
 */
import type { PropShape } from "../trail-props";

/** The comic props the trail borrows, each by what it covers there. */
export const ART_BOXES = {
  rustHouse: { x: 40, y: 58, w: 520, h: 597 },
  slateHouse: { x: 40, y: 49, w: 520, h: 606 },
  honeyHouse: { x: 40, y: 49, w: 520, h: 606 },
  hearthHouse: { x: 40, y: 58, w: 520, h: 597 },
  woodpile: { x: 31, y: 37, w: 320, h: 175 },
  festivalPole: { x: 49, y: 14, w: 122, h: 437 },
  candles: { x: 32, y: 9, w: 159, h: 266 },
  hoodoo: { x: 41, y: 19, w: 190, h: 372 },
  smallHoodoo: { x: 40, y: 19, w: 129, h: 252 },
  saguaro: { x: 38, y: 19, w: 122, h: 254 },
  rockingChair: { x: 26, y: 12, w: 396, h: 432 },
  chestnutTree: { x: 34, y: 12, w: 343, h: 399 },
  brazier: { x: 31, y: 19, w: 198, h: 352 },
  obsidian: { x: 27, y: 16, w: 144, h: 121 },
} as const;
/** Where the brazier stands in its box: its foot, and how tall it is. */
export const BRAZIER = { x: 130, y: 370, h: 350 } as const;
export type ArtKind = keyof typeof ART_BOXES;

export type PeaksKind =
  | ArtKind
  | "terraceBrazier"
  | "chestnutRows"
  | "scorch"
  | "tuft"
  | "redRock"
  | "basaltRock";

const art = (
  kind: ArtKind,
  w: number,
  more: Partial<PropShape> = {},
): PropShape => ({
  w,
  h: Math.round((w * ART_BOXES[kind].h) / ART_BOXES[kind].w),
  // The comic's painters lay each thing's own shade.
  shaded: true,
  ...more,
});

export const PEAKS_SHAPES: Readonly<Record<PeaksKind, PropShape>> = {
  rustHouse: art("rustHouse", 112, { landmark: true }),
  slateHouse: art("slateHouse", 112, { landmark: true }),
  honeyHouse: art("honeyHouse", 112, { landmark: true }),
  hearthHouse: art("hearthHouse", 112, { landmark: true }),
  woodpile: art("woodpile", 92),
  festivalPole: art("festivalPole", 44),
  candles: art("candles", 46),
  hoodoo: art("hoodoo", 104, { landmark: true }),
  smallHoodoo: art("smallHoodoo", 62),
  saguaro: art("saguaro", 60),
  rockingChair: art("rockingChair", 84, { landmark: true }),
  chestnutTree: art("chestnutTree", 114, { landmark: true }),
  brazier: art("brazier", 66, { landmark: true }),
  // The Terrace's own: one of the three may stand behind the Keeper's stop.
  terraceBrazier: art("brazier", 76, { landmark: true, backdrop: true }),
  obsidian: art("obsidian", 62),
  chestnutRows: { w: 100, h: 32, flat: true },
  scorch: { w: 96, h: 26, flat: true },
  tuft: { w: 34, h: 26, shaded: true },
  redRock: { w: 40, h: 22, shaded: true },
  basaltRock: { w: 40, h: 22, shaded: true },
};
