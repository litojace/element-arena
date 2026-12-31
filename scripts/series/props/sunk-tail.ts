/** The shape of a tail that has sunk to the ground, numbers only. In art units
 *  from its root (engine/tail-chain.ts). */
import { chainOf, type Ground } from "../engine/tail-chain";

/** Flat on the ground behind who sits there: from under its hip, and toward us
 *  a little at the end, so that it is shorter in the picture. How far out from
 *  the root, how far its lower side is over the ground there, half as thick. */
const SUNK = [
  [14, 3, 12],
  [30, 0.5, 15],
  [48, -0.5, 16],
  [64, -2.5, 14],
  [77, -4.5, 10],
  [87, -5, 5],
] as const;
/** The same on that ground, half as thick at the root as told. */
export const sunkOn = ({ under }: Ground, root: number) =>
  chainOf([
    [0, 0, root],
    ...SUNK.map(([x, over, half]) => [x, under - over - half, half] as const),
  ]);
