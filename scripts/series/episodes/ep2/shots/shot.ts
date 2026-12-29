/** One shot of the film: its number in plan/shots.md, and how it goes. */
import type { Clip } from "../clips/clip";

export interface KitchenShot extends Clip {
  shot: number;
  /** The moment, in seconds of its own, that its still shows. */
  still: number;
}
