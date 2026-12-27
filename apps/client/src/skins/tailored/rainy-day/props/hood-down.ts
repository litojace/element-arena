import { flat, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { neckOf } from "../../neon-campus/props/shirt-collar";
import type { Kit } from "../../types";

/** In profile the far half is seen turned away; the near one ends at the arm. */
const FAR = 0.6,
  NEAR = 0.78;
/** A coat's hood, thrown back: a soft roll round the neck, a deep fold behind. */
export const hoodDown = (
  k: Kit,
  dir: RedesignView,
  cloth: Fabric,
  lining: Fabric,
) => {
  if (dir === "up")
    return k.form(
      "M68 107Q100 115 132 107Q137 122 122 133Q110 143 100 143Q90 143 78 133Q63 122 68 107Z",
      clothFill(k, "hood", cloth, [70, 110, 130, 140]),
      flat("M64 102H136V112Q100 126 64 112Z", lining.deep) +
        flat("M64 100H136V108.6Q100 122 64 108.6Z", lining.base) +
        line("M100 121V143", cloth.deep, 1.3, 0.8) +
        line("M75 121Q86 133 100 135Q114 133 125 121", cloth.light, 2, 0.5),
    );
  const x = neckOf(dir);
  const lobe = (way: 1 | -1) => {
    const s = way * (dir !== "left" ? 1 : way < 0 ? FAR : NEAR),
      at = (dx: number, y: number) => `${(x + s * dx).toFixed(1)} ${y}`;
    return k.form(
      `M${at(1, 125)}Q${at(3, 113)} ${at(16, 106)}L${at(31, 107)}Q${at(35, 118)} ${at(24, 126)}Q${at(12, 131)} ${at(1, 125)}Z`,
      clothFill(k, way < 0 ? "hoodl" : "hoodr", cloth, [
        x - 30,
        108,
        x + 32,
        129,
      ]),
      flat(
        `M${at(-1, 126)}Q${at(3, 111)} ${at(16, 103)}L${at(26, 103)}Q${at(12, 112)} ${at(7, 127)}Z`,
        lining.base,
      ) +
        line(
          smooth(
            [
              [x + s * 9, 127],
              [x + s * 14, 116],
              [x + s * 26, 108],
            ],
            false,
          ),
          cloth.deep,
          1.2,
          0.8,
        ),
    );
  };
  return lobe(-1) + lobe(1);
};
