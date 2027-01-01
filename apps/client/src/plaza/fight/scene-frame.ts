/**
 * The fishing close-up's frame (docs/fishing-scene.md): the size its
 * pictures are made at and where each lands on a screen. The scripts that make
 * them keep the same numbers (scripts/plaza-blender/fishing/view.py and
 * cut_fishing.py; tests/unit/fishing-scene.test.ts compares).
 *
 * The view is fitted to the screen's height and centred, its sides cropped,
 * so the horizon and what the water mirrors always meet. The near things
 * (stones, reeds, jetty, lily pads) are pieces of their own that stand at the
 * screen's edges, so a narrow screen keeps them.
 */

/** The view, in its own units: wide enough for the widest screen's crop. */
export const VIEW = { w: 2560, h: 1067 } as const;
/** The horizon: where the far bank meets the water (share of the height). */
export const HORIZON = 0.3;
/** The horizon in the view's units. */
export const HY = Math.round(VIEW.h * HORIZON);
/** How far under the horizon the land's picture goes (the bank's stones). */
export const LAND_FOOT = 22;
/** Where the sun or the moon stands: shares of the screen. Light comes
 * from its side (the right), and its glints lie on the water under it. On
 * every phone it hangs whole between the Lobby/Plaza tabs and the coins. */
export const LIGHT = { x: 0.66, y: 0.058 } as const;

/** The view's scale and left edge on a `w` × `h` screen. */
export function viewFit(w: number, h: number) {
  // Fitted to the height; wider than the view (over 2.4:1), to the width.
  const k = Math.max(h / VIEW.h, w / VIEW.w);
  return { k, x: (w - VIEW.w * k) / 2, y: h * HORIZON - HY * k };
}
/** The near pieces' scale: with the height, less on a narrow screen. */
export const nearScale = (w: number, h: number) =>
  Math.min(h / VIEW.h, w / 1500);

/** The Plaza's lamps on the far bank: where each one's light hangs, in the
 * view as it is seen. Lit live by night (life.ts). */
export const LAMP_H = 74;
export const LAMPS = [
  { x: 566, y: HY - 12 - LAMP_H * 0.8 },
  { x: 1172, y: HY - 12 - LAMP_H * 0.8 },
  { x: 1592, y: HY - 12 - LAMP_H * 0.8 },
  { x: 2050, y: HY - 12 - LAMP_H * 0.8 },
] as const;

/** How far past the screen's edges the scene reaches (CSS px), so the sway
 * and the jolts of a thrash never show an edge. */
export const SPARE = 12;

/** How deep into the water the moving water starts, of its height. */
export const WATER_FROM = 0.02;
/** The first pixel row, counted from `SPARE` above the screen, of the moving
 * water: the still picture is laid down to it, the water from it. */
export const waterRow = ({ h, ratio }: { h: number; ratio: number }) =>
  Math.ceil((h * (HORIZON + (1 - HORIZON) * WATER_FROM) + SPARE) * ratio);
