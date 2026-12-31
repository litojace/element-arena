/**
 * The game's water, as it is shipped: what each painted piece is and its
 * size. The painter (paint/pieces.ts) fills these sizes and the game
 * (water-pictures.ts) reads them. See docs/water.md.
 */

/** Two hours of light; what draws them blends the two at dusk. */
export type Tone = "day" | "night";

/** Seconds one loop of the face or of the net takes. */
export const LOOP = 7.2;

/** Frames side by side in a sheet, so none is too tall for a phone's GPU. */
export const COLUMNS = 4;
/** Frame `i`'s top left corner in its sheet, in frames. */
export const frameAt = (i: number) => ({
  column: i % COLUMNS,
  row: Math.floor(i / COLUMNS),
});

/** Each piece: a frame's size and how many there are. */
export const SHEETS = {
  /** The whole face of the water from above: a tile that closes on every
   * side, at the very size the Plaza's pond lays it. */
  "face-day": { w: 286, h: 103, frames: 20 },
  /** The same from low down, its top and bottom melting, for bands laid
   * one over another. */
  "band-day": { w: 320, h: 208, frames: 20 },
  "band-night": { w: 320, h: 208, frames: 20 },
  /** Light on the bottom: round a pond's rim, and a strip of shore. */
  "net-rim": { w: 330, h: 177, frames: 16 },
  "net-shore": { w: 256, h: 96, frames: 16 },
  /** The swell sent out by what rises or floats, seen flat, and the same
   * painted small: a big one shrunk breaks into dots. */
  "ring-day": { w: 256, h: 96, frames: 1 },
  "ring-night": { w: 256, h: 96, frames: 1 },
  "ringlet-day": { w: 96, h: 32, frames: 1 },
  "ringlet-night": { w: 96, h: 32, frames: 1 },
  /** The two arms behind a swimmer, its bow at the right edge's middle. */
  "wake-day": { w: 224, h: 112, frames: 1 },
  "wake-night": { w: 224, h: 112, frames: 1 },
  /** A sliver of light, pointed at both ends. */
  "glint-sun": { w: 64, h: 16, frames: 1 },
  "glint-moon": { w: 64, h: 16, frames: 1 },
  "glint-lamp": { w: 64, h: 16, frames: 1 },
} as const;
export type SheetName = keyof typeof SHEETS;
