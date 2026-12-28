/**
 * Inkwell Gardens' kinds of things and their footprints (trail-props.ts
 * says what each number is). Drawn by draw.ts. A thing the comic paints
 * takes its height from its box there (ART_BOXES, in the comic painter's own
 * units), so the two never drift apart.
 */
import type { PropShape } from "../trail-props";

/** The comic props the trail borrows, each by what it covers there. */
export const ART_BOXES = {
  rowHouse: { x: 0, y: 292, w: 470, h: 368 },
  tallHouse: { x: 0, y: 138, w: 520, h: 522 },
  workshop: { x: 0, y: 150, w: 600, h: 510 },
  teahouse: { x: 456, y: 264, w: 754, h: 228 },
  mooredBoat: { x: 14, y: 18, w: 232, h: 74 },
} as const;
export type ArtKind = keyof typeof ART_BOXES;

export type GardensKind =
  | ArtKind
  | "bridge"
  | "roofCopy"
  | "stoneLantern"
  | "lanternLine"
  | "topiaryCat"
  | "hedgeMaze"
  | "mazeCopy"
  | "hedgeCopy"
  | "cherry"
  | "maple"
  | "evergreen"
  | "shrub"
  | "lilyPond"
  | "yardPost"
  | "yardWall"
  | "yardRun"
  | "yardEnd"
  | "yardGate";

const art = (
  kind: ArtKind,
  w: number,
  more: Partial<PropShape> = {},
): PropShape => ({
  w,
  h: Math.round((w * ART_BOXES[kind].h) / ART_BOXES[kind].w),
  ...more,
});

/** How far a copy of Inkpurr stands over what it sits on. */
const COPY_H = 42;
const tallHouse = art("tallHouse", 112, { landmark: true });

export const GARDENS_SHAPES: Readonly<Record<GardensKind, PropShape>> = {
  rowHouse: art("rowHouse", 112, { landmark: true }),
  tallHouse,
  roofCopy: { ...tallHouse, h: tallHouse.h + COPY_H },
  workshop: art("workshop", 118, { landmark: true }),
  teahouse: art("teahouse", 216, { landmark: true, between: true }),
  bridge: { w: 172, h: 88, landmark: true, between: true, flat: true },
  mooredBoat: art("mooredBoat", 92, { flat: true }),
  stoneLantern: { w: 36, h: 66, landmark: true },
  lanternLine: { w: 108, h: 104 },
  topiaryCat: { w: 58, h: 74 },
  hedgeMaze: { w: 112, h: 214, landmark: true },
  mazeCopy: { w: 112, h: 214, landmark: true },
  hedgeCopy: { w: 112, h: 58 + COPY_H, landmark: true },
  cherry: { w: 112, h: 118 },
  maple: { w: 104, h: 110 },
  evergreen: { w: 96, h: 104 },
  shrub: { w: 56, h: 30 },
  lilyPond: { w: 96, h: 40, flat: true },
  yardPost: { w: 44, h: 118 },
  yardWall: { w: 118, h: 92 },
  yardRun: { w: 370, h: 92, long: true },
  // The last of it, on past the picture.
  yardEnd: { w: 834, h: 92, long: true },
  // The wall either side of the gate; to the tip of Inkpurr's ears.
  yardGate: { w: 470, h: 318, landmark: true, backdrop: true, footDepth: 10 },
};
