/** The sheet each figure is drawn on, in champion's heights but for `dense`,
 *  the pixels of one, as fine as the closest shot; and where its foot is there.
 *  (Under that there is room for the tail of one who is laid over, and for its
 *  flame's glow. To each side Coilemur's tail lies 1.85, to Voltkit's
 *  feet.) */
export const SHEET = { wide: 3.8, high: 2.55, foot: 1.85, dense: 800 } as const;
export const FOOT = {
  x: (SHEET.wide / 2) * SHEET.dense,
  y: SHEET.foot * SHEET.dense,
} as const;
/** A sheet is turned about a figure's middle, so high over its foot. */
export const FIGURE_MIDDLE = 0.5;
/** How far under a figure's own line its soles and its seat are drawn, in rig
 *  units: there is the floor that is seen, for whoever lies on it too. */
export const FLOOR_UNDER = 3;
/** A spot on a figure's own sheet, in heights from its feet: for a paw that is
 *  sent there. */
export const onSheet = ({ x, up }: { x: number; up: number }) =>
  [FOOT.x + x * SHEET.dense, FOOT.y - up * SHEET.dense] as const;
