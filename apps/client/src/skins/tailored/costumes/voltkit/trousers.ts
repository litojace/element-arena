import { line } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { type Kit, type TailoredLayers } from "../../types";
import { TROUSER } from "./cloth";

const trouser = (x: number) => (k: Kit) =>
  k.form(
    `M${x - 14} 150H${x + 14}Q${x + 16.6} 162 ${x + 16.2} 170.4Q${x} 174.4 ${x - 16.2} 170.4Q${x - 16.6} 162 ${x - 14} 150Z`,
    clothFill(k, "leg", TROUSER, [x - 16, 158, x + 16, 166]),
    fold(
      k,
      "crease",
      [
        [x - 3, 152],
        [x - 2, 162],
        [x - 4, 173],
      ],
      5,
      TROUSER,
      { depth: 0.6 },
    ) +
      line(
        `M${x - 16.4} 168.4Q${x} 172.4 ${x + 16.4} 168.4`,
        TROUSER.light,
        1.1,
        0.6,
      ),
  );

const legsAt = (side: boolean) => (side ? [88, 112] : [83, 117]);
export const trousers = (side: boolean): TailoredLayers => {
  const [left, right] = legsAt(side);
  return { legL: { over: trouser(left) }, legR: { over: trouser(right) } };
};
