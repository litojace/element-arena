/**
 * Things in a place that move by drawings: one picture holds a loop's
 * drawings side by side (from scenery/paint/ or scripts/comic-blender, played by
 * loop-nodes.ts), and every fire or the like there plays it at its own place
 * and size. Places are in the frame's units (scenery/vale-frame.ts FRAME),
 * rows from the top.
 */
import type { ScenePiece } from "./backdrop";

/** A loop's picture: its drawings, one's room, and where in it the thing's
 *  root is and how tall it stands from there to its tip. */
export interface LoopSheet {
  drawings: number;
  w: number;
  h: number;
  root: number;
  tall: number;
  /** Where its root is across, if it isn't in the middle. */
  rootX?: number;
}

export const LOOPS = {
  /** A great fire, in a brazier. */
  "fire-loop": { drawings: 16, w: 187.5, h: 460, root: 450, tall: 370 },
  /** One flame off a log or its coals: a hearth's fire is two or three. */
  "log-flame": { drawings: 16, w: 110, h: 250, root: 242, tall: 175 },
  /** Two soft wisps out of a spout, by turns, which the air carries right. */
  "teapot-steam": {
    drawings: 40,
    w: 220,
    h: 360,
    root: 345,
    rootX: 66,
    tall: 290,
  },
} satisfies Record<string, LoopSheet>;
export type LoopName = keyof typeof LOOPS;

/** One of them: its root's middle, and how tall it stands. Where the piece is
 *  anchored to the panel's left foot, `x` counts from that picture's left. */
export interface LoopPlay {
  x: number;
  y: number;
  tall: number;
  /** Which way round it is drawn, so that two side by side differ. */
  mirrored?: true;
  /** How far into its loop it starts, 0 to 1. */
  from?: number;
  /** How fast it goes; 1, the usual, is 12 drawings a second. */
  pace?: number;
}

export const loop = (
  picture: LoopName,
  plays: readonly LoopPlay[],
): ScenePiece => ({ picture, loops: { of: LOOPS[picture], plays } });
