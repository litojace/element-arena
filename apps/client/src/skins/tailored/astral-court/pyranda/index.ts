import { foldedSleeves } from "../../folded-sleeves";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { starShine } from "../../props/chestnut-touches";
import type { TailoredCostume } from "../../types";
import { EDGE, INK, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { velvet } from "../kit/velvet";

/** Close to the waist, then wide: a coat and its skirt in one. */
const COAT = cutTo({ hem: 164, wide: [44, 41], sag: 5 });
/** An ember, falling. */
const EMBER: Constellation = {
  dots: [
    [0, -7, 1.5],
    [4.8, 1, 1.6],
    [0, 6, 2.1],
    [-4.8, 1, 1.6],
  ],
  runs: [[0, 1, 2, 3, 0]],
};
/** On the chest, over the chestnut it holds; in profile beside it, on the skirt. */
const SIGN = {
  front: { at: [0, 127.3], size: 0.58 },
  side: { at: [0.5, 153.4], size: 0.72 },
} as const;
const DIADEM: Diadem = {
  head: "pyranda",
  brow: 68,
  nape: 76,
  crystals: [
    { round: 0, tall: 13.6, wide: 9.6 },
    { round: -20, tall: 10.6, wide: 8.4, lean: -8 },
    { round: 20, tall: 10.6, wide: 8.4, lean: 8 },
  ],
};
const sleeves = foldedSleeves({
  cut: {
    fabric: VELVET,
    ink: INK,
    ease: [2.6, 3.6, 6],
    cuff: { fabric: EDGE, share: 0.1, line: EDGE.light },
  },
  wrist: 0.64,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});

/** Pyranda "Ember Constellation": a coat-dress with bell sleeves, an ember sewn on the velvet. */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [163, 167], longer: 1 },
  heldTouch: starShine,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        over: (k) =>
          velvet(k, dir, {
            cut: COAT,
            edges: COAT.on[dir === "left" ? "side" : "front"].level(163.4),
            sign: {
              of: EMBER,
              ...SIGN[dir === "left" ? "side" : "front"],
            },
          }) +
          standCollar(k, dir, {
            cloth: VELVET,
            lining: VELVET.deep,
            edge: EDGE.base,
          }),
      },
      flame: { keep: "", over: (k) => diadem(k, dir, DIADEM) },
    };
  },
};
