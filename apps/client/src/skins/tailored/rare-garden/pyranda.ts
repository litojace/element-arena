import { dot, line, smooth } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment, sideOf } from "../alma-mexicana/garment";
import { sewn, type Drape } from "../drape";
import { fabric } from "../fabric";
import { ribbing } from "../neon-campus/props/ribbing";
import { cutTo } from "../nova-vanguard/kit/cuts";
import { openVest } from "../stars-stripes/props/open-vest";
import { FRONT } from "../nova-vanguard/kit/cuts";
import type { Kit, TailoredCostume } from "../types";
import { chestnutHusk } from "./kit/chestnut-husk";

const INK = "#2e1608";
const WOOL = fabric("cotton", "#f3dfb6", { light: "#fffbec", deep: "#b0834c" }),
  HUSK = fabric("cotton", "#b9ad45", { light: "#ecdf8a", deep: "#67601f" }),
  VELVET = fabric("cotton", "#f0cf9a", { light: "#fff0d0", deep: "#a8743c" });
/** The same brown as its buttons. */
const EDGE = "#8a4a22";
const CUT = cutTo({ hem: 151, wide: [33, 32] });

/** Knitted ribs down the wool. */
const ribs = (on: Drape) =>
  line(
    [-0.8, -0.62, -0.44, 0.44, 0.62, 0.8]
      .map((u) => smooth(on.down(u, 112, 146), false))
      .join(""),
    WOOL.deep,
    1.3,
    0.55,
  );
/** A chestnut for a button: glossy, with its pale foot. */
const chestnut =
  dot(0, 0, 4, 3.8, INK) +
  dot(0, -0.2, 2.9, 2.7, "#8a3f1a") +
  line("M-1.8 1.4Q0 2.6 1.8 1.4", "#f0cf9a", 1.3) +
  dot(-0.9, -1.2, 0.9, 0.7, "#ffd9a8");
/** A row of them, down to the one it holds. */
const BUTTONS = [121.5, 129.5];
const waistcoat = (k: Kit, dir: RedesignView) => {
  const on = CUT.on[sideOf(dir)];
  if (dir === "up")
    return garment(k, dir, {
      cut: CUT,
      cloth: WOOL,
      ink: INK,
      woven: () => ribs(on),
      sewnOn: () => ribbing(on, WOOL, 146, 7),
    });
  return (
    openVest(k, dir, on, {
      cloth: WOOL,
      hem: 151,
      gap: [0.22, 0.02],
      edge: EDGE,
      sewnOn: () => ribs(on),
    }) +
    BUTTONS.map((v) => sewn(chestnut, on.spot(FRONT[dir] + 0.06, v), 0.8)).join(
      "",
    )
  );
};

/**
 * Pyranda "Chestnut Grove": a ribbed wool waistcoat for an autumn morning, a
 * row of small chestnuts for buttons, and half a chestnut's husk for a cap.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [152, 157], longer: 9.6, level: true, rides: 4 },
  earThrough: true,
  dress: ({ dir }) => ({
    body: { over: (k) => waistcoat(k, dir) },
    flame: {
      keep: "",
      over: (k) =>
        chestnutHusk(k, dir, {
          head: "pyranda",
          husk: HUSK,
          lining: VELVET,
          ink: INK,
          brow: 65,
          nape: 71,
          top: 40,
        }),
    },
  }),
};
