import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { dome, type Dome } from "../props/dome";
import { softGlow } from "../props/soft-glow";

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

const BALL: Dome = { head: "lumoth", brow: 66, nape: 76, top: 37 };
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
  const { spot, edge, shape } = dome(BALL, dir);
  return `<g data-hat="worn">${
    k.form(
      shape,
      GROUT,
      mirrors(spot) +
        line(edge, GROUT, 3, 0.8) +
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
    ) +
    softGlow(
      k,
      {
        at: spot(dir === "up" ? 0.42 : -0.42, 0.56),
        r: 15,
        color: "#fdf6ff",
      },
      dir === "up" ? "" : glint(spot(-0.42, 0.56), 7),
    )
  }</g>`;
};
