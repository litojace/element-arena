import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { hakama, type Hakama } from "../../hakama";
import type { Kit, TailorView } from "../../types";
import {
  haori,
  HAORI_HEM,
  ROUND,
  sideOf,
  underKimono,
  type Haori,
  type Side,
  type UnderKimono,
} from "../haori";
import { hempLeaves } from "../patterns";
import { CREAM, INK, MOSS, NIGHT, RUSSET, SHADE } from "./cloth";

/**
 * A tea master's dress: a cream kimono crossed left over right, a hakama
 * woven in hemp leaves, and over them a haori.
 */
const HAKAMA: Record<Side, string> = {
  front:
    "M71 141Q100 149 129 141Q132 154 135.6 167Q118 173.6 100 173.6Q82 173.6 64.4 167Q68 154 71 141Z",
  side: "M73.6 141Q100 149 129.6 141Q133 154 136.4 167Q118 173.4 101 173.4Q83 173.4 66 167Q70 154 73.6 141Z",
};
const WIDE_TROUSERS: Hakama = {
  cloth: NIGHT,
  ink: INK,
  cut: HAKAMA,
  on: ROUND,
  from: 143,
  to: 168,
  under: CREAM.base,
  worked: (on) =>
    line(
      hempLeaves(on, { from: 146, to: 170, side: 6, count: 10 }),
      NIGHT.light,
      0.8,
      0.6,
    ),
};
const COAT: Haori = {
    cloth: MOSS,
    ink: INK,
    shade: SHADE,
    cord: ["#fffdf4", "#c9b98e"],
  },
  KIMONO: UnderKimono = {
    cloth: CREAM,
    neck: "#fffdf4",
    piping: RUSSET.base,
    ink: INK,
    shade: SHADE,
  };
/** The silk square, folded to a point and tucked in at his waist. */
const silkSquare = (k: Kit, [x, y]: Pt) =>
  k.form(
    `M${x - 5} ${y}Q${x} ${y + 1.6} ${x + 5} ${y}L${x + 1.4} ${y + 13}Z`,
    clothFill(k, "square", RUSSET, [x - 5, y, x + 5, y + 6]),
    line(`M${x - 1} ${y}L${x + 1} ${y + 12}`, RUSSET.deep, 1, 0.7),
  );
export const teaDress = (view: TailorView) => (k: Kit) => {
  const { dir } = view;
  return (
    underKimono(k, view, KIMONO) +
    hakama(k, dir, WIDE_TROUSERS) +
    (dir === "up"
      ? ""
      : silkSquare(k, dir === "left" ? [93, 148] : [110, 148])) +
    flat(
      ROUND[sideOf(dir)].band(HAORI_HEM - 4, HAORI_HEM + 6),
      NIGHT.deep,
      0.4,
    ) +
    haori(k, dir, COAT)
  );
};
