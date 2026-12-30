/** Flour in the air before the lens, over whatever stands no nearer than
 *  somebody does: only what is laid after it shows. */
import { across, type Lens, type Place } from "../kitchen/lens";
import { painted, type Surface } from "../kitchen/surfaces";

/** As white as the burst at its thickest (kitchen/flour-burst.ts). */
const WHITE = "#faf9f8";
/** Lit as far as light goes, so that no lamp near it shows on it. */
const WHITE_HOT = 1.7;
/** Past every edge of the picture, in units. */
const HALF = 9;

export function whiteOverAll(lens: Lens, at: Place, seen: number): Surface {
  const way = across(lens),
    corner = (side: number, up: number): Place => ({
      x: at.x + way.x * side * HALF,
      y: at.y + way.y * side * HALF,
      up: at.up + up * HALF,
    });
  return {
    art: painted(8, 8, 1, (c) => {
      c.globalAlpha = seen;
      c.fillStyle = WHITE;
      c.fillRect(0, 0, 8, 8);
    }),
    corners: [corner(-1, 1), corner(1, 1), corner(1, -1), corner(-1, -1)],
    ...{ own: WHITE_HOT, moves: true },
  };
}

/** Who lays the white over all there is: the nearest to us in it. */
export const nearestInWhite = <T extends { at: Place; inWhite?: number }>(
  all: readonly T[],
) =>
  all
    .filter(({ inWhite }) => inWhite)
    .reduce<T | undefined>(
      (best, it) => (best && best.at.y >= it.at.y ? best : it),
      undefined,
    );
