/**
 * The frame Terradon's stone is drawn in: its painted pictures' own pixels
 * (scenery/painted/sleeping-stone*.webp, modeled round Terradon sitting and
 * looking left: scripts/comic-blender/sleeping_rock), and where Terradon
 * sits in it.
 */
export const PICTURES = {
  stone: "sleeping-stone",
  grass: "sleeping-stone-grass",
  rubble: "sleeping-stone-rubble",
} as const;
export type StoneArt = Record<keyof typeof PICTURES, CanvasImageSource>;

export const WIDE = 800,
  TALL = 600;
/** Room round it for its sprout, and for what flies off it. */
export const ROOM = { left: 90, top: 150, right: 90, bottom: 40 } as const;

/** Its pixels in one of Terradon's rig units. */
export const PX = 7.32;
/** The rig's anchor in it. */
export const ANCHOR = { x: 385, y: 366 } as const;
/** Where it stands on the ground, and where you poke it. */
export const GROUND = 548;
/** The same, rig units under the rig's anchor: where a stone stands, and the
 *  rubble it leaves. The grass at its foot hangs lower. */
export const STONE_GROUND = (GROUND - ANCHOR.y) / PX;
export const POKED = { x: 78, y: 350 } as const;

export interface Point {
  x: number;
  y: number;
}

export const clamp = (v: number, lo = 0, hi = 1) =>
  Math.min(hi, Math.max(lo, v));
/** How far from `a` to `b` a time is, 0 to 1. */
export const through = (t: number, a: number, b: number) =>
  clamp((t - a) / (b - a));
/** The same, starting and stopping gently. */
export const eased = (t: number, a: number, b: number) => {
  const k = through(t, a, b);
  return k * k * (3 - 2 * k);
};

/** Draws on a clear canvas of its own, then lays that on `to`: a thing of
 *  several parts that fades, turns or is cut as one. */
export type OnLayer = (
  draw: (g: CanvasRenderingContext2D) => void,
  to: CanvasRenderingContext2D,
) => void;
