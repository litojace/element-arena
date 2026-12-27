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
   * wider and higher, alpha, and the one colour it is put in (OWN_COLOURS:
   * those it was drawn in).
   */
  STILL: 100,
  /** Ours: a filled ellipse: x, y, half its width and height, its points. */
  FILL_ELLIPSE: 101,
  /** Ours: a filled band: how many stations, then each one's two points. */
  FILL_BAND: 102,
  /** Ours: a stroked ellipse: x, y, half its width and height, its points. */
  STROKE_ELLIPSE: 103,
  /**
   * Ours: a filled and a stroked path through points: how many, 1 if it is
   * closed or 0, then each one's x and y.
   */
  FILL_POINTS: 104,
  STROKE_POINTS: 105,
} as const;

/** How many numbers follow each command in a layer's list (a band's before its stations, a path's before its points). */
const FOLLOWED_BY: Readonly<Record<number, number>> = {
  [COMMAND.ARC]: 7,
  [COMMAND.BEGIN_PATH]: 0,
  [COMMAND.CLOSE_PATH]: 0,
  [COMMAND.FILL_RECT]: 4,
  [COMMAND.LINE_TO]: 2,
  [COMMAND.MOVE_TO]: 2,
  [COMMAND.LINE_STYLE]: 3,
  [COMMAND.FILL_STYLE]: 2,
  [COMMAND.FILL_PATH]: 0,
  [COMMAND.STROKE_PATH]: 0,
  [COMMAND.FILL_TRIANGLE]: 6,
  [COMMAND.STROKE_TRIANGLE]: 6,
  [COMMAND.SAVE]: 0,
  [COMMAND.RESTORE]: 0,
  [COMMAND.TRANSLATE]: 2,
  [COMMAND.SCALE]: 2,
  [COMMAND.ROTATE]: 1,
  [COMMAND.GRADIENT_FILL_STYLE]: 8,
  [COMMAND.GRADIENT_LINE_STYLE]: 6,
  [COMMAND.STILL]: 7,
  [COMMAND.FILL_ELLIPSE]: 5,
  [COMMAND.STROKE_ELLIPSE]: 5,
  [COMMAND.FILL_BAND]: 1,
  [COMMAND.FILL_POINTS]: 2,
  [COMMAND.STROKE_POINTS]: 2,
};
/** Numbers a command takes for each of what it counts: a band's stations are two points. */
const EACH: Readonly<Record<number, number>> = {
  [COMMAND.FILL_BAND]: 4,
  [COMMAND.FILL_POINTS]: 2,
  [COMMAND.STROKE_POINTS]: 2,
};

/** How many numbers follow the command at `i` of a list; nothing for one it doesn't know. */
export function numbersAfter(
  commands: ArrayLike<number>,
  i: number,
): number | undefined {
  const fixed = FOLLOWED_BY[commands[i]],
    each = EACH[commands[i]];
  return each ? fixed + commands[i + 1] * each : fixed;
}
