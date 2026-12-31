import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { seam } from "../../folds";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { frontOf, openVest } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { buttonOn } from "../kit/gold";
import { FLANNEL, INK, MUSTARD, RED, STRIPE } from "./cloth";

const SHIRT = cutTo({ hem: 164, wide: [38, 37], sag: 6 });
const STRIPES = [-0.9, -0.7, -0.5, -0.3, -0.1, 0.1, 0.3, 0.5, 0.7, 0.9];
/** A nightshirt to its toes, striped up and down, a waistcoat thrown over. */
export const nightshirt = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[dir === "left" ? "side" : "front"],
    c = frontOf(dir);
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: FLANNEL,
      ink: INK,
      folds: [
        [-0.8, 152, 6],
        [0.8, 152, 6],
      ],
      sewnOn: () =>
        STRIPES.map((u) =>
          seam(on.down(u, 106, 172), { ...FLANNEL, deep: STRIPE }, 2.6),
        ).join("") +
        line(on.level(161.6), RED.base, 2.6) +
        (dir === "up"
          ? ""
          : buttonOn(on, INK, c, 126, 2.2) +
            buttonOn(on, INK, c, 135, 2.2) +
            buttonOn(on, INK, c, 144, 2.2)),
    }) +
    openVest(k, dir, on, {
      cloth: MUSTARD,
      hem: 151,
      gap: [0.3, 0.44],
      edge: RED.base,
      sewnOn: () =>
        dir === "up" ? seam(on.down(0, 116, 152), MUSTARD, 1.7) : "",
    }) +
    standCollar(k, dir, {
      cloth: FLANNEL,
      lining: FLANNEL.deep,
      edge: STRIPE,
      tall: 9,
      gap: 7,
    })
  );
};
