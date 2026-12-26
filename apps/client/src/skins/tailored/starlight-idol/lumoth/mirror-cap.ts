import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";

const TOP = 37;
const GROUT = "#5b4a94";
/** Each mirror catches its own light: the room's, the stage's, the dark. */
const TILES = [
  "#ffffff",
  "#d9d3f7",
  "#a79bdc",
  "#f7d3ff",
  "#b6f0ff",
  "#8d80c8",
];
const ROWS = 5,
  COLUMNS = 11;

/** Where the half ball lies in one view: `u` round it, `up` from edge to top. */
const ball = (dir: RedesignView) => {
  const edge = ringEdges(
      { head: "lumoth", brow: 66, nape: 76, tall: 0, thick: 0.6 },
      dir,
    )(1),
    [left, right] = [edge[0], edge[edge.length - 1]],
    middle = (left[0] + right[0]) / 2,
    half = (right[0] - left[0]) / 2 + 1.6;
  /** Its edge at `u`, between the points it is given by. */
  const foot = (u: number) => {
    const at = ((u + 1) / 2) * (edge.length - 1),
      i = Math.min(edge.length - 2, Math.floor(at));
    return edge[i][1] + (edge[i + 1][1] - edge[i][1]) * (at - i);
  };
  const spot = (u: number, up: number): Pt => {
    const turn = (up * Math.PI) / 2;
    return [
      middle + half * Math.sin((u * Math.PI) / 2) * Math.cos(turn),
      foot(Math.sin((u * Math.PI) / 2)) * (1 - Math.sin(turn)) +
        TOP * Math.sin(turn),
    ];
  };
  return { spot };
};
const mirrors = (spot: (u: number, up: number) => Pt) => {
  const at = (u: number, up: number) =>
    spot(u, up)
      .map((v) => v.toFixed(1))
      .join(" ");
  const byTone = TILES.map(() => "");
  const wide = 2 / COLUMNS,
    tall = 1 / ROWS;
  for (let row = 0; row < ROWS; row++)
    for (let i = 0; i < COLUMNS; i++) {
      const [u0, u1] = [-1 + i * wide + 0.014, -1 + (i + 1) * wide - 0.014],
        [v0, v1] = [row * tall + 0.014, (row + 1) * tall - 0.014];
      byTone[(i * 2 + row * 5 + ((i * row) % 3)) % TILES.length] +=
        `M${at(u0, v0)}L${at(u1, v0)}L${at(u1, v1)}L${at(u0, v1)}Z`;
    }
  return byTone.map((d, i) => flat(d, TILES[i])).join("");
};
/** One glint standing off the mirrors. */
const glint = ([x, y]: Pt, r: number) => {
  const n = r * 0.14;
  return flat(
    `M${x} ${y - r}Q${x + n} ${y - n} ${x + r} ${y}Q${x + n} ${y + n} ${x} ${y + r}Q${x - n} ${y + n} ${x - r} ${y}Q${x - n} ${y - n} ${x} ${y - r}Z`,
    "#ffffff",
  );
};
/** Half a mirror ball, worn on the crown between the antennae. */
export const mirrorCap = (k: Kit, dir: RedesignView) => {
  const { spot } = ball(dir);
  const steps = [0, 0.2, 0.4, 0.6, 0.8];
  const over = [
    ...steps.map((up) => spot(-1, up)),
    spot(0, 1),
    ...[...steps].reverse().map((up) => spot(1, up)),
  ];
  const under = Array.from({ length: 9 }, (_, i) => spot(1 - i / 4, 0));
  return `<g data-hat="worn">${
    k.form(
      `${smooth(over, false)}${smooth(under, false).replace("M", "L")}Z`,
      GROUT,
      mirrors(spot) +
        line(smooth(under, false), GROUT, 3, 0.8) +
        // Its far side, turned from the light.
        flat(
          "M20 0H180V100H20Z",
          k.linear(
            "round",
            [66, 40, 140, 74],
            [
              [0, "#ffffff", 0.3],
              [0.4, "#ffffff", 0],
              [1, "#3a1680", 0.42],
            ],
          ),
        ),
    ) + (dir === "up" ? "" : glint(spot(-0.42, 0.56), 7))
  }</g>`;
};
