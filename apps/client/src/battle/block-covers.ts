/*
 * The blocks effects sort by (cover-order.ts): each one's footprint with how
 * high it stands. The heights of the modeled ones are measured from their
 * models, once, by scripts/block-heights/measure.mts; the blocks painted by
 * code are all BLOCK_H high.
 */
import type { Rect } from "@arena/shared";
import { BLOCK_H } from "../arena-courts";
import type { Cover } from "./cover-order";
import measured from "./block-heights.json";

const MEASURED: Readonly<Record<string, readonly Cover[]>> = measured;
const sameFoot = (a: Rect, b: Rect) =>
  a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

/** A block of a court, arena or Spire zone by its model's id, as it is laid
 * out there; `painted`: how high one is that no model shows. */
export function coverOf(
  model: string | undefined,
  { x, y, w, h }: Rect,
  painted = BLOCK_H,
): Cover {
  const own =
    model === undefined
      ? undefined
      : MEASURED[model]?.find((c) => sameFoot(c, { x, y, w, h }));
  return { x, y, w, h, high: own?.high ?? painted };
}
