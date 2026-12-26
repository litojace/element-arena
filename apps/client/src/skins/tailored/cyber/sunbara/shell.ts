import { line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sideOf } from "../../alma-mexicana/garment";
import { plate, rivets } from "../../armor/steel";
import { bagSleeves } from "../../bag-sleeves";
import { sewn } from "../../drape";
import { headShade } from "../../folds";
import type { Kit } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { CUT, ROUND } from "../../wa-no-kokoro/sunbara/yukata";
import { jointed, robotSleeve } from "../props/limbs";
import { CHROME, enamel, INK, RUBBER } from "../props/paint";
import { CREAM, LEAF, TAN } from "./cloth";

const SHADE = [114, 132] as const;
/** The seed drawer in its back, a sprout painted on it. */
const DRAWER =
  path(
    "M-18 -11Q0 -13 18 -11V10Q0 13 -18 10Z",
    CREAM.base,
    ' stroke-width="2"',
  ) +
  path(
    "M0 5Q-1 -1 -8 -4Q-7 4 0 5Q1 -3 9 -6Q9 4 0 5Z",
    LEAF.base,
    ' stroke-width="1.6"',
  ) +
  line("M-5 9.4H5", INK, 4) +
  line("M-5 9.4H5", CHROME.base, 2);
/** Its loaf of a body, pressed out of one sheet, a rubber belt round it. */
export const farmShell = (k: Kit, dir: RedesignView) => {
  const side = sideOf(dir),
    on = ROUND[side];
  return (
    plate(k, "shell", CUT[side], TAN, {
      span: [56, 122, 146, 160],
      inner:
        line(on.level(159), CREAM.base, 13) +
        line(on.level(151.6), INK, 7.6) +
        line(on.level(151.6), RUBBER.base, 5) +
        line(on.level(150.2), RUBBER.light, 1.1, 0.8) +
        rivets(
          CHROME,
          [-0.86, -0.6, -0.34, 0.34, 0.6, 0.86].map((u) => {
            const { x, y } = on.spot(u, 158.6);
            return [x, y] as const;
          }),
          1.4,
        ) +
        headShade(k, enamel(TAN), SHADE),
    }) + (dir === "up" ? sewn(DRAWER, on.spot(0, 134)) : "")
  );
};
const { cuff: _, ...raised } = robotSleeve(TAN);
const bags = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    ...raised,
    cuff: { fabric: enamel(TAN), share: 0.3, line: CHROME.base },
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd: (mouth) => {
    const d = `M${mouth.map((p) => p.join(" ")).join("L")}`;
    return (
      line(d, INK, 21) +
      line(d, TAN.base, 18.4) +
      line(d, INK, 9) +
      line(d, CHROME.base, 6.4) +
      line(d, "#ffffff", 1.2)
    );
  },
});
/** In profile a painted cap covers where the near sleeve leaves the shell. */
export const farmSleeves = jointed(bags, TAN, {
  spine: [[112.6, 122, 8]],
  wrist: 0,
});
