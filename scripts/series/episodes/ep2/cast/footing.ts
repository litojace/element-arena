/** What the checks ask of who stands in the kitchen: does its shadow reach
 *  under its soles, and is the box it holds on the marble? */
import { BENCH } from "../kitchen-map";
import { groundUnder } from "../kitchen/ground-under";
import { lands, type Lens, type Place } from "../kitchen/lens";
import type { SeenShadow } from "../kitchen/shadows-seen";
import { CM } from "../kitchen/surfaces";
import { SOLES, seenBefore } from "../kitchen/under-the-soles";

export interface Footing {
  who: string;
  /** So far its shadow is seen under its soles, in cm at its own size; less
   *  than 0 where it ends behind them. None where the bench ends first. */
  shadowBefore?: number;
  /** So far the box at its paws hangs over the bench's edge line, in cm. */
  boxOver?: number;
}
/** `foot`: where it is drawn; `shadow`: its own, on what it stands on. */
export function shadowBefore(
  lens: Lens,
  foot: Place,
  { at, wide, deep }: SeenShadow,
) {
  const wall = lens.looks === "wall",
    reach = seenBefore(wall ? deep : wide),
    ends = wall ? { ...at, y: at.y + reach } : { ...at, x: at.x + reach },
    onBench = groundUnder(foot) === BENCH.tall,
    past = wall ? ends.y > BENCH.front : ends.x > BENCH.right;
  if (onBench && past) return undefined;
  const soles = lands(lens, { ...foot, up: foot.up - SOLES });
  return ((lands(lens, ends).y - soles.y) / soles.size) * CM;
}
