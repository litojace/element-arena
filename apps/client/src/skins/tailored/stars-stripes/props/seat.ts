import { flat } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";

/** How low the bare belly reaches between the legs: covered, its line kept. */
const BELLY = 167.6;
/**
 * The seat of trousers under a shirt: past the shirt's hem, over the belly and
 * no wider than the legs in any view.
 */
export const seat = (k: Kit, dir: RedesignView, cloth: Fabric, side = 159) => {
  const [from, to] = dir === "left" ? [74, 126] : [70, 130];
  return k.form(
    `M${from} 146H${to}V${side}Q${(from + to) / 2} ${2 * BELLY - side} ${from} ${side}Z`,
    clothFill(k, "seat", cloth, [70, 156, 132, 164]),
    flat("M60 140H140V180H60Z", cloth.deep, 0.45),
    { outline: "" },
  );
};
