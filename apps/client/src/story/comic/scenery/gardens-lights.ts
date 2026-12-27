/**
 * The part of the frame each group of Inkwell Gardens' lamps lights, in the
 * frame's units, so its picture holds that and no more (memory). The
 * painter (paint/gardens.ts) cuts the picture to it and fails if light runs
 * past an edge; the backdrop (backdrops/gardens.ts) lays it back there.
 */
import type { SceneBox } from "../backdrops/backdrop";
import { FRAME } from "./vale-frame";

export const WIDE_LIGHTS = {
  near: { x: 0, y: 268, w: FRAME.w, h: FRAME.h - 268 },
  middle: { x: 270, y: 244, w: 3105, h: 430 },
  far: { x: 1250, y: 200, w: 1145, h: 210 },
} satisfies Record<string, SceneBox>;

export const ROW_LIGHTS: SceneBox = { x: 0, y: 180, w: FRAME.w, h: 664 };

/** Duskveil's lantern, set down in the street: its light, and itself. */
export const ROW_LAMP = {
  light: { x: 560, y: 200, w: 1320, h: 700 },
  lantern: { x: 1160, y: 700, w: 120, h: 140 },
} satisfies Record<string, SceneBox>;

/** Wick's window, the only one lit in the street. */
export const ROW_WINDOW: SceneBox = { x: 1520, y: 180, w: 1180, h: 720 };

/** Wick's own lantern, lit again in its doorway. */
export const DOORWAY_LIGHT: SceneBox = { x: 1000, y: 0, w: 1600, h: FRAME.h };

/** What the copies have moved in Teahouse Row. */
export const ROW_STRAYS: SceneBox = { x: 985, y: 320, w: 1140, h: 460 };

/** The Lantern Yard's: its four posts; Duskveil's lantern hung on one. */
export const YARD_LIGHTS = {
  posts: { x: 0, y: 160, w: FRAME.w, h: 740 },
  hung: { x: 640, y: 180, w: 1580, h: 720 },
  lantern: { x: 1345, y: 525, w: 90, h: 100 },
} satisfies Record<string, SceneBox>;
