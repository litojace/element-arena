/** Lights several places share (backdrop.ts GroundLight). */
import type { GroundLight } from "./backdrop";

/** A low sun or moon off to one side: long shadows away from it. */
export const LOW_LEFT: GroundLight = { from: "left", reach: 0.8, dark: 0.5 };
export const LOW_RIGHT: GroundLight = { ...LOW_LEFT, from: "right" };
