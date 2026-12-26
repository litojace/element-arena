import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import type { Kit } from "../../types";
import type { WingCaps } from "../../wing-caps";
import { LONG, middleJacket } from "../middle-jacket";
import { plumBlossom } from "../props/plum-blossom";
import { cloudCollar } from "./cloud-collar";
import { BLUE, CRIMSON, GOLD, INK, PEONY, WHITE } from "./cloth";

/** Peonies worked on it, a leaf at each side. */
const PEONIES: Record<
  RedesignView,
  readonly (readonly [u: number, v: number, r: number])[]
> = {
  down: [
    [-0.5, 147, 6],
    [0.5, 147, 6],
  ],
  left: [
    [0.44, 148, 6],
    [-0.1, 145, 5],
  ],
  up: [[0, 146, 7.6]],
};
const peony = (r: number) =>
  flat(
    `M${-r * 1.7} ${r * 0.5}Q${-r} ${-r * 0.7} 0 0Q${-r * 0.7} ${r} ${-r * 1.7} ${r * 0.5}ZM${r * 1.7} ${r * 0.5}Q${r} ${-r * 0.7} 0 0Q${r * 0.7} ${r} ${r * 1.7} ${r * 0.5}Z`,
    GOLD.base,
  ) +
  plumBlossom(r, PEONY) +
  plumBlossom(r * 0.6, { petal: "#fff0f2", edge: PEONY.edge });
const border = (on: Drape) =>
  flat(on.band(157.6, 172), BLUE.base) +
  line(on.level(157.6), GOLD.deep, 3.2) +
  line(on.level(157.4), GOLD.base, 2.2) +
  Array.from({ length: 9 }, (_, i) =>
    sewn(
      line(
        "M-4.4 2Q-4.4 -2.6 0 -2.6Q3.6 -2.6 3.4 0.4Q3 2.4 1 1.6",
        GOLD.lit,
        1.3,
      ),
      on.spot(-0.88 + i * 0.22, 163.6),
    ),
  ).join("");
const cloth = middleJacket({
  cloth: CRIMSON,
  under: WHITE,
  ink: INK,
  cut: LONG,
  foot: 166,
  cord: GOLD.base,
  buttonsAt: [143],
  worn: (_, on, dir) =>
    border(on) +
    PEONIES[dir].map(([u, v, r]) => sewn(peony(r), on.spot(u, v))).join(""),
  over: (k, _, dir) => cloudCollar(k, dir),
});
export const robe = (dir: RedesignView) => (k: Kit) => cloth(k, dir);
/** Its sleeves on the wings, white water sleeves falling past their gold ends. */
export const SLEEVES: WingCaps = {
  cloth: CRIMSON,
  ink: INK,
  shade: [112, 134],
  edged: (hem) =>
    line(hem, INK, 18.4) +
    line(hem, WHITE.deep, 17) +
    line(hem, WHITE.base, 13.6),
};
