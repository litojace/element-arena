import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredLayers } from "../../types";

/** A soft leather boot over the champion's own foot, its top turned down. */
const boot = (k: Kit, x: number, leather: Fabric, top: Fabric) =>
  k.form(
    `M${x - 13.6} 161H${x + 13.6}Q${x + 16.4} 164 ${x + 16.2} 169Q${x + 16} 177 ${x} 177Q${x - 16} 177 ${x - 16.2} 169Q${x - 16.4} 164 ${x - 13.6} 161Z`,
    clothFill(k, "boot", leather, [x - 15, 162, x + 15, 174]),
    line(`M${x - 17} 173.6Q${x} 178 ${x + 17} 173.6`, leather.deep, 3.6) +
      flat(
        `M${x - 12} 168Q${x - 11} 170.6 ${x - 7} 171.4Q${x - 11} 166.6 ${x - 12} 168Z`,
        leather.light,
        0.8,
      ),
  ) +
  k.form(
    `M${x - 14.6} 156.4Q${x} 160 ${x + 14.6} 156.4Q${x + 16.6} 160 ${x + 15.4} 164.6Q${x} 169.4 ${x - 15.4} 164.6Q${x - 16.6} 160 ${x - 14.6} 156.4Z`,
    clothFill(k, "bootTop", top, [x - 15, 157, x + 15, 166]),
    line(`M${x - 15.6} 163Q${x} 167.6 ${x + 15.6} 163`, top.deep, 1.3, 0.75),
  );
/** Breeches tucked in a pair of turned-down boots. */
export const bootsOf = (
  dir: RedesignView,
  breeches: Fabric,
  leather: Fabric,
  top: Fabric = leather,
): TailoredLayers => {
  const legs = trousersOf(dir, breeches),
    [left, right] = dir === "left" ? [88, 112] : [83, 117];
  const booted = (name: "legL" | "legR", x: number) => ({
    over: (k: Kit) => legs[name]!.over!(k) + boot(k, x, leather, top),
  });
  return { legL: booted("legL", left), legR: booted("legR", right) };
};
