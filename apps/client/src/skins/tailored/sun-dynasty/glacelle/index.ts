import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { fabric } from "../../fabric";
import { onFins } from "../../fins";
import { WAIST } from "../../hua-yun/middle-jacket";
import { sideOf } from "../../hua-yun/middle-jacket";
import { SKIRT } from "../../hua-yun/skirt";
import { clothFill } from "../../fabric";
import { fading } from "../../folds";
import type { Kit, TailoredCostume } from "../../types";
import { browStone, circlet } from "../circlet";
import { CARNELIAN, GOLD, TURQUOISE } from "../metal";
import { tunic } from "../tunic";
import { collared } from "../worn-collar";

const INK = "#40102c";
/** Linen dyed the blue of far-off water in the desert. */
const MIRAGE = fabric("silk", "#bff0ea", { light: "#ffffff", deep: "#5fa8b4" });
const SHELL = "#fff1e2",
  MOONSTONE = "#d9e8ff";

/** A net of gold beads worn over the dress: lozenges, a bead at each knot. */
const net = (on: Drape, from: number, to: number) => {
  const COUNT = 6,
    rows = Math.round((to - from) / 6.4),
    at = (i: number, row: number): Pt => {
      const u = -1 + ((i + (row % 2) / 2) * 2) / COUNT,
        { x, y } = on.spot(
          Math.max(-1, Math.min(1, u)),
          from + (row * (to - from)) / rows,
        );
      return [+x.toFixed(1), +y.toFixed(1)];
    };
  let cords = "",
    knots = "";
  for (let row = 0; row <= rows; row++)
    for (let i = 0; i <= COUNT; i++) {
      const [x, y] = at(i, row);
      knots += `M${x} ${y}h.01`;
      if (row === rows) continue;
      const step = row % 2 ? 1 : -1;
      cords += `M${x} ${y}L${at(i, row + 1).join(" ")}M${x} ${y}L${at(i + step, row + 1).join(" ")}`;
    }
  return (
    line(cords, GOLD.deep, 1.5, 0.8) +
    line(cords, GOLD.base, 0.8) +
    line(knots, GOLD.deep, 4) +
    line(knots, "#ffd860", 2.8)
  );
};
/** Cowrie shells strung round the hips. */
const girdle = (on: Drape, count = 9) =>
  line(on.level(143), INK, 5) +
  line(on.level(143), GOLD.base, 3) +
  Array.from({ length: count }, (_, i) => {
    const { x, y } = on.spot(-0.88 + (i * 1.76) / (count - 1), 144.4);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${
      path(
        "M0 -4.4Q3.6 -3.4 3.2 1Q2.4 4.8 0 4.8Q-2.4 4.8 -3.2 1Q-3.6 -3.4 0 -4.4Z",
        SHELL,
        ' stroke-width="1.5"',
      ) + line("M0 -2.4V3", "#c08a7a", 1.2)
    }</g>`;
  }).join("");
const dress = (dir: RedesignView) => (k: Kit) => {
  const side = sideOf(dir),
    on = SKIRT.on[side];
  let top: Drape | undefined;
  const skirt = k.form(
      SKIRT.cut[side],
      clothFill(k, "skirt", MIRAGE, [70, 150, 131, 160]),
      net(on, 141, 166) +
        line(on.level(168), GOLD.deep, 4) +
        line(on.level(167.6), GOLD.base, 2.8) +
        fading(
          k,
          "skirtfar",
          on.down(1, 138, 172),
          13,
          MIRAGE.deep,
          0.55,
          true,
        ),
    ),
    bodice = tunic(k, dir, {
      cloth: MIRAGE,
      ink: INK,
      cut: WAIST,
      foot: 147,
      soft: 0,
      worn: (_, cloth) => {
        top = cloth;
        return net(cloth, 115, 147);
      },
    });
  return skirt + bodice + girdle(top!);
};
/**
 * A veil so thin the light comes through it, from one fin to the other behind
 * her: under everything from the front, over the dress from behind.
 */
const VEIL: Record<RedesignView, string> = {
  down: "M60 122Q100 134 140 122Q152 142 153 160Q126 169 100 168Q74 169 47 160Q48 142 60 122Z",
  up: "M64 118Q100 146 136 118Q150 140 152 160Q126 170 100 169Q74 170 48 160Q50 140 64 118Z",
  left: "M100 122Q122 116 136 122Q149 142 151 161Q130 169 108 165Q104 144 100 122Z",
};
const FOLDS: Record<RedesignView, string> = {
  down: "M60 128Q55 146 57 162M140 128Q145 146 143 162",
  up: "M68 124Q60 144 61 162M82 133Q78 150 79 166M100 138V167M118 133Q122 150 121 166M132 124Q140 144 139 162",
  left: "M126 122Q137 142 137 164M116 122Q124 144 124 165",
};
/** Beads sewn along its foot. */
const HEM: Record<RedesignView, readonly Pt[]> = {
  down: [
    [47.4, 160],
    [74, 167.4],
    [100, 168.2],
    [126, 167.4],
    [152.6, 160],
  ],
  up: [
    [48.4, 160],
    [74, 168],
    [100, 169.2],
    [126, 168],
    [151.6, 160],
  ],
  left: [
    [108, 165],
    [130, 166.6],
    [150.6, 161],
  ],
};
const veil = (dir: RedesignView) => (k: Kit) => {
  const beads = smooth(HEM[dir], false);
  return (
    path(
      VEIL[dir],
      k.linear(
        "veil",
        [100, 118, 100, 170],
        [
          [0, "#fff6ff", 0.8],
          [0.5, "#dccbff", 0.6],
          [1, "#b9a2f5", 0.8],
        ],
      ),
      ' stroke-width="1.7"',
    ) +
    line(FOLDS[dir], "#8f78d8", 1, 0.8) +
    `<g transform="translate(-1.2 0)">${line(FOLDS[dir], "#ffffff", 1.5, 0.85)}</g>` +
    [
      [INK, 5.4],
      [GOLD.base, 3.4],
    ]
      .map(
        ([color, wide]) =>
          `<path d="${beads}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-dasharray=".1 5.2" stroke-linecap="round"/>`,
      )
      .join("")
  );
};
/** A wide gold band round the root of each fin. */
const ARMLET =
  "M123.6 113.4Q129.6 110.6 135.6 110.8Q141.4 124 138 139.4Q133 142.6 127.4 141.4Q131.6 127 123.6 113.4Z";
