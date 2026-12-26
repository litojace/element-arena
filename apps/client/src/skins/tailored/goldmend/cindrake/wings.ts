import {
  group,
  line,
  ribbon,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { onTheWing } from "../../../carry-strap";
import { paired } from "../../pair";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { flat } from "../../../../champion-redesign/kit";
import { beads, gloss, goldwork, tile } from "../../vestment/porcelain";
import { WARE } from "./ware";

/**
 * Its drake's wings turned an angel's from Stage II: an arm of gold, and
 * feathers of ware shaped as flames, each dipped in the glaze at its tip.
 */
interface Feather {
  at: Pt;
  turn: number;
  long: number;
}
/** A flame lying away from (0, 0), its tip curled up. */
const flame = (long: number) =>
  `M-6 -2Q-10 ${long * 0.4} -5 ${long * 0.7}Q-1.6 ${long * 0.9} 5 ${long}Q3.4 ${long * 0.84} 6.4 ${long * 0.66}Q10 ${long * 0.34} 6 -2Q0 -6 -6 -2Z`;
const feather = (k: Kit, name: string, { at, turn, long }: Feather) =>
  group(
    tile(k, name, flame(long), WARE, {
      span: [-7, 0, 7, long],
      rim: 1.2,
      inner:
        flat(
          `M-12 ${long * 0.62}Q-5 ${long * 0.5} -2 ${long * 0.62}Q2 ${long * 0.48} 12 ${long * 0.56}V${long + 4}H-12Z`,
          k.linear(
            `${name}d`,
            [0, long * 0.5, 0, long],
            [
              [0, "#ff9a4e"],
              [0.5, WARE.glaze],
              [1, WARE.pool],
            ],
          ),
        ) +
        gloss(`M-3.4 ${long * 0.16}Q-5 ${long * 0.34} -3.2 ${long * 0.5}`, 1.5),
    }),
    `translate(${at[0]} ${at[1]}) rotate(${turn})`,
  );
const ARM: Record<2 | 3, Spine> = {
  2: [
    [122, 134, 4.6],
    [138, 118, 4.4],
    [156, 108, 3.6],
    [166, 108, 2],
  ],
  3: [
    [122, 134, 5],
    [146, 114, 4.8],
    [170, 90, 4],
    [181, 72, 2],
  ],
};
const FEATHERS: Record<2 | 3, readonly Feather[]> = {
  2: [
    { at: [132, 126], turn: -22, long: 34 },
    { at: [142, 118], turn: -40, long: 40 },
    { at: [152, 112], turn: -60, long: 42 },
    { at: [162, 109], turn: -86, long: 36 },
  ],
  3: [
    { at: [134, 126], turn: -18, long: 38 },
    { at: [146, 116], turn: -34, long: 48 },
    { at: [157, 105], turn: -50, long: 48 },
    { at: [165, 94], turn: -68, long: 48 },
    { at: [173, 84], turn: -92, long: 41 },
    { at: [180, 75], turn: -124, long: 36 },
  ],
};
const wing = (k: Kit, name: string, stage: 2 | 3) =>
  FEATHERS[stage].map((f, i) => feather(k, `${name}${i}`, f)).join("") +
  goldwork(k, `${name}arm`, ribbon(ARM[stage]), [124, 100, 176, 124]) +
  line("M130 127L134 130M140 118L144 122", WARE.pool, 1.6) +
  beads(
    FEATHERS[stage].slice(1).map(({ at }) => at),
    1.8,
  );
/** In profile the near wing folds back along its side. */
const SET = {
  2: "translate(8 2) scale(.86 .96)",
  3: "translate(14 4) scale(.86 .96)",
};
export const wings = ({ dir, stage }: TailorView): TailoredLayer => {
  if (stage < 2) return {};
  const grown = stage as 2 | 3;
  return {
    keep: "",
    over: (k) =>
      onTheWing(
        dir === "left"
          ? group(wing(k, "w", grown), SET[grown])
          : paired(dir, wing(k, "f", grown), wing(k, "g", grown)),
      ),
  };
};
