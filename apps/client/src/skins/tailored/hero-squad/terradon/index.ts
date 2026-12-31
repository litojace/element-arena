import { flat, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { fabric } from "../../fabric";
import { holding } from "../../holding";
import { belt } from "../../stars-stripes/props/belt";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { shieldOnBar } from "../props/shield-on-bar";
import { panel, sleevesHolding } from "../props/suit";
import { helm } from "./helm";
import { face, inside } from "./shield";
import { HIDE, INK, PAW, STONE, stoneFill } from "./stone";

const LEATHER = fabric("cotton", "#6b4128", {
  light: "#b88a62",
  deep: "#2e1a12",
});
const IRON = fabric("cotton", "#5b6072", { light: "#c3cadc", deep: "#2a2d3c" });
const buckle =
  path(
    "M-6.4 -5.4H6.4V5.4H-6.4Z",
    STONE.base,
    ` stroke="${INK}" stroke-width="1.7"`,
  ) + line("M-4 -2.8H4", STONE.light, 1.4);
const sleeves = sleevesHolding("terradon", {
  fabric: HIDE,
  ink: INK,
  ease: [2.8, 3.2, 3.4],
  cuff: { fabric: LEATHER, share: 0.2, line: LEATHER.light },
});
const shield = shieldOnBar("stone-shield", PAW, { face, inside });
/** A slab cut to the chest, its lower corners taken off. */
const chestPlate = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(c + u, v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  return k.form(
    `M${at(-0.42, 112)}L${at(0.42, 112)}L${at(0.5, 124)}L${at(0.34, 134)}L${at(0, 138)}L${at(-0.34, 134)}L${at(-0.5, 124)}Z`,
    stoneFill(k, "plate", [80, 112, 122, 142]),
    line(
      `M${at(-0.32, 118)}L${at(0.3, 118)}M${at(-0.26, 131)}L${at(0, 134)}`,
      STONE.light,
      1.5,
      0.8,
    ) +
      flat(
        `M${at(0.12, 112)}L${at(0.02, 124)}L${at(0.14, 141)}L${at(0.6, 138)}L${at(0.6, 112)}Z`,
        STONE.deep,
        0.35,
      ),
  );
};
const tunic = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return (
    seat(k, dir, LEATHER) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: HIDE,
      ink: INK,
      sewnOn: () =>
        line(on.level(156.4), HIDE.deep, 5.4) +
        line(on.level(156.4), LEATHER.base, 3.6) +
        (dir === "up"
          ? ""
          : flat(panel(on, [-0.99, -0.8], [104, 120]), HIDE.deep, 0.3)) +
        belt(on, dir, { v: 147, wide: 6.4, leather: IRON, ink: INK, buckle }),
    }) +
    chestPlate(k, dir)
  );
};

/**
 * Terradon "Iron Bulwark": the one nobody gets past, a slab of stone on its
 * chest, a horned stone helm, and a shield with the mountain's fire showing
 * through one crack.
 */
export const TERRADON: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, LEATHER),
      ...holding(sleeves(view), shield(view)),
      body: { over: (k) => tunic(k, dir) },
      flame: { keep: "", over: (k) => helm(k, dir) },
    };
  },
};
