/**
 * The paper lanterns strung over Inkwell Gardens (chapter 2, panel 16):
 * where each hangs, for the painter that strings them (paint/shallows-
 * garden.ts) and the backdrop that lights them and puts them out
 * (backdrops/shallows.ts).
 */
/**
 * Where the lanterns hang, left to right: [across the frame, up from the
 * horizon in px, size]; chapter 3 opens on the same shore.
 */
export const LANTERNS: readonly (readonly [number, number, number])[] = [
  [0.352, 26, 0.86],
  [0.388, 38, 1],
  [0.423, 30, 0.92],
  [0.466, 52, 1.12],
  [0.503, 40, 0.96],
  [0.547, 58, 1.16],
  [0.586, 36, 0.9],
  [0.628, 28, 0.82],
];

export const LANTERN_SIZE = { w: 130, h: 190 } as const;
/** Where in its picture the lantern itself hangs, from the top. */
export const LANTERN_HEART = 65;
