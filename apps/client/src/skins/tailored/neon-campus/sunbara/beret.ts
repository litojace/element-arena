import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { INK, RED } from "./cloth";

const Y = 61;
/** It slouches to one side, and in profile toward the back. */
const SLOUCH: Record<RedesignView, number> = { down: 8, left: 9, up: -8 };
export const beret = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("sunbara", dir, Y),
    m = (a + b) / 2,
    lean = SLOUCH[dir],
    way = Math.sign(lean);
  // How far it hangs past its band on the side it slouches to, and the other.
  const [slack, tight] = [15, 6],
    left = a - (way > 0 ? tight : slack),
    right = b + (way > 0 ? slack : tight);
  const low = way > 0 ? right : left,
    high = way > 0 ? left : right;
  const crown: Pt[] = [
    [high + way * 6, Y + 2],
    [high, Y - 6],
    [high + way * 9, Y - 16],
    [m + lean * 0.4, Y - 23],
    [low - way * 13, Y - 17],
    [low, Y - 3],
    [low - way * 5, Y + 6],
    [low - way * 15, Y + 6],
  ];
  const band = drape([
    [Y - 5, a + 3, b - 3, 5],
    [Y + 6, a + 3, b - 3, 5],
  ]);
  const stem = `M${m + lean * 0.4} ${Y - 22}Q${m + lean * 0.4 + way} ${Y - 26} ${m + lean * 0.4 + way * 3} ${Y - 28.6}`;
  return `<g data-hat="worn">${
    line(band.level(Y + 4), INK, 8.4) +
    line(band.level(Y + 4), RED.deep, 5.2) +
    line(band.level(Y + 5), RED.base, 1.4) +
    // The slouched crown comes down over its band.
    line(stem, INK, 6) +
    line(stem, RED.base, 3.2) +
    k.form(
      `${smooth(crown, false)}Q${m} ${Y + 12} ${crown[0].join(" ")}Z`,
      clothFill(k, "beret", RED, [
        Math.min(low, high),
        Y - 22,
        Math.max(low, high),
        Y + 4,
      ]),
      line(
        `M${m + lean * 0.4} ${Y - 20}Q${high + way * 14} ${Y - 14} ${high + way * 7} ${Y - 4}M${m + lean * 0.4} ${Y - 20}Q${low - way * 18} ${Y - 12} ${low - way * 9} ${Y + 1}M${m + lean * 0.4} ${Y - 20}Q${m + way * 4} ${Y - 10} ${m + way * 3} ${Y}`,
        RED.deep,
        1.4,
        0.6,
      ) +
        line(
          `M${high + way * 8} ${Y - 11}Q${high + way * 16} ${Y - 17} ${m - way * 2} ${Y - 18.6}`,
          RED.light,
          3,
          0.7,
        ),
    )
  }</g>`;
};
