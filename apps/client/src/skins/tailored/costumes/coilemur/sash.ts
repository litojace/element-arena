import { line, path, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { FIGURE, WINE } from "./cloth";

/** The sash: soft silk wound once round the waist and tied at his left side. */
const TOP = 138.6,
  BOTTOM = 145;
/** Where it is tied, as a part of the way round; behind it isn't seen. */
const TIED: Record<Exclude<RedesignView, "up">, number> = {
  down: 0.5,
  left: -0.2,
};
/** One soft end: it widens as it hangs, and ends in a fringe. */
const end = (k: Kit, name: string, [x, y]: Pt, to: Pt, half: number) => {
  const mid: Pt = [(x + to[0]) / 2, (y + to[1]) / 2 + 1];
  const left = smooth(
      [
        [x - 1.6, y],
        [mid[0] - half * 0.8, mid[1]],
        [to[0] - half, to[1]],
      ],
      false,
    ),
    right = smooth(
      [
        [to[0] + half, to[1]],
        [mid[0] + half * 0.8, mid[1]],
        [x + 1.6, y],
      ],
      false,
    ).replace("M", "L");
  return (
    line(
      [-0.75, -0.25, 0.25, 0.75]
        .map((u) => `M${to[0] + half * u} ${to[1] - 1}v4`)
        .join(""),
      WINE.deep,
      1.5,
    ) +
    k.form(
      `${left}${right}Z`,
      clothFill(k, name, WINE, [to[0] - half, y, to[0] + half, to[1]]),
      fold(k, `${name}f`, [[x, y], mid, to], 3, WINE, { depth: 0.6 }) +
        line(
          `M${to[0] - half} ${to[1] - 1.8}H${to[0] + half}`,
          FIGURE,
          1.1,
          0.9,
        ),
    )
  );
};
/** Behind, it rises over the tail: its lower edge from side to side, and how wide it is. */
const OVER_TAIL: readonly Pt[] = [
  [66, 146.6],
  [80, 143.4],
  [100, 140],
  [120, 143.4],
  [134, 146.6],
];
const sashBehind = (k: Kit) => {
  const at = (up: number) =>
    smooth(
      OVER_TAIL.map(([x, y]): Pt => [x, y - up]),
      false,
    );
  return (
    line(at(-1.4), WINE.deep, 3, 0.3) +
    k.form(
      `${at(0)}${smooth(
        [...OVER_TAIL].reverse().map(([x, y]): Pt => [x, y - 6.4]),
        false,
      ).replace("M", "L")}Z`,
      clothFill(k, "sash", WINE, [70, 140, 130, 146]),
      line(at(4), WINE.deep, 1, 0.6) +
        line(at(2), WINE.deep, 0.9, 0.5) +
        line(at(5.4), WINE.light, 0.9, 0.6),
    )
  );
};
export const sash = (k: Kit, on: Drape, dir: RedesignView) => {
  if (dir === "up") return sashBehind(k);
  const round = k.form(
    on.band(TOP, BOTTOM),
    clothFill(k, "sash", WINE, [70, 140, 130, 146]),
    line(on.level(140.8), WINE.deep, 1, 0.6) +
      line(on.level(143), WINE.deep, 0.9, 0.5) +
      line(on.level(TOP + 1), WINE.light, 0.9, 0.6),
  );
  const shade = line(on.level(BOTTOM + 1.4), WINE.deep, 3, 0.3);
  const { x, y } = on.spot(TIED[dir], (TOP + BOTTOM) / 2);
  return (
    shade +
    round +
    end(k, "sash1", [x + 1, y], [x + 5.4, y + 20], 3.6) +
    end(k, "sash0", [x - 1, y], [x - 2.6, y + 23], 3.8) +
    path(
      `M${x - 5} ${y - 3.4}Q${x} ${y - 5.4} ${x + 5} ${y - 3.4}Q${x + 6.6} ${y} ${x + 4.6} ${y + 3.6}Q${x} ${y + 5.6} ${x - 4.6} ${y + 3.6}Q${x - 6.6} ${y} ${x - 5} ${y - 3.4}Z`,
      clothFill(k, "knot", WINE, [x - 5, y - 4, x + 5, y + 4]),
      ' stroke-width="1.8"',
    ) +
    line(
      `M${x - 2} ${y - 3}Q${x - 0.6} ${y} ${x - 2} ${y + 3}M${x + 2} ${y - 3}Q${x + 3.4} ${y} ${x + 2} ${y + 3}`,
      WINE.deep,
      1,
      0.8,
    )
  );
};
