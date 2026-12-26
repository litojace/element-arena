import { group, line } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import { blackSteel, plate } from "../../armor/steel";
import type { Kit } from "../../types";

/** The Volt Executioner's gunmetal, its live light, its rubber coat. */
export const GUNMETAL = blackSteel("#4ff0ff", "#e0ffff");
export const INK = "#060d16";
export const RUBBER = fabric("cotton", "#233746", {
  light: "#6590a4",
  deep: "#08141d",
});

/** One skirt of a glass insulator, `y` its lower edge. */
const skirt = (y: number) =>
  `M-10.4 ${y}Q-10 ${y - 4} -4 ${y - 5.4}L-3.4 ${y - 8}H3.4L4 ${y - 5.4}Q10 ${y - 4} 10.4 ${y}Q0 ${y + 3.6} -10.4 ${y}Z`;
/**
 * A glass insulator, as on an old power line: sea-glass skirts one over the
 * other between two steel caps, standing on (0, 0). It keeps the current
 * where it is.
 */
export const insulator = (
  k: Kit,
  name: string,
  transform: string,
  skirts = 2,
) => {
  const glass = k.linear(
    `${name}g`,
    [-9, -8, 10, -3],
    [
      [0, "#d8fffb"],
      [0.3, "#7fe9ea"],
      [0.7, "#2c98ab"],
      [1, "#155062"],
    ],
  );
  const top = -2 - skirts * 7;
  return group(
    plate(k, `${name}p`, "M-5.4 1H5.4L4 -5H-4Z", GUNMETAL, {
      span: [-5, -4, 5, 1],
      rim: 0.8,
    }) +
      Array.from({ length: skirts }, (_, i) =>
        k.form(
          skirt(-3 - i * 7),
          glass,
          line(
            `M-7.4 ${-4.4 - i * 7}Q-6 ${-6.6 - i * 7} -2.4 ${-7.4 - i * 7}`,
            "#ffffff",
            1.7,
            0.9,
          ),
        ),
      ).join("") +
      plate(
        k,
        `${name}t`,
        `M-5 ${top + 1}L-4.4 ${top - 4}Q0 ${top - 6.6} 4.4 ${top - 4}L5 ${top + 1}Q0 ${top + 2.6} -5 ${top + 1}Z`,
        GUNMETAL,
        { span: [-4, top - 5, 5, top + 1], rim: 0.9 },
      ),
    transform,
  );
};
/** Lightning that has jumped a gap: its halo, its light, its core. */
export const arcing = (d: string, width = 2.6) =>
  line(d, GUNMETAL.rune, width + 5, 0.3) +
  line(d, INK, width + 2.4) +
  line(d, GUNMETAL.rune, width) +
  line(d, "#ffffff", width * 0.4);
