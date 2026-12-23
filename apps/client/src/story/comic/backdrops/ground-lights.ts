/** Lights several places share (backdrop.ts GroundLight). */
import type { GroundLight } from "./backdrop";

/** A low sun or moon off to one side: long shadows away from it. */
export const LOW_LEFT: GroundLight = { from: "left", reach: 0.8, dark: 0.5 };
export const LOW_RIGHT: GroundLight = { ...LOW_LEFT, from: "right" };
/** A light high up at the left, all over the Peaks (chapter 6): short shades,
 *  a fifth of a thing's height past its foot. */
export const HIGH_LEFT: GroundLight = { ...LOW_LEFT, reach: 0.4 };
