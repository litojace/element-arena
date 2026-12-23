/** Phaser 3.90's Graphics command codes (graphics/Commands.js). */
export const COMMAND = {
  ARC: 0,
  BEGIN_PATH: 1,
  CLOSE_PATH: 2,
  FILL_RECT: 3,
  LINE_TO: 4,
  MOVE_TO: 5,
  LINE_STYLE: 6,
  FILL_STYLE: 7,
  FILL_PATH: 8,
  STROKE_PATH: 9,
  FILL_TRIANGLE: 10,
  STROKE_TRIANGLE: 11,
  SAVE: 14,
  RESTORE: 15,
  TRANSLATE: 16,
  SCALE: 17,
  ROTATE: 18,
  GRADIENT_FILL_STYLE: 21,
  GRADIENT_LINE_STYLE: 22,
  /**
   * Ours, not Phaser's: a still drawing (stills.ts): its id, x, y, how much
   * wider and higher, alpha.
   */
  STILL: 100,
  /** Ours: a filled ellipse: x, y, half its width and height, its points. */
  FILL_ELLIPSE: 101,
  /** Ours: a filled band: how many stations, then each one's two points. */
  FILL_BAND: 102,
} as const;
