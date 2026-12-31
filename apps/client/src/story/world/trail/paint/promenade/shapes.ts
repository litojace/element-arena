/**
 * Prism Promenade's kinds of things and their footprints (trail-props.ts
 * says what each number is). Drawn by draw.ts. A thing the comic paints
 * takes its height from its box there (ART_BOXES, in the comic painter's
 * own units), so the two never drift apart.
 */
import type { PropShape } from "../trail-props";
import { COURT_BOX } from "./court";
import { HALL_BOX } from "./hall";

/** The comic props the trail borrows, each by what it covers there. */
export const ART_BOXES = {
  peachGlasshouse: { x: 0, y: -662, w: 1080, h: 670 },
  butterGlasshouse: { x: 0, y: -662, w: 1080, h: 670 },
  lilacGlasshouse: { x: 0, y: -662, w: 1080, h: 670 },
  giltLamp: { x: -62, y: -592, w: 124, h: 600 },
  palm: { x: -290, y: -730, w: 580, h: 738 },
  cypress: { x: -76, y: -640, w: 152, h: 646 },
  sunStall: { x: -224, y: -548, w: 448, h: 556 },
  fountain: { x: -226, y: -412, w: 452, h: 442 },
  crystalBird: { x: -112, y: -392, w: 224, h: 400 },
  photoSpot: { x: -360, y: -520, w: 720, h: 528 },
  colonnade: { x: -740, y: -1030, w: 1480, h: 1040 },
  mirror: { x: -108, y: -560, w: 216, h: 566 },
  topiary: { x: -90, y: -414, w: 180, h: 420 },
  lancersCourt: COURT_BOX,
  sunAtrium: HALL_BOX,
} as const;
/** The colonnade's columns, in the comic painter's units. */
export const COLONNADE = { columns: 5, gap: 310, r: 62 } as const;
export type ArtKind = keyof typeof ART_BOXES;

export type PromenadeKind = ArtKind | "westGate" | "planter";

const art = (
  kind: ArtKind,
  w: number,
  more: Partial<PropShape> = {},
): PropShape => ({
  w,
  h: Math.round((w * ART_BOXES[kind].h) / ART_BOXES[kind].w),
  ...more,
});

/** A house's walls go back from us: its shade is its own (shades.ts). */
const HOUSE: Partial<PropShape> = {
  landmark: true,
  between: true,
  flat: true,
};

export const PROMENADE_SHAPES: Readonly<Record<PromenadeKind, PropShape>> = {
  peachGlasshouse: art("peachGlasshouse", 196, HOUSE),
  butterGlasshouse: art("butterGlasshouse", 196, HOUSE),
  lilacGlasshouse: art("lilacGlasshouse", 196, HOUSE),
  giltLamp: art("giltLamp", 32, { foot: 0.6 }),
  palm: art("palm", 108, { foot: 0.26 }),
  cypress: art("cypress", 32, { foot: 0.6 }),
  sunStall: art("sunStall", 108, { landmark: true }),
  fountain: art("fountain", 104, { landmark: true, foot: 0.8 }),
  crystalBird: art("crystalBird", 62, { landmark: true, foot: 0.6 }),
  photoSpot: art("photoSpot", 108, { landmark: true }),
  colonnade: art("colonnade", 214, { landmark: true, between: true }),
  mirror: art("mirror", 40, { foot: 0.6 }),
  topiary: art("topiary", 40, { foot: 0.6 }),
  lancersCourt: art("lancersCourt", 106, { landmark: true }),
  // Its near pier's foot is its own; the road runs through it.
  westGate: { w: 190, h: 374, landmark: true, flat: true },
  planter: { w: 54, h: 30 },
  // Its low wings reach past the last gap, over nobody's ground.
  sunAtrium: art("sunAtrium", 518, {
    landmark: true,
    backdrop: true,
    between: true,
    footDepth: 14,
  }),
};
