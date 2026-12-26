import { flat, line, smooth } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { GAUZE, SHEER, WHITE } from "./cloth";

/** The white under one layer of gauze, inside `shape`. */
export const showsThrough = (shape: string) => flat(shape, WHITE.base, SHEER);

/**
 * The weave: open rows round the cloth with a small flower in every other
 * space, as gauze is figured, catching the light toward the lit side.
 */
export const figured = (
  on: Drape,
  rows: readonly number[],
  [from, to]: readonly [number, number] = [-0.92, 0.92],
) => {
  const flowers = rows.flatMap((v, row) =>
    Array.from({ length: 5 }, (_, i) => {
      const u = from + ((i + (row % 2 ? 0.75 : 0.25)) * (to - from)) / 5;
      const { x, y, narrow } = on.spot(u, v);
      const w = 1.9 * narrow;
      return `M${(x - w).toFixed(1)} ${y.toFixed(1)}L${(x + w).toFixed(1)} ${y.toFixed(1)}M${x.toFixed(1)} ${(y - 1.9).toFixed(1)}V${(y + 1.9).toFixed(1)}`;
    }),
  );
  const threads = rows.map((v) => smooth(on.along(v + 3.4, from, to), false));
  return (
    line(threads.join(""), GAUZE.light, 0.6, 0.3) +
    line(flowers.join(""), GAUZE.light, 1, 0.6)
  );
};
