import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { armoredArms } from "../../armor/arms";
import type { TailorView } from "../../types";
import { glaive } from "./glaive";
import { INK, QUILT, STORM } from "./steel";

export const arms = (view: TailorView) =>
  armoredArms(view, {
    poses: ARM_POSES.voltkit,
    sleeve: { fabric: QUILT, ink: INK, ease: [1.6, 1.6, 1.4] },
    steel: STORM,
    weapon: glaive(view),
  });
