import type { Cover } from "../../apps/client/src/battle/cover-order";

/** A block across the whole court whose front edge is at `front`. */
export const coverWithFront = (front: number, high = 58): Cover => ({
  ...{ x: 0, y: front - 100, w: 1600, h: 100 },
  high,
});
