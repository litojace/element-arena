import { dot, flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { silkTassel } from "../kit/tassel";
import { BLACK, GOLD, INK } from "./cloth";

/** A scholar's square cap: the close skull piece, the board flat on top. */
const Y = 65;
const n = (v: number) => +v.toFixed(1);
/** On its left; from behind that is the viewer's left. */
const TASSEL: Record<RedesignView, 1 | -1> = { down: 1, left: 1, up: -1 };
export const mortarboard = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("mystowl", dir, Y),
    m = n((a + b) / 2),
    half = (b - a) / 2,
    top = Y - 21;
  const on = drape([
    [top, m - half * 0.8, m + half * 0.8, 4],
    [Y, m - half + 1, m + half - 1, 5],
  ]);
  const x = (share: number) => n(m + half * share);
  const board = `M${x(-1.12)} ${top}L${m} ${top - 10}L${x(1.12)} ${top}L${m} ${top + 11}Z`,
    thick = `M${x(-1.12)} ${top}L${m} ${top + 11}L${x(1.12)} ${top}V${top + 3.6}L${m} ${top + 14.8}L${x(-1.12)} ${top + 3.6}Z`;
  const way = TASSEL[dir],
    from = [m, top - 1] as const,
    over = [x(way * 0.8), top + 4.4] as const;
  const cord = `M${from.join(" ")}Q${x(way * 0.4)} ${top - 1} ${over.join(" ")}`;
  return `<g data-hat="worn">${
    k.form(
      `${on.level(Y)}L${x(0.8)} ${top}H${x(-0.8)}Z`,
      clothFill(k, "skull", BLACK, [a, top, b, Y]),
      flat(on.band(top, top + 11), BLACK.deep, 0.7) +
        line(on.level(Y - 1.6), BLACK.light, 1.3, 0.7),
    ) +
    k.form(thick, BLACK.deep, "") +
    k.form(
      board,
      clothFill(k, "board", BLACK, [x(-0.9), top - 8, x(0.9), top + 8]),
      line(`M${x(-0.94)} ${top}L${m} ${n(top - 8.4)}`, BLACK.light, 1.4, 0.8),
    ) +
    line(cord, INK, 4) +
    line(cord, GOLD.base, 2.1) +
    dot(m, top - 1, 3.6, 2.8, INK) +
    dot(m, top - 1.2, 2.3, 1.7, GOLD.base) +
    silkTassel(k, "tassel", {
      from: over,
      to: [over[0], over[1] + 8],
      ink: INK,
      silk: GOLD,
      bound: GOLD.light,
      long: 9,
    })
  }</g>`;
};