const armlets = (view: Parameters<typeof onFins>[0]) =>
  onFins(view, (k) =>
    k.form(
      ARMLET,
      k.linear(
        "armlet",
        [124, 118, 141, 122],
        [
          [0, GOLD.lit],
          [0.45, GOLD.base],
          [1, GOLD.deep],
        ],
      ),
      line("M129.4 111Q136.4 125 132.8 142", INK, 5, 0.5) +
        line("M129.4 111Q136.4 125 132.8 142", TURQUOISE, 3.2),
    ),
  );
const STONE: Partial<Record<RedesignView, readonly [Pt, number]>> = {
  down: [[100, 67], 1],
  left: [[71, 69], 0.8],
};
/** A pendant of three drops under the moonstone, clear of the eyes. */
const drops = ([x, y]: Pt) =>
  flat(
    `M${x} ${y + 6}Q${x + 2.6} ${y + 10} ${x} ${y + 12.6}Q${x - 2.6} ${y + 10} ${x} ${y + 6}Z`,
    GOLD.base,
  );
/**
 * Glacelle "Mirage Dancer": she dances where the desert air shimmers, in pale
 * water-blue under a net of gold beads, shells round the hips and a sheer veil.
 */
export const GLACELLE: TailoredCostume = {
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      stone = STONE[dir],
      worn = collared(
        dir,
        (k) => dress(dir)(k) + (dir === "up" ? veil(dir)(k) : ""),
        {
          rows: [TURQUOISE, SHELL, CARNELIAN],
          drops: "#ff9fb8",
          ink: INK,
          weight: MOONSTONE,
        },
      );
    return {
      ...armlets(view),
      ...worn,
      body: { ...worn.body, ...(dir !== "up" && { under: veil(dir) }) },
      head: {
        over: (k) =>
          (stone ? drops(stone[0]) : "") +
          circlet(k, dir, { ink: INK, inlay: TURQUOISE }) +
          (stone ? browStone(stone[0], MOONSTONE, INK, 5, stone[1]) : ""),
      },
    };
  },
};
