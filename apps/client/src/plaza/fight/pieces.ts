/**
 * The close-up's near pieces: each picture's size, in the view's units
 * (scene-frame.ts). The painters paint to it, the game draws by it.
 */
export const PIECES = {
  /** The bank's stones, heaped in a bottom corner. */
  stones: { w: 420, h: 300 },
  /** Cattails; they sway from their feet, the picture's foot. */
  reeds: { w: 300, h: 460 },
  /** The jetty's end, under the rod. */
  jetty: { w: 640, h: 210 },
  lily: { w: 240, h: 130 },
  pad: { w: 220, h: 100 },
  /** Cotton clouds, drifting over the sky. */
  clouds: { w: 1280, h: 150 },
} as const;
export type PieceId = keyof typeof PIECES;
