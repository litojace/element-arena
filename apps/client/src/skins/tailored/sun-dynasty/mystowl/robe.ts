import { flat, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { sewn } from "../../drape";
import { sash } from "../../hua-yun/sash";
import { LONG } from "../../hua-yun/middle-jacket";
import type { Kit } from "../../types";
import type { WingCaps } from "../../wing-caps";
import { GILT, GOLD, TURQUOISE } from "../metal";
import { starPath } from "../star";
import { tunic } from "../tunic";
import { INK, NIGHT, STARLIGHT } from "./cloth";

/** Stars woven in the robe in even rows, as on a painted ceiling. */
const stars = (on: Drape) =>
  [150, 157.4]
    .flatMap((v, row) =>
      Array.from({ length: 7 }, (_, i) =>
        sewn(
          flat(starPath([0, 0], 2.5), STARLIGHT),
          on.spot(-0.9 + i * 0.3 + (row % 2) * 0.15, v),
        ),
      ),
    )
    .join("");
/** The plumb line the hours of the night were read by, hung at the belt. */
const plumbLine = (k: Kit, on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const { x, y } = on.spot(dir === "left" ? -0.5 : -0.42, 143);
  return (
    line(`M${x} ${y}V${y + 9}`, INK, 3) +
    line(`M${x} ${y}V${y + 9}`, "#fff3d6", 1.4) +
    k.form(
      `M${x - 4} ${y + 9}H${x + 4}L${x + 3.4} ${y + 13}L${x} ${y + 18.6}L${x - 3.4} ${y + 13}Z`,
      GOLD.base,
      line(`M${x - 1.8} ${y + 10}L${x - 1.2} ${y + 13.4}`, GOLD.lit, 1.3),
    )
  );
};
export const robe = (dir: RedesignView) => (k: Kit) => {
  let cloth: Drape | undefined;
  const worn = tunic(k, dir, {
    cloth: NIGHT,
    ink: INK,
    cut: LONG,
    foot: 166,
    worn: (_, on) => {
      cloth = on;
      return (
        stars(on) +
        line(on.level(163.4), GOLD.deep, 4.2) +
        line(on.level(163), GOLD.base, 3) +
        line(on.level(162.2), GOLD.lit, 0.9)
      );
    },
  });
  return (
    worn +
    sash(k, cloth!, dir, {
      cloth: GILT,
      from: 136.6,
      to: 143.6,
      tip: TURQUOISE,
    }) +
    plumbLine(k, cloth!, dir)
  );
};
export const SLEEVES: WingCaps = {
  cloth: NIGHT,
  ink: INK,
  shade: [112, 134],
  edged: (hem) =>
    line(hem, INK, 9.6) +
    line(hem, GOLD.deep, 7) +
    line(hem, GOLD.base, 5) +
    path(hem, "none", ` stroke="${GOLD.lit}" stroke-width="1.2"`),
};
export const COLLAR = {
  rows: [TURQUOISE, "#fff3d6", "#7fc0ff"],
  drops: STARLIGHT,
  ink: INK,
  weight: TURQUOISE,
};
