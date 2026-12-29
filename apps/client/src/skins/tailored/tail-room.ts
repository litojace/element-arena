import { CHAMPION_OUTLINE } from "../../art-outline";
import {
  edged,
  inTheAir,
  line,
  smooth,
  type Pt,
} from "../../champion-redesign/kit";
import type { Fabric } from "./fabric";
import { fading, hem } from "./folds";
import type { Kit } from "./types";

/**
 * How a garment makes room for a tail, seen from behind (the owner, 28 Dec: no
 * hole with a ring round it, the garment itself is cut for a tail). A vent runs
 * up from the hem to the root, or the whole back is cut shorter in a curve: both
 * are an `edge`, from the hem on one side, over the root, to the hem on the
 * other. What is under the garment shows inside it: fur, or trousers.
 */
export interface TailRoom {
  /** The garment's own outline, which the cut edge ends on. */
  shape: string;
  /** The cut edge, its two ends a little past that outline. */
  edge: readonly Pt[];
  cloth: Fabric;
  /** What the edge is turned with, as the garment's own hem is. */
  turned: Pick<Fabric, "base" | "light">;
  /** How wide that is. */
  wide?: number;
}
const ALL = "M-60 -60H260V260H-60Z";
/** How far below the garment what it is cut out of reaches. */
const BELOW = 30;

export const withTailRoom = (
  k: Kit,
  garment: string,
  { shape, edge, cloth, turned, wide = 1.7 }: TailRoom,
) => {
  const cut = smooth(edge, false),
    [first, last] = [edge[0]!, edge.at(-1)!];
  const gone = `${cut}L${last[0]} ${last[1] + BELOW}H${first[0]}Z`;
  // As far as the outline of the hem it ends on reaches.
  const inked = `<path d="${shape}" transform="translate(0 ${CHAMPION_OUTLINE / 2})"/>`,
    shaded = smooth(edge.slice(1, -1), false);
  const inside = k.cut(
    // The cloth stands off what is under it, and shades it.
    k.cut(
      line(shaded, cloth.deep, 7, 0.22) + line(shaded, cloth.deep, 3.4, 0.34),
      shape,
    ),
    gone,
  );
  const worn = k.within(
    garment +
      k.cut(
        fading(k, "room", edge.slice(-3), 7, cloth.deep, 0.4) +
          hem(cut, cloth, turned.base, turned.light, wide),
        shape,
      ),
    `<path clip-rule="evenodd" d="${ALL}${gone}"/>`,
  );
  return inTheAir(inside) + worn + k.within(edged(cut), inked);
};
