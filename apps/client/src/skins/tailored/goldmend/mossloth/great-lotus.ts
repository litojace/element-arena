import { group } from "../../../../champion-redesign/kit";
import { leaf } from "../../../../champion-redesign/plants";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { bothWays, lotus, type LotusPetal } from "./lotus";
import { LEAF } from "./ware";

/**
 * Stage III: the great lotus its garden was all along, open behind it: a cup
 * of broad petals, the lowest nearly level with the water.
 */
const CUP: readonly LotusPetal[] = [
  { turn: 0, long: 142, half: 27 },
  ...bothWays({ turn: 27, long: 140, half: 27 }),
  ...bothWays({ turn: 52, long: 126, half: 26 }),
  ...bothWays({ turn: 14, long: 122, half: 25 }),
  ...bothWays({ turn: 40, long: 112, half: 25 }),
  ...bothWays({ turn: 74, long: 104, half: 21 }),
  ...bothWays({ turn: 22, long: 86, half: 21, inner: true }),
  { turn: 0, long: 80, half: 21, inner: true },
];
const flower = (k: Kit) =>
  leaf([0, 0], [-64, 12], 11, LEAF) +
  leaf([0, 0], [64, 12], 11, LEAF) +
  lotus(k, "great", CUP);
export const greatLotus =
  ({ dir }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(flower(k), "translate(126 158) rotate(10) scale(.46 .94)")
      : fromBehindToo(dir, group(flower(k), "translate(100 158)"));
