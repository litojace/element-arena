import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate, rivets } from "../../armor/steel";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { INK } from "../props/paint";
import { CREAM, RUST } from "./cloth";

const TIN: Helmet = {
  head: "pyranda",
  paint: CREAM,
  brow: 63,
  nape: 78,
  top: 45,
};
const CONE = "M-23 8Q-20 -16 -3 -32Q0 -34 3 -32Q20 -16 23 8Q0 15 -23 8Z";
/** A fin at the cone's foot, swept down. */
const FIN = "M12 -18Q26 -13 30.6 3Q31 6.6 28 5.4Q23 3 18 5.6Z";
const fin = (k: Kit, way: 1 | -1) =>
  `<g transform="scale(${way} 1)">${plate(k, way === 1 ? "finr" : "finl", FIN, RUST, { span: [18, -6, 34, 12], rim: 1 })}</g>`;
/** The nose of a rocket, for a hat. */
export const noseCone = (k: Kit, dir: RedesignView) =>
  helmet(k, dir, TIN) +
  `<g transform="translate(${dir === "left" ? "102 47) rotate(5" : "100 46"})">${
    fin(k, 1) +
    fin(k, -1) +
    plate(k, "cone", CONE, RUST, {
      span: [-20, -20, 20, 6],
      rim: 1.4,
      inner:
        line("M-30 -1.4Q0 5.6 30 -1.4", INK, 7.4) +
        line("M-30 -1.4Q0 5.6 30 -1.4", CREAM.base, 5) +
        line("M-12 -22Q0 -18.6 12 -22", RUST.deep, 1.8),
    }) +
    rivets(
      CREAM,
      [-16, -8, 0, 8, 16].map((x) => [x, 9.6 - (x / 23) ** 2 * 3.6] as const),
      1.3,
    )
  }</g>`;
