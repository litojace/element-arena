import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import { lit } from "../../glow";
import { sideOf, type Side } from "../../hua-yun/middle-jacket";
import type { Kit, Piece } from "../../types";
import { WRAITH_SLEEVE, wraithRobe } from "../../wraith";
import { crescent } from "../crescent";
import { starPath } from "../star";
import { DUSK, INK, MOONLIGHT, SILVER } from "./cloth";

/** Round its own robe, which has no feet. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 82, 118, 4],
    [122, 73, 127, 5],
    [146, 65, 136, 6],
    [168, 57, 143, 6],
  ]),
  side: drape([
    [108, 85, 117, 4],
    [122, 79, 122, 5],
    [146, 75, 134, 6],
    [168, 72, 143, 6],
  ]),
};
/** Little moons and stars woven in a row, over a silver band. */
const night = (on: Drape) =>
  Array.from({ length: 7 }, (_, i) => {
    const at = on.spot(-0.9 + i * 0.3, i % 2 ? 151 : 153.4);
    return i % 2
      ? sewn(flat(starPath([0, 0], 3), MOONLIGHT), at)
      : sewn(
          `<g transform="scale(.42)">${crescent("none", { lit: SILVER.light, base: SILVER.base })}</g>`,
          at,
        );
  }).join("") +
  line(on.level(161), SILVER.deep, 4) +
  line(on.level(160.6), SILVER.base, 2.8) +
  line(on.level(160), SILVER.light, 0.9);
/**
 * The vizier's own dress: one long robe wrapped high under the arms, held up
 * by a cord round the neck.
 */
const cord = (on: Drape, dir: RedesignView) => {
  const top = on.level(137),
    { x, y } = on.spot(dir === "left" ? -0.3 : 0, 137);
  return (
    line(on.level(137.6), DUSK.deep, 5.4, 0.7) +
    line(top, SILVER.deep, 4.2) +
    line(top, SILVER.base, 2.8) +
    (dir === "up"
      ? ""
      : `<g transform="translate(${x.toFixed(1)} ${(y + 1).toFixed(1)}) scale(.6)">${lit(
          crescent(INK, { lit: SILVER.light, base: SILVER.base }),
          MOONLIGHT,
          "pulse",
        )}</g>`)
  );
};
export const robe = (dir: RedesignView) => (k: Kit) => {
  const on = ROUND[sideOf(dir)];
  return wraithRobe(k, dir, DUSK, night(on) + cord(on, dir));
};
/** Its wide sleeve, a silver band round the end. */
export const sleeve: Piece = (k: Kit) =>
  k.form(
    `${WRAITH_SLEEVE.edge}Z`,
    clothFill(k, "sleeve", DUSK, [116, 120, 150, 156]),
    fold(
      k,
      "sf",
      [
        [122, 122],
        [136, 134],
        [138, 156],
      ],
      9,
      DUSK,
    ) +
      headShade(k, DUSK, [116, 140]) +
      k.form(
        WRAITH_SLEEVE.cuff,
        clothFill(k, "cuff", SILVER, [126, 150, 152, 154]),
        line("M127 154.4Q141 158.6 152.6 151.6", SILVER.deep, 1, 0.8),
        { kind: "seam" },
      ),
    { outline: WRAITH_SLEEVE.edge },
  );
