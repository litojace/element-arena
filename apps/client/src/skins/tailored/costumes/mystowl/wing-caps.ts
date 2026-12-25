import { group, line, mirrored } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { BROWN, LEMON, LOTUS } from "./cloth";

/**
 * The gown's sleeves on an owl, whose arms are its wings: short wide caps on
 * the wing itself, so they open and beat with it, its flight feathers free
 * below the three layered edges.
 */
interface Cap {
  shape: string;
  /** Its open end, where the inner gowns show. */
  hem: string;
}
/** The viewer's right wing as each view draws it (plush/mystowl.ts). */
const OPEN: Cap = {
    shape:
      "M112 113.4Q142 112 154.4 133.6Q157 139 157 143.6Q150 147 141 142.4Q137 130 114 122Z",
    hem: "M157 143.6Q150 147 141 142.4",
  },
  FOLDED: Cap = {
    shape:
      "M95.6 126Q98.4 119.4 108 118.6Q120 118.4 127.6 127.6Q133 134.6 138.4 140.4Q132 149 118.6 148.6Q104 148.4 96.4 141Q93.4 133 95.6 126Z",
    hem: "M138.4 140.4Q132 149 118.6 148.6Q104 148.4 96.4 141",
  },
  CLOSED: Cap = {
    shape:
      "M98.6 115.4Q128 109.4 138.4 129.6Q142 136.6 143.4 142.6Q132 147.4 120 143.6Q108 147.6 98.6 141Z",
    hem: "M143.4 142.6Q132 147.4 120 143.6Q108 147.6 98.6 141",
  };
const cap = (k: Kit, name: string, { shape, hem }: Cap) =>
  k.form(
    shape,
    clothFill(k, name, BROWN, [100, 118, 142, 142]),
    fold(
      k,
      `${name}f`,
      [
        [120, 118],
        [128, 128],
        [130, 146],
      ],
      6,
      BROWN,
      { depth: 0.6 },
    ) +
      line(hem, LOTUS.deep, 11) +
      line(hem, LOTUS.base, 10) +
      line(hem, LEMON.deep, 6.6) +
      line(hem, LEMON.base, 5.8),
  );
/** As the owl parts its wings behind over a costume (partedBack). */
const PARTED = "translate(36 0) scale(.8 1) rotate(-5 118 116)";
export const wingCaps = (dir: RedesignView) => (k: Kit) => {
  if (dir === "left") return onTheWing(cap(k, "cap", FOLDED));
  const one = (name: string) =>
    dir === "up" ? group(cap(k, name, CLOSED), PARTED) : cap(k, name, OPEN);
  return onTheWing(one("capR") + mirrored(one("capL")));
};
