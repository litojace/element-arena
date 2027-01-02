/**
 * Coilworks' rain (painted by scenery/paint/coilworks-rain.ts): fine and slow
 * behind the town, long and fast close to the eye, and small splashes where
 * it lands. A place says what its picture shows: where its lamps hang, and
 * where its floor, its ledges and its puddles are. Places are in the frame's
 * units (scenery/vale-frame.ts FRAME), rows from the top.
 */
import type { Floor, ScenePiece } from "./backdrop";

/** A lamp or a sign, and how far its light reaches. */
export interface RainLight {
  x: number;
  y: number;
  r: number;
  color: string;
}

/** A tile that falls: how tall it is, in how many ms it falls that far, and
 *  the lamps it is brighter before. */
export interface RainFall {
  tile: number;
  ms: number;
  lights?: readonly RainLight[];
}

/** Where rain lands in a place. */
export interface RainLands {
  /** Its floor, where it is open: nothing lands under or behind what stands
   *  on it. */
  floor: Floor;
  /** From where to where the floor runs, if not all across (a tram's roof). */
  across?: readonly [from: number, to: number];
  lights?: readonly RainLight[];
  /** Tops of walls and lids the rain hits. */
  ledges?: readonly { y: number; from: number; to: number }[];
  puddles?: readonly { x: number; y: number; w: number }[];
}

/** Last in the far layer, before the sky. */
export const RAIN_FAR: ScenePiece = {
  picture: "coilworks-rain-far",
  falls: { tile: 450, ms: 620 },
};

/** Last in the middle layer, behind everyone: the light rain of a page about
 *  faces, which nothing crosses, and of the town from above. */
export const RAIN_BEHIND: ScenePiece = {
  picture: "coilworks-rain-far",
  falls: { tile: 560, ms: 600 },
};

/** In the near layer, over everyone. */
export const rainNear = (lights?: readonly RainLight[]): ScenePiece => ({
  picture: "coilworks-rain-near",
  falls: { tile: 600, ms: 420, lights },
});

/** Last in the middle layer, on its floor. */
export const rainLands = (lands: RainLands): ScenePiece => ({
  picture: "coilworks-rain-hits",
  lands,
});
