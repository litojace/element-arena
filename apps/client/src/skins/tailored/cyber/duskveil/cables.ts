import { dot, line, path, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate, rivets } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { WRAITH_SLEEVE, wraithRobe, wraithSleeves } from "../../wraith";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import { CHROME, INK } from "../props/paint";
import { LILAC, ROBE, VIOLET } from "./cloth";

const COLORS = [LILAC.base, "#4fc88a", CHROME.base, VIOLET.light];
/** One cable out of the mantle, a plug on its end. */
const cable = (x: number, to: number, color: string) => {
  const d = smooth(
    [
      [x, 124],
      [100 + (x - 100) * 1.16, 138],
      [100 + (x - 100) * 1.22, to],
    ],
    false,
  );
  const end = 100 + (x - 100) * 1.22;
  return (
    line(d, INK, 6.6) +
    line(d, color, 3.8) +
    path(
      `M${end - 3.8} ${to - 1}H${end + 3.8}V${to + 6}H${end - 3.8}Z`,
      CHROME.base,
      ' stroke-width="1.8"',
    ) +
    line(
      `M${end - 1.7} ${to + 7}V${to + 9.6}M${end + 1.7} ${to + 7}V${to + 9.6}`,
      INK,
      1.7,
    )
  );
};
/** How far each hangs: no two neighbors alike. */
const HANG = [
  [-26, 150],
  [-15.6, 158],
  [-5.2, 152],
  [5.2, 159],
  [15.6, 151],
  [26, 157],
] as const;
const MANTLE = {
  front:
    "M72 113Q86 120 100 120Q114 120 128 113Q135 120 137 129Q119 137.6 100 137.6Q81 137.6 63 129Q65 120 72 113Z",
  side: "M76 113Q88 120 100 120Q113 120 125 113Q132 120 134 129Q118 137.6 101 137.6Q84 137.6 68 129Q70 120 76 113Z",
};
export const cables = (k: Kit, dir: RedesignView) => {
  const side = dir === "left";
  return (
    wraithRobe(k, dir, ROBE) +
    HANG.map(([x, to], i) =>
      cable((side ? 102 : 100) + x, to, COLORS[i % COLORS.length]),
    ).join("") +
    plate(k, "mantle", side ? MANTLE.side : MANTLE.front, VIOLET, {
      span: [70, 116, 130, 134],
      rim: 1.5,
    }) +
    rivets(
      LILAC,
      [-24, -12, 0, 12, 24].map(
        (x) => [(side ? 101 : 100) + x, 132.6 - (x / 34) ** 2 * 7] as const,
      ),
      1.5,
    ) +
    (dir === "up" ? "" : dot(side ? 88 : 100, 124.6, 1.6, 1.6, INK))
  );
};
/** Its sleeves, a ring of tin at the end of each. */
export const cableSleeves = (view: TailorView): TailoredLayers =>
  wraithSleeves(
    view,
    (k) =>
      k.form(
        `${WRAITH_SLEEVE.edge}Z`,
        clothFill(k, "sleeve", ROBE, [116, 120, 150, 152]),
        headShade(k, ROBE, [112, 130]),
        { outline: WRAITH_SLEEVE.edge },
      ) +
      plate(k, "cuff", WRAITH_SLEEVE.cuff, VIOLET, {
        span: [126, 148, 152, 158],
        rim: 1.1,
      }),
  );
