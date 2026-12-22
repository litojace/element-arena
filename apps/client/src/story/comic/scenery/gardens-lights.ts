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

/** What the copies have moved in Teahouse Row. */
export const ROW_STRAYS: SceneBox = { x: 985, y: 285, w: 1100, h: 485 };

/** The Lantern Yard's: its four posts; Duskveil's lantern hung on one. */
export const YARD_LIGHTS = {
  posts: { x: 0, y: 160, w: FRAME.w, h: 740 },
  hung: { x: 640, y: 180, w: 1545, h: 720 },
  lantern: { x: 1325, y: 515, w: 95, h: 110 },
} satisfies Record<string, SceneBox>;
