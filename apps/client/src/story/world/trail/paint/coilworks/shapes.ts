/**
 * Coilworks' kinds of things and their footprints (trail-props.ts says what
 * each number is). Drawn by draw.ts. A thing the comic paints takes its
 * height from its box there (ART_BOXES, in the comic painter's own units),
 * so the two never drift apart.
 */
import type { PropShape } from "../trail-props";

/** The comic props the trail borrows, each by what it covers there. */
export const ART_BOXES = {
  washhouse: { x: 2490, y: 170, w: 620, h: 492 },
  washingLine: { x: 1396, y: 350, w: 1040, h: 320 },
  laundryBasket: { x: 30, y: 90, w: 360, h: 212 },
  copperHouse: { x: 40, y: 40, w: 520, h: 602 },
  coilHouse: { x: 40, y: 40, w: 520, h: 602 },
  darkHouse: { x: 40, y: 40, w: 520, h: 602 },
  darkCoilHouse: { x: 40, y: 40, w: 520, h: 602 },
  blueLamp: { x: 75, y: 20, w: 125, h: 402 },
  deadLamp: { x: 75, y: 20, w: 125, h: 402 },
  goldLamp: { x: 75, y: 20, w: 125, h: 402 },
  waterTank: { x: 10, y: 10, w: 250, h: 360 },
  acUnit: { x: 20, y: 10, w: 220, h: 156 },
  bigTransformer: { x: 1000, y: 330, w: 772, h: 330 },
  signalPost: { x: 60, y: 10, w: 100, h: 422 },
  redMagnet: { x: 0, y: 0, w: 400, h: 440 },
  blueMagnet: { x: 0, y: 0, w: 400, h: 440 },
  cartHeap: { x: 0, y: 0, w: 620, h: 420 },
  lever: { x: 0, y: 0, w: 260, h: 260 },
  ringCoil: { x: 0, y: 0, w: 280, h: 560 },
} as const;
export type ArtKind = keyof typeof ART_BOXES;

/** Where a street lamp's post stands in its box: its arm reaches east. */
export const LAMP_POST = 100;

export type CoilworksKind =
  | ArtKind
  | "cableSpool"
  | "goldSpool"
  | "steelCrate"
  | "capBank"
  | "tinBucket"
  | "warningCone"
  | "bluePuddle"
  | "goldPuddle";

const art = (
  kind: ArtKind,
  w: number,
  more: Partial<PropShape> = {},
): PropShape => ({
  w,
  h: Math.round((w * ART_BOXES[kind].h) / ART_BOXES[kind].w),
  ...more,
});

/** A street lamp, shaded under its post. */
function lamp(kind: "blueLamp" | "deadLamp" | "goldLamp"): PropShape {
  const { x, w } = ART_BOXES[kind],
    wide = 34;
  const footAt = ((LAMP_POST - (x + w / 2)) / w) * wide;
  return art(kind, wide, { foot: 0.32, footAt });
}

export const COILWORKS_SHAPES: Readonly<Record<CoilworksKind, PropShape>> = {
  washhouse: art("washhouse", 158, { landmark: true }),
  washingLine: art("washingLine", 268, { backdrop: true, shaded: true }),
  laundryBasket: art("laundryBasket", 58, { shaded: true }),
  copperHouse: art("copperHouse", 110, { landmark: true }),
  coilHouse: art("coilHouse", 110, { landmark: true }),
  darkHouse: art("darkHouse", 110, { landmark: true }),
  darkCoilHouse: art("darkCoilHouse", 110, { landmark: true }),
  blueLamp: lamp("blueLamp"),
  deadLamp: lamp("deadLamp"),
  goldLamp: lamp("goldLamp"),
  waterTank: art("waterTank", 84, { landmark: true, shaded: true }),
  acUnit: art("acUnit", 66, { shaded: true }),
  bigTransformer: art("bigTransformer", 108, { landmark: true, shaded: true }),
  signalPost: art("signalPost", 34),
  redMagnet: art("redMagnet", 106, { landmark: true }),
  blueMagnet: art("blueMagnet", 106, { landmark: true }),
  cartHeap: art("cartHeap", 104, { landmark: true }),
  lever: art("lever", 76, { landmark: true }),
  // The deck's own pair, one each side of the Keepers' stop.
  ringCoil: art("ringCoil", 92, { landmark: true, backdrop: true }),
  cableSpool: { w: 50, h: 30 },
  goldSpool: { w: 50, h: 30 },
  steelCrate: { w: 44, h: 42 },
  capBank: { w: 60, h: 44 },
  tinBucket: { w: 24, h: 26 },
  warningCone: { w: 18, h: 24 },
  bluePuddle: { w: 90, h: 32, flat: true },
  goldPuddle: { w: 90, h: 32, flat: true },
};
