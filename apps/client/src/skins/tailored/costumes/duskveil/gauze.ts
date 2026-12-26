import { dot, flat } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { GAUZE, SHEER, WHITE } from "./cloth";

/** The white under one layer of gauze, inside `shape`. */
export const showsThrough = (shape: string) => flat(shape, WHITE.base, SHEER);

/** Five round petals, each this far from the heart. */
const PETALS = Array.from({ length: 5 }, (_, i) => {
  const turn = -Math.PI / 2 + (i / 5) * Math.PI * 2;
  return [Math.cos(turn) * 1.5, Math.sin(turn) * 1.5] as const;
});
/**
 * The weave: small five-petaled blossoms set in staggered rows round the
 * cloth, as gauze is figured, just lighter than the ground.
 */
export const figured = (
  on: Drape,
  rows: readonly number[],
  [from, to]: readonly [number, number] = [-0.92, 0.92],
) =>
  rows
    .flatMap((v, row) =>
      Array.from({ length: 4 }, (_, i) => {
        const u = from + ((i + (row % 2 ? 0.75 : 0.25)) * (to - from)) / 4;
        const { x, y, narrow } = on.spot(u, v);
        return PETALS.map(([dx, dy]) =>
          dot(x + dx * narrow, y + dy, 1.05 * narrow, 1.05, GAUZE.light, 0.34),
        ).join("");
      }),
    )
    .join("");
