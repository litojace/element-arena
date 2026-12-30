/** What stands on the roof as the painter takes it: the nearer over the
 *  further. */
import type { Lens } from "../../ep2/kitchen/lens";
import type { Surface } from "../../ep2/kitchen/surfaces";
import type { Ground } from "./on-ground";

/** Something standing on the roof, and how near us it stands: in the lens's
 *  own direction, so that the cast can be put between. */
export interface Piece extends Surface {
  near: number;
  /** Where it meets the floor, from 0, in units: its mirror hangs from there. */
  foot?: number;
  /** For the check that all of them touch the floor. */
  ground?: Ground;
}
/** What is nearer covers what is further. Down the roof's length a block
 *  counts from its far edge: whoever is beside it stands in front of it. */
export const nearOf = (lens: Lens, x: number, y: number) =>
  lens.looks === "wall" ? y : x;
