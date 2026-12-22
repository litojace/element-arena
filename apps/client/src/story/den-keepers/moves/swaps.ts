/**
 * How one picture of a Keeper gives way to the next (docs/den-keepers.md,
 * "How they get about"): it gathers itself up, is another picture in one
 * frame, and opens out again. Never two pictures at once: a ram that fades
 * into itself has two heads (LEAD, 22 Dec). Data only; ../puppet.ts plays it.
 */
import type { View } from "../views";

/** How it stands at the change: narrower, taller, a little off its feet. */
export interface Shape {
  sx: number;
  sy: number;
  y?: number;
}
export interface Swap {
  /** The old picture gathers up to this... */
  gathers: Shape;
  /** ...and the new one opens out from this. */
  opens: Shape;
  /** Each half, ms. */
  ms: { gather: number; open: number };
}

const QUICK = { gather: 85, open: 135 };
const SLIDING: Shape = { sx: 0.7, sy: 1.05 };
const HOPPING: Shape = { ...SLIDING, y: -5 };
/** As tall and as wide as each other, so ink is one thing throughout. */
const CAT: Shape = { sx: 0.76, sy: 0.35 },
  PUDDLE: Shape = { sx: 0.6, sy: 1.4 };
const POURING = { gather: 260, open: 340 };
/** On the floor without feet: nothing to hop with. */
const NO_FEET: readonly View[] = ["flow", "crawl"];

export function swapOf(from: View, to: View): Swap {
  if (from !== to && (from === "flow" || to === "flow"))
    return {
      gathers: from === "flow" ? PUDDLE : CAT,
      opens: to === "flow" ? PUDDLE : CAT,
      ms: POURING,
    };
  const shape = [from, to].some((v) => NO_FEET.includes(v)) ? SLIDING : HOPPING;
  return { gathers: shape, opens: shape, ms: QUICK };
}
/** Up a wall out of its puddle, or back down into it: the puddle's end of it. */
export const POURS_UP: Shape = { sx: 0.5, sy: 1.4 };

/** A snail's horns, in before it turns and out after, ms. */
export const HORNS_MS = 260;
/** To turn round and look the other way, ms. */
export const turnMs = (horned: boolean) =>
  QUICK.gather + QUICK.open + (horned ? 2 * HORNS_MS : 0);
