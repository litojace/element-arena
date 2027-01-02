import { raisedWingSleeves, UNDERSIDE } from "../../raised-wing-sleeves";
import { mirrored } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { headShade } from "../../folds";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { wingSleeve, type WingSleeve } from "../../wing-sleeves";
import { EDGE, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { bound } from "../kit/trim";
import { velvet } from "../kit/velvet";

const WAISTCOAT = cutTo({ hem: 150, wide: [33, 32], sag: 7 });
/** A bird on the wind, banking: two wings, its head and its tail. */
const GLIDER: Constellation = {
  dots: [
    [-12, -1.6, 1.3],
    [-5.6, -4.6, 1.7],
    [0, 0, 2.2],
    [5, -5.8, 1.4],
    [11, -7, 1.2],
    [-3, 5, 1.3],
    [5.4, 2.8, 1.6],
  ],
  runs: [
    [0, 1, 2, 3, 4],
    [5, 2, 6],
  ],
};
const DIADEM: Diadem = {
  head: "halcyra",
  brow: 68,
  nape: 76,
  crystals: [
    { round: -30, tall: 15, wide: 9.6, cut: "leaf", lean: -34 },
    { round: 30, tall: 15, wide: 9.6, cut: "leaf", lean: 34 },
  ],
};
const cap = (k: Kit, name: string, view: WingSleeve) =>
  wingSleeve(k, name, view, {
    cloth: VELVET,
    edged: (hem) => headShade(k, VELVET, [110, 126]) + bound(hem, 2.8),
  });
const collar = (k: Kit, dir: RedesignView) =>
  standCollar(k, dir, {
    cloth: VELVET,
    lining: VELVET.deep,
    edge: EDGE.base,
  });
const wings = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? { armR: { over: (k) => cap(k, "near", "side") } }
    : dir === "down"
      ? {
          armR: { over: (k) => cap(k, "r", "open") },
          armL: { over: (k) => mirrored(cap(k, "l", "open")) },
        }
      : {
          wings: {
            over: (k) =>
              cap(k, "r", "behind") +
              mirrored(cap(k, "l", "behind")) +
              collar(k, dir),
          },
        };

/** Halcyra "Celestial Falconer": a short waistcoat with caps over its wings. */
export const HALCYRA: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...raisedWingSleeves(view, wings(dir), UNDERSIDE.short),
      body: {
        over: (k) =>
          velvet(k, dir, {
            cut: WAISTCOAT,
            edges: WAISTCOAT.on[dir === "left" ? "side" : "front"].level(149.4),
            sign: { of: GLIDER, at: [0, 138] },
          }) + collar(k, dir),
      },
      head: { over: (k) => diadem(k, dir, DIADEM) },
    };
  },
};
