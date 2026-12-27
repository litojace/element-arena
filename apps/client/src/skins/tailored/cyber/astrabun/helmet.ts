import { group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { CHROME, INK, RUBBER } from "../props/paint";
import { LILAC, PEARL } from "./cloth";

const SHELL: Helmet = {
  head: "astrabun",
  paint: PEARL,
  pods: LILAC,
  brow: 64,
  nape: 82,
  top: 46,
};
/** The ribbed sleeve an ear comes out of, its foot on (0, 0). */
const earSleeve = (wide: number) =>
  group(
    path(
      "M-13 5Q0 9 13 5L11.6 -9Q0 -5.6 -11.6 -9Z",
      LILAC.base,
      ' stroke-width="2"',
    ) +
      line("M-12.4 0Q0 4 12.4 0", LILAC.deep, 1.8) +
      line("M-12 -8.6Q0 -5 12 -8.6", INK, 6.4) +
      line("M-12 -8.6Q0 -5 12 -8.6", CHROME.base, 3.6) +
      line("M-9 2.4Q-4 4 2 4", LILAC.edge, 1.4, 0.9),
    `scale(${wide} 1)`,
  );
const EARS: Record<RedesignView, readonly string[]> = {
  down: ["translate(77 50) rotate(-9)", "translate(123 50) rotate(11)"],
  left: ["translate(87 50) rotate(-6)", "translate(121 50) rotate(13)"],
  up: ["translate(77 50) rotate(-11)", "translate(123 50) rotate(9)"],
};
/** The clear visor swung up over the brow, a tinted band. */
const VISOR: Partial<Record<RedesignView, string>> = {
  down: "M70 60Q72 51 84 49Q100 46.6 116 49Q128 51 130 60Q100 53 70 60Z",
  left: "M66 60Q68 50.6 79 48.6Q90 47.4 101 50Q106 54 106.6 62Q87 53 66 60Z",
};
export const spaceHelmet = (k: Kit, dir: RedesignView) => {
  const visor = VISOR[dir];
  return (
    EARS[dir].map((place) => group(earSleeve(1), place)).join("") +
    helmet(k, dir, SHELL) +
    (visor
      ? path(visor, RUBBER.base, ' stroke-width="1.9"') +
        line(
          dir === "left" ? "M73 54.6Q79 52 86 52" : "M77 55Q84 52.4 93 51.6",
          "#c9d4f4",
          2,
          0.9,
        )
      : "")
  );
};
