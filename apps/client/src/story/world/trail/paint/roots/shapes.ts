/**
 * The finale's kinds of things and their footprints (trail-props.ts says
 * what each number is). Drawn by draw.ts.
 */
import type { PropShape } from "../trail-props";

export type RootsKind =
  | "huntLamp"
  | "dugHeap"
  | "freshHeap"
  | "mossSeat"
  | "rootFern"
  | "standingStone"
  | "fallenStone";

export const ROOTS_SHAPES: Readonly<Record<RootsKind, PropShape>> = {
  huntLamp: { w: 26, h: 92, foot: 0.3 },
  dugHeap: { w: 128, h: 45, landmark: true },
  freshHeap: { w: 118, h: 42, shaded: true },
  mossSeat: { w: 104, h: 20, flat: true, shaded: true },
  rootFern: { w: 40, h: 46, shaded: true },
  standingStone: { w: 66, h: 66, landmark: true, shaded: true },
  fallenStone: { w: 46, h: 30, shaded: true },
};
