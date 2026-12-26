import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { star } from "../../../../champion-redesign/plush/materials";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import type { WingCaps } from "../../wing-caps";
import type { Side } from "../haori";
import { kimono } from "../kimono";
import { bunko } from "../obi";
import { GOLD, INK, LILAC, NIGHT, RIVER, SCARF, SHADE, WHITE } from "./cloth";

/** A night-blue kimono with the Milky Way flowing across it to the hem. */
const CUT: Record<Side, string> = {
  front:
    "M84 106Q77 111 74.4 119.6Q71.4 133 71.4 148L68 167Q84 172 100 172Q116 172 132 167L128.6 148Q128.6 133 125.6 119.6Q123 111 116 106Z",
  side: "M87 106Q80.4 111 77.6 119.6Q74 133 74 148L70.4 167Q86 172 101.4 172Q117 172 132.4 167L128.6 148Q128.4 133 122.6 119.6Q120 111 113 106Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 80, 120, 5],
    [119.6, 74.4, 125.6, 6],
    [148, 71.4, 128.6, 6],
    [167, 68, 132, 5],
  ]),
  side: drape([
    [108, 84, 116, 5],
    [119.6, 77.6, 122.6, 6],
    [148, 74, 128.6, 6],
    [167, 70.4, 132.4, 5],
  ]),
};
/** The river of stars, by where it lies at each turn round the body. */
const FLOW: readonly (readonly [u: number, v: number])[] = [
  [-1, 170],
  [-0.6, 163.4],
  [-0.2, 158.4],
  [0.2, 155],
  [0.6, 150],
  [1, 141],
];
/** On the chest, over the obi, it comes out again. */
const SOURCE: typeof FLOW = [
  [-0.1, 131],
  [0.3, 127],
  [0.66, 121],
  [1, 113],
];
const band = (on: Drape, flow: typeof FLOW, half: number) => {
  const along = (way: 1 | -1) =>
    flow.map(([u, v]): Pt => {
      const { x, y } = on.spot(u, v + way * half);
      return [x, y];
    });
  return `${smooth(along(-1), false)}${smooth(along(1).reverse(), false).replace("M", "L")}Z`;
};
/** Small stars scattered along it: how far along, off its middle, how big. */
const DUST: readonly (readonly [at: number, off: number, r: number])[] = [
  [0.3, -2, 0.9],
  [0.8, 2.4, 0.7],
  [1.2, -3.4, 0.7],
  [1.7, 1, 1],
  [2.1, -1.6, 0.7],
  [2.6, 3, 0.8],
  [3, -2.8, 0.9],
  [3.5, 0.6, 0.7],
  [3.9, -3.6, 0.7],
  [4.4, 2, 1],
  [4.8, -1, 0.7],
];
const placed = (on: Drape, flow: typeof FLOW, at: number, off: number) => {
  const i = Math.min(flow.length - 2, Math.floor(at)),
    t = at - i,
    [u, v] = flow[i],
    [u1, v1] = flow[i + 1];
  return on.spot(u + (u1 - u) * t, v + (v1 - v) * t + off);
};
const river = (on: Drape, flow: typeof FLOW) =>
  flat(band(on, flow, 6), RIVER[0], 0.7) +
  flat(band(on, flow, 3.6), RIVER[1], 0.62) +
  flat(band(on, flow, 1.3), RIVER[2], 0.75) +
  DUST.filter(([at]) => at < flow.length - 1)
    .map(([at, off, r]) => {
      const { x, y } = placed(on, flow, at, off * 1.5);
      return dot(+x.toFixed(1), +y.toFixed(1), r, r, "#ffffff");
    })
    .join("");
/** The two stars that meet over the river that night, and a few of their neighbors. */
const STARS: Record<
  RedesignView,
  readonly (readonly [number, number, number])[]
> = {
  down: [
    [-0.5, 153, 3.2],
    [0.56, 162, 3.4],
    [0.86, 157, 2],
  ],
  left: [
    [-0.4, 153, 3],
    [0.5, 162, 3.2],
    [0.82, 130, 2],
  ],
  up: [
    [-0.62, 152, 3.2],
    [0.62, 163, 3.4],
    [-0.4, 122, 2],
  ],
};
const stars = (on: Drape, dir: RedesignView) =>
  STARS[dir]
    .map(([u, v, r]) => {
      const { x, y } = on.spot(u, v);
      return lit(
        star(+x.toFixed(1), +y.toFixed(1), r, GOLD.lit),
        GOLD.lit,
        "twinkle",
      );
    })
    .join("");
export const robe = kimono({
  cloth: NIGHT,
  cut: CUT,
  on: ROUND,
  waist: 145,
  foot: 168,
  lining: LILAC.base,
  neck: "#ffffff",
  ink: INK,
  shade: SHADE,
  collar: {
    cloth: WHITE,
    worked: (lineAt) => line(lineAt(0.5), LILAC.base, 1.3),
  },
  obi: {
    cloth: LILAC,
    scarf: SCARF,
    cord: [GOLD.base, GOLD.lit, GOLD.deep],
    ink: INK,
    from: 131.6,
    to: 144.6,
  },
  dyed: (_, on, dir) => river(on, FLOW) + river(on, SOURCE) + stars(on, dir),
  edged: (on) => line(on.level(167), LILAC.base, 2.2),
});
/** Its sleeves on the wings: the lilac lining shows at their ends. */
export const SLEEVES: WingCaps = {
  cloth: NIGHT,
  ink: INK,
  shade: SHADE,
  edged: (hem) =>
    line(hem, INK, 7.6) +
    line(hem, LILAC.base, 6.4) +
    line(hem, LILAC.light, 1.4, 0.8),
};
/** The bow of the obi: from behind between the wings, in profile over the near one. */
export const bow = (dir: RedesignView) => (k: Kit) =>
  bunko(k, {
    cloth: LILAC,
    lining: SCARF.base,
    at: dir === "left" ? [130, 136] : [100, 136],
    wide: dir === "left" ? 0.5 : 0.7,
  });
