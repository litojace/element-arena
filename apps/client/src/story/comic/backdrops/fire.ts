/**
 * Fires that burn in a place (painted by scenery/paint/fire-loop.ts, played
 * by fire-nodes.ts): one fire's drawings, side by side, for every fire
 * there. Places are in the frame's units (scenery/vale-frame.ts FRAME), rows
 * from the top.
 */
import type { ScenePiece } from "./backdrop";

/** The picture: its drawings, one's room, and where in it the fire's root
 *  is and how tall it stands from there to its tip. */
export const FIRE = { drawings: 16, w: 187.5, h: 460, root: 450, tall: 370 };

/** One fire: its root's middle, and how tall it burns. */
export interface Fire {
  x: number;
  y: number;
  tall: number;
  /** Which way round it is drawn, so that two side by side differ. */
  mirrored?: true;
  /** How far into its loop it starts, 0 to 1. */
  from?: number;
  /** How fast it burns; 1, the usual, is 12 drawings a second. */
  pace?: number;
}

export const fires = (burns: readonly Fire[]): ScenePiece => ({
  picture: "fire-loop",
  burns,
});
