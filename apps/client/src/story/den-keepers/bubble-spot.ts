/**
 * Where a small Keeper's line goes (docs/den-keepers.md, "What each one
 * does"): beside, over or under it, whichever hides least. Pure numbers;
 * speech.ts measures and draws.
 */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
/** The side of the Keeper it is on. */
export type BubbleSide = "right" | "left" | "over" | "under";
export interface BubbleSpot {
  side: BubbleSide;
  left: number;
  top: number;
  /** From the bubble's middle to where its tail points, along its edge. */
  tail: number;
}

/** Between the bubble and the Keeper: the tail fits in it. */
const GAP = 6;
/** The tail stays this far from the bubble's corners. */
const CORNER = 16;
/** A control hidden, or the one who talks, is worse than any face hidden. */
const CONTROL_WEIGHT = 1000;
/** Eyes and mouth are worth more than an ear or a wing's tip. */
const MIDDLE_WEIGHT = 6;

const clamp = (v: number, least: number, most: number) =>
  Math.max(least, Math.min(most, v));
const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

/** The middle half of a face's box. */
const middleOf = ({ left, top, right, bottom }: Box): Box => {
  const x = (right - left) / 4,
    y = (bottom - top) / 4;
  return {
    left: left + x,
    top: top + y,
    right: right - x,
    bottom: bottom - y,
  };
};

/**
 * The best spot for a `w`×`h` bubble of the Keeper at `keeper`, inside
 * `stage`, off the `controls` first and the `faces` next. The first of
 * equals wins: beside it reads best.
 */
export function bubbleSpot(
  keeper: Box,
  { w, h }: { w: number; h: number },
  stage: Box,
  controls: readonly Box[],
  faces: readonly Box[],
): BubbleSpot {
  const midX = (keeper.left + keeper.right) / 2,
    midY = (keeper.top + keeper.bottom) / 2;
  const middles = faces.map(middleOf);
  let best: BubbleSpot | undefined,
    least = Infinity;
  // Its tail at its middle first, then at either end: it slides past a
  // control beside it.
  for (const slide of [0, -1, 1])
    for (const side of ["right", "left", "over", "under"] as const) {
      const beside = side === "right" || side === "left",
        room = Math.max(0, (beside ? h : w) / 2 - CORNER);
      const x = beside
          ? side === "right"
            ? keeper.right + GAP
            : keeper.left - GAP - w
          : midX - w / 2 + slide * room,
        y = beside
          ? midY - h / 2 + slide * room
          : side === "over"
            ? keeper.top - GAP - h
            : keeper.bottom + GAP;
      const left = clamp(x, stage.left, stage.right - w),
        top = clamp(y, stage.top, stage.bottom - h),
        box = { left, top, right: left + w, bottom: top + h };
      const hides = (boxes: readonly Box[]) =>
        boxes.reduce((sum, b) => sum + overlap(box, b), 0);
      const cost =
        CONTROL_WEIGHT * (hides(controls) + overlap(box, keeper)) +
        hides(faces) +
        MIDDLE_WEIGHT * hides(middles);
      if (cost >= least) continue;
      least = cost;
      const off = beside ? midY - (top + h / 2) : midX - (left + w / 2);
      best = { side, left, top, tail: clamp(off, -room, room) };
    }
  return best!;
}
