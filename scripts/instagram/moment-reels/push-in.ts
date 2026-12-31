/**
 * A held frame that looks meant (README.md here): the picture closes in a
 * little on the two fighters for as long as it holds, and eases back after.
 * All in the picture's px, over the filmed frame.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import type { Box } from "../../tiktok/safe-zone";
import { eased, inPicture } from "./camera";
import type { Shown } from "./edit-list";
import type { Filmed } from "./overlay";
import { FPS } from "./plan";

/** How much closer at the hold's end, and the seconds back out. */
const CLOSER = 0.06;
const BACK_OUT = 0.5;
/** A fighter's middle above its feet, in world units. */
const MIDDLE = 38;

/** The picture `scale` times as large, `x`, `y` staying where it is. */
export type Push = { x: number; y: number; scale: number };
export const STILL: Push = { x: 0, y: 0, scale: 1 };

/** The runs of held frames, `to` the first frame after. */
export function holdsOf(shown: Shown[]) {
  const holds: { from: number; to: number }[] = [];
  shown.forEach(({ how }, f) => {
    if (how !== "held") return;
    if (shown[f - 1]?.how === "held") holds.at(-1)!.to = f + 1;
    else holds.push({ from: f, to: f + 1 });
  });
  return holds;
}

/** How far in a hold has the picture on frame `f`, 0 to 1: moving from its
 * very first frame, so it never looks stuck. */
const reach = ({ from, to }: { from: number; to: number }, f: number) =>
  f < from
    ? 0
    : f < to
      ? Math.sin(((f - from + 1) / (to - from)) * (Math.PI / 2))
      : 1 - eased((f - to + 1) / (BACK_OUT * FPS));

/** Each frame's push; `where` and the film's shots start at tick `first`. */
export function pushes(
  shown: Shown[],
  { whole, shots }: Filmed,
  where: Spot[][],
  first: number,
): Push[] {
  const holds = holdsOf(shown).map((hold) => {
    const at = shown[hold.from].tick - first;
    const spots = where[at].map(({ x, y }) =>
      inPicture({ x, y: y - MIDDLE }, shots[at], whole),
    );
    const mean = (of: number[]) => of.reduce((a, b) => a + b, 0) / of.length;
    return {
      ...hold,
      x: mean(spots.map((s) => s.x)),
      y: mean(spots.map((s) => s.y)),
    };
  });
  return shown.map((_, f) => {
    // The latest hold still felt: a new one takes over from where it begins.
    const hold = holds.findLast((h) => f >= h.from && reach(h, f) > 0);
    return hold
      ? { x: hold.x, y: hold.y, scale: 1 + CLOSER * reach(hold, f) }
      : STILL;
  });
}

/** Where a box or a point (no size) of the filmed frame is after the push. */
export const pushed = (box: Box, { x, y, scale }: Push): Box => ({
  x: x + (box.x - x) * scale,
  y: y + (box.y - y) * scale,
  width: box.width * scale,
  height: box.height * scale,
});
