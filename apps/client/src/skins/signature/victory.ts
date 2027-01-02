import type { CharacterId } from "../../../../../packages/shared/src";
import type { G } from "./shapes";

/**
 * A finale that is one drawn scene, t seconds in, all of it behind the
 * fighter (the counterpart of DrawnEntrance). It brings its own light and
 * needs no rarity flourish.
 */
export interface DrawnVictory {
  /** Seconds it draws for (a finale fades by 3). */
  length: number;
  /** The moment a catalogue tile shows. */
  still: number;
  /** The room it takes, in effect units: `feet` of the way down is the origin. */
  reach: { w: number; h: number; feet: number };
  /** How high it raises the winner's feet, in effect units (none: it doesn't). */
  lift?: (t: number) => number;
  /** How much of the winner's own name and health bar shows, for a scene that
   *  stands where they are (none: all of them). */
  plate?: (t: number) => number;
  draw: (
    under: G,
    x: number,
    y: number,
    sc: number,
    t: number,
    flat?: number,
    /** Low graphics: the object itself, without its extras. */
    plain?: boolean,
    /** Medium: without the furthest row of a scene that has several. */
    noBackRow?: boolean,
    /** The champion that won, for a scene that shows it. */
    who?: CharacterId,
  ) => void;
}
