import { line, type Pt } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { hakama, type Hakama } from "../../hakama";
import type { Kit, TailorView } from "../../types";
import {
  haori,
  hemShade,
  HAKAMA_UNDER,
  underKimono,
  type Haori,
  type UnderKimono,
} from "../haori";
import { hempLeaves } from "../patterns";
import { CREAM, INK, MOSS, NIGHT, RUSSET, SHADE } from "./cloth";

/**
 * A tea master's dress: a cream kimono crossed left over right, a hakama
 * woven in hemp leaves, and over them a haori.
 */
const WIDE_TROUSERS: Hakama = {
  cloth: NIGHT,
  ink: INK,
  ...HAKAMA_UNDER,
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
    hemShade(dir, NIGHT) +
    haori(k, dir, COAT)
  );
};
