/**
 * The airship's layout in deck units (docs/welcome-deck.md): 844 x 390 of
 * them fill a phone's screen, `x` from its middle and `up` from its bottom.
 * The painters (paint/) and the page (deck.ts) both read it, so a champion
 * and the thing it stands at always meet.
 */
export interface DeckBox {
  /** Its left edge and its foot. */
  x: number;
  up: number;
  w: number;
  h: number;
}

/** Every painted picture, and the part of the scene it shows. */
export const PICTURES = {
  /** Boards, rails, the upper deck and the mast, past the screen's edges. */
  ship: { x: -550, up: -112, w: 1100, h: 720 },
  wheel: { x: -298, up: 147, w: 72, h: 52 },
  binnacle: { x: -326, up: 12, w: 44, h: 62 },
  galley: { x: -265, up: 8, w: 104, h: 74 },
  "chart-table": { x: -174, up: 74, w: 100, h: 46 },
  "nest-back": { x: 196, up: 226, w: 88, h: 26 },
  nest: { x: 196, up: 206, w: 88, h: 48 },
  "hammock-back": { x: 234, up: 126, w: 122, h: 56 },
  hammock: { x: 234, up: 106, w: 122, h: 78 },
  "chest-lid": { x: 156, up: 30, w: 118, h: 66 },
  chest: { x: 156, up: 10, w: 118, h: 60 },
  bell: { x: 361, up: 10, w: 56, h: 100 },
  lantern: { x: 184, up: 146, w: 28, h: 52 },
  pennant: { x: -238, up: 260, w: 68, h: 40 },
} as const satisfies Record<string, DeckBox>;
export type PictureName = keyof typeof PICTURES;

/** The balloon's belly hangs from the top of the screen, whatever its shape. */
export const BALLOON = { w: 1100, h: 72 } as const;

/** Heights the crew stands at. */
export const FLOOR = { front: 20, upper: 157, rail: 153, nest: 218 } as const;
/** The pennant's file is this many pictures in a row, one loop of its wave
 *  (paint/pennant.ts; the steps in themes/poster/welcome-deck.css). */
export const PENNANT_FRAMES = 36;
